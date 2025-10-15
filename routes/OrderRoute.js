import express from 'express';
import { createOrder, getOrders, getOrderUserId, getOrderById, updateOrder } from '../controllers/OrderController.js';
import authMiddlewareAdmin from '../middleware/authMiddlewareAdmin.js';
import { createOrderCashier } from '../controllers/OrderControllerCashier.js';
import authMiddlewareCashier from '../middleware/authMiddlewareCashier.js';
import { isAuthenticated } from "../middleware/isAuthenticated.js";
const router = express.Router();
// Bikin Best Practice
// router.get('/order/:type', getOrders);  (:type/:id) -> using query
// router.post('/order', createOrder);
// router.put('/order/:id', updateOrderType); -> tambahkan no_resi (done)
// tambahkan jika type 0 -> get all orders, type 1 -> tampilkan type 1, type 2 -> tampilkan type 2 (done)
// tidak perlu validasi jika create order (done)
// create order status langsung -> 0 (done)

// get order
router.get('/order', authMiddlewareAdmin, getOrders);
router.get('/order/:id', isAuthenticated, getOrderById);
router.get('/order/user/:id', isAuthenticated, getOrderUserId);
// Create a new order
router.post('/order', isAuthenticated, createOrder);
router.post('/order/cashier', authMiddlewareCashier, createOrderCashier);
// Update order by type by ID
router.put('/order/:id', authMiddlewareAdmin, updateOrder);

export default router;
