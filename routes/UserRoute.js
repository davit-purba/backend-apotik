import express from "express";
import { getUserById, getUsers, updateUser } from "../controllers/UserController.js";
import authMiddlewareAdmin from "../middleware/authMiddlewareAdmin.js";
const router = express.Router();

router.get('/users/:id', authMiddlewareAdmin, getUserById);
router.get('/users', authMiddlewareAdmin, getUsers);
router.put('/users/:id', authMiddlewareAdmin, updateUser);
// router.post('/users', authMiddlewareAdmin, createUser);

export default router;