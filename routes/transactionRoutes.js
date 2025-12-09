import express from "express";
import * as transactionController from "../controllers/transactionController.js";

const router = express.Router();

router.post("/borrow", transactionController.borrowBook);
router.post("/:id/return", transactionController.returnBook);
router.get("/overdue", transactionController.getOverdueTransactions);

export default router;
