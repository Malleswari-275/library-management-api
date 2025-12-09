import { Member, Transaction } from "../models/index.js";

// Create a new member
export const createMember = async (memberData) => {
  const member = await Member.create(memberData);
  return member;
};

// Get all members
export const getAllMembers = async () => {
  return await Member.findAll();
};

// Get member by ID
export const getMemberById = async (id) => {
  const member = await Member.findByPk(id);
  if (!member) throw new Error("Member not found");
  return member;
};

// Update member by ID
export const updateMember = async (id, updateData) => {
  const member = await getMemberById(id);
  await member.update(updateData);
  return member;
};

// Delete member by ID
export const deleteMember = async (id) => {
  const member = await getMemberById(id);
  await member.destroy();
  return { message: "Member deleted successfully" };
};

// Get all books currently borrowed by member
export const getBorrowedBooks = async (memberId) => {
  const member = await getMemberById(memberId);

  const borrowedTransactions = await Transaction.findAll({
    where: { member_id: member.id, status: "active" },
    include: ["Book"],
  });

  return borrowedTransactions.map((t) => t.Book);
};
