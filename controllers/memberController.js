import * as memberService from "../services/memberService.js";

// Create a new member
export const createMember = async (req, res) => {
  try {
    const member = await memberService.createMember(req.body);
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all members
export const getAllMembers = async (req, res) => {
  try {
    const members = await memberService.getAllMembers();
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get member by ID
export const getMemberById = async (req, res) => {
  try {
    const member = await memberService.getMemberById(req.params.id);
    res.json(member);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// Update member by ID
export const updateMember = async (req, res) => {
  try {
    const member = await memberService.updateMember(req.params.id, req.body);
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete member by ID
export const deleteMember = async (req, res) => {
  try {
    const result = await memberService.deleteMember(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// Get books currently borrowed by member
export const getBorrowedBooks = async (req, res) => {
  try {
    const books = await memberService.getBorrowedBooks(req.params.id);
    res.json(books);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};
