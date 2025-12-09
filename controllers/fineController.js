import * as transactionService from "../services/transactionService.js";

// Pay a fine
export const payFine = async (req, res) => {
  try {
    const fineId = req.params.id;
    const fine = await transactionService.payFine(fineId);
    res.json(fine);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
