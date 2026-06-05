import express from "express";
import { createVenue, getMyVenues, addCourt, getAllVenues, getCourtsByVenue } from "../controllers/venueController.js"; 
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ==========================================
// 1. PUBLIC ROUTE (Ai cũng xem được)
// ==========================================
router.get("/", getAllVenues); 
router.get("/:venueId/courts", getCourtsByVenue); // Lấy danh sách sân nhỏ của 1 Venue

// ==========================================
// 2. PRIVATE ROUTES (Chỉ dành cho Chủ Sân - Owner)
// ==========================================
router.post("/", verifyToken, authorizeRoles("owner"), createVenue); 
router.get("/my", verifyToken, authorizeRoles("owner"), getMyVenues); 
router.post("/:venueId/courts", verifyToken, authorizeRoles("owner"), addCourt); 

export default router;