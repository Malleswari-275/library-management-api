import express from "express";
import * as memberController from "../controllers/memberController.js";

const router = express.Router();

router.post("/", memberController.createMember);
router.get("/", memberController.getAllMembers);
router.get("/:id", memberController.getMemberById);
router.get("/:id/borrowed", memberController.getBorrowedBooks);
router.put("/:id", memberController.updateMember);
router.delete("/:id", memberController.deleteMember);

export default router;
