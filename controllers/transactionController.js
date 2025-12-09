import * as transactionService from "../services/transactionService.js";

// Borrow a book
export const borrowBook = async (req, res) => {
  try {
    const { memberId, bookId } = req.body;
    const transaction = await transactionService.borrowBook(memberId, bookId);
    res.status(201).json(transaction);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Return a book
export const returnBook = async (req, res) => {
  try {
    const transactionId = req.params.id;
    const result = await transactionService.returnBook(transactionId);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get overdue transactions
export const getOverdueTransactions = async (req, res) => {
  try {
    const overdueTransactions = await transactionService.markOverdueTransactions();
    res.json(overdueTransactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
