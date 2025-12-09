import { Book } from "../models/index.js";

// Create a new book
export const createBook = async (bookData) => {
  const book = await Book.create(bookData);
  return book;
};

// Get all books
export const getAllBooks = async () => {
  return await Book.findAll();
};

// Get book by ID
export const getBookById = async (id) => {
  const book = await Book.findByPk(id);
  if (!book) throw new Error("Book not found");
  return book;
};

// Update book by ID
export const updateBook = async (id, updateData) => {
  const book = await getBookById(id);
  await book.update(updateData);
  return book;
};

// Delete book by ID
export const deleteBook = async (id) => {
  const book = await getBookById(id);
  await book.destroy();
  return { message: "Book deleted successfully" };
};

// Get all available books
export const getAvailableBooks = async () => {
  return await Book.findAll({
    where: { status: "available", available_copies: { $gt: 0 } },
  });
};
