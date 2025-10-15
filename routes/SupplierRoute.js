import express from "express";
import { createSupplier, deleteSupplierById, getSuppliers, updateSupplierById } from "../controllers/SupplierController.js";
import authMiddlewareAdmin from "../middleware/authMiddlewareAdmin.js";
const router = express.Router();

// Get all suppliers
router.get('/suppliers', authMiddlewareAdmin, getSuppliers);

// Create new supplier
router.post('/suppliers', authMiddlewareAdmin, createSupplier);

// Update supplier by ID
router.put('/suppliers/:id', authMiddlewareAdmin, updateSupplierById);

// Delete supplier by ID
router.delete('/suppliers/:id', authMiddlewareAdmin, deleteSupplierById);

export default router;