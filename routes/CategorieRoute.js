import express from "express";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../controllers/CategoriesController.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js"
import authMiddlewareAdmin from "../middleware/authMiddlewareAdmin.js";
const router = express.Router();

router.get('/categories', getCategories);
router.post('/categories', authMiddlewareAdmin, createCategory);
router.put('/categories/:id', authMiddlewareAdmin, updateCategory);
router.delete('/categories/:id', authMiddlewareAdmin, deleteCategory);

export default router;