import { Book, Member, Transaction, Fine } from "../models/index.js";
import { Op } from "sequelize";

// Constants
const BORROW_LIMIT = 3;
const LOAN_PERIOD_DAYS = 14;
const FINE_PER_DAY = 0.5;

export const borrowBook = async (memberId, bookId) => {
  // 1️⃣ Find member and book
  const member = await Member.findByPk(memberId);
  const book = await Book.findByPk(bookId);

  if (!member) throw new Error("Member not found");
  if (!book) throw new Error("Book not found");

  // 2️⃣ Check member status
  if (member.status === "suspended") throw new Error("Member is suspended");

  // 3️⃣ Check unpaid fines
  const unpaidFines = await Fine.findOne({
    where: { member_id: memberId, paid_at: null },
  });
  if (unpaidFines) throw new Error("Member has unpaid fines");

  // 4️⃣ Check active borrowed books
  const activeTransactions = await Transaction.count({
    where: { member_id: memberId, status: "active" },
  });
  if (activeTransactions >= BORROW_LIMIT)
    throw new Error("Member has reached borrow limit");

  // 5️⃣ Check book availability
  if (book.status !== "available" || book.available_copies <= 0)
    throw new Error("Book is not available");

  // 6️⃣ Calculate due date
  const borrowedAt = new Date();
  const dueDate = new Date();
  dueDate.setDate(borrowedAt.getDate() + LOAN_PERIOD_DAYS);

  // 7️⃣ Create transaction
  const transaction = await Transaction.create({
    book_id: bookId,
    member_id: memberId,
    borrowed_at: borrowedAt,
    due_date: dueDate,
    status: "active",
  });

  // 8️⃣ Update book copies/status
  book.available_copies -= 1;
  if (book.available_copies === 0) book.status = "borrowed";
  await book.save();

  return transaction;
};

export const returnBook = async (transactionId) => {
  const transaction = await Transaction.findByPk(transactionId, {
    include: [Book, Member],
  });

  if (!transaction) throw new Error("Transaction not found");
  if (transaction.status !== "active") throw new Error("Book already returned");

  const book = transaction.Book;
  const member = transaction.Member;
  const returnedAt = new Date();

  // 1️⃣ Update transaction
  transaction.returned_at = returnedAt;

  // 2️⃣ Check overdue and calculate fine
  let fineAmount = 0;
  if (returnedAt > transaction.due_date) {
    const diffTime = returnedAt - transaction.due_date;
    const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    fineAmount = overdueDays * FINE_PER_DAY;

    // Create fine
    await Fine.create({
      member_id: member.id,
      transaction_id: transaction.id,
      amount: fineAmount,
      paid_at: null,
    });
  }

  transaction.status = "returned";
  await transaction.save();

  // 3️⃣ Update book status/copies
  book.available_copies += 1;
  if (book.status === "borrowed") book.status = "available";
  await book.save();

  // 4️⃣ Check if member needs suspension
  const overdueCount = await Transaction.count({
    where: { member_id: member.id, status: "overdue" },
  });
  if (overdueCount >= 3) {
    member.status = "suspended";
    await member.save();
  }

  return { transaction, fineAmount };
};

export const markOverdueTransactions = async () => {
  const now = new Date();

  const overdueTransactions = await Transaction.findAll({
    where: {
      status: "active",
      due_date: { [Op.lt]: now },
    },
  });

  for (let t of overdueTransactions) {
    t.status = "overdue";
    await t.save();
  }

  // Suspend members with 3+ overdue books
  const members = await Member.findAll();
  for (let member of members) {
    const count = await Transaction.count({
      where: { member_id: member.id, status: "overdue" },
    });
    if (count >= 3 && member.status !== "suspended") {
      member.status = "suspended";
      await member.save();
    }
  }

  return overdueTransactions;
};

export const payFine = async (fineId) => {
  const fine = await Fine.findByPk(fineId);
  if (!fine) throw new Error("Fine not found");
  if (fine.paid_at) throw new Error("Fine already paid");

  fine.paid_at = new Date();
  await fine.save();

  return fine;
};
