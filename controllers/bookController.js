import * as bookService from "../services/bookService.js";

// Create a new book
export const createBook = async (req, res) => {
  try {
    const book = await bookService.createBook(req.body);
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all books
export const getAllBooks = async (req, res) => {
  try {
    const books = await bookService.getAllBooks();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get book by ID
export const getBookById = async (req, res) => {
  try {
    const book = await bookService.getBookById(req.params.id);
    res.json(book);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// Update book by ID
export const updateBook = async (req, res) => {
  try {
    const book = await bookService.updateBook(req.params.id, req.body);
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete book by ID
export const deleteBook = async (req, res) => {
  try {
    const result = await bookService.deleteBook(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// Get all available books
export const getAvailableBooks = async (req, res) => {
  try {
    const books = await bookService.getAvailableBooks();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
