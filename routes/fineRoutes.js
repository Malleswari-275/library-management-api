import express from "express";
import * as fineController from "../controllers/fineController.js";

const router = express.Router();

router.post("/:id/pay", fineController.payFine);

export default router;
