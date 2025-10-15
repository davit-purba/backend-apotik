import express from "express";
import { loginUser, registerUser, logoutUser, getProfil } from "../controllers/AuthController.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";
import limiterRequest from "../middleware/limiterRequest.js";
const router = express.Router();

router.post('/auth/login', limiterRequest.loginLimiter, loginUser);
router.post("/auth/logout", logoutUser);
router.get("/auth/profile", isAuthenticated, getProfil);
router.post('/auth/register', limiterRequest.loginLimiter, registerUser);

export default router;