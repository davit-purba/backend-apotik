import express from "express";
import { createProduct, deleteProduct, getProducts, updateProduct } from "../controllers/ProductController.js";
import authMiddlewareAdmin from "../middleware/authMiddlewareAdmin.js";
const router = express.Router();

// Bikin Best Practice
router.get('/products', getProducts);
router.post('/products',authMiddlewareAdmin,  createProduct);
router.put('/products/:id', authMiddlewareAdmin, updateProduct);
router.delete('/products/:id', authMiddlewareAdmin, deleteProduct);

export default router;