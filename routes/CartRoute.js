import express from "express";
import { getCarts, createCart, deleteCart} from "../controllers/CartController.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";

const router = express.Router();

// Bikin Best Practice
router.get('/carts', isAuthenticated, getCarts);
router.post('/carts', isAuthenticated, createCart);
// router.put('/carts/:id', authMiddlewareAdmin, updateProduct);
router.delete('/carts/:id', isAuthenticated, deleteCart);

export default router;