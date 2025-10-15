import express from "express";
import { getTransactionById } from "../controllers/TransactionController.js";
import authMiddlewareCashier from "../middleware/authMiddlewareCashier.js";

const router = express.Router();


router.get('/cashier/transaction/:id', authMiddlewareCashier, getTransactionById);

export default router;