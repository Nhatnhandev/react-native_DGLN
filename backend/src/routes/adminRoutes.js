import express from "express";
import { updateVenueStatus } from "../controllers/adminController.js";
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Bất khả xâm phạm: Bắt buộc phải có Token VÀ Role phải là "admin"
router.use(verifyToken, authorizeRoles("admin"));

// API: Cập nhật trạng thái Venue
router.patch("/venues/:id/status", updateVenueStatus);

export default router;