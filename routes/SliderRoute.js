import express from "express";
import { createSlider, getSliders, deleteSlider } from "../controllers/SliderController.js";
import authMiddlewareAdmin from "../middleware/authMiddlewareAdmin.js";
const router = express.Router();

router.get('/sliders', getSliders);
router.post('/sliders', authMiddlewareAdmin,  createSlider);
router.delete('/sliders/:id', authMiddlewareAdmin, deleteSlider);

export default router;