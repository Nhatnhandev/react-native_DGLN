import express from "express";
import { register, login, forgotPassword, resetPassword, changePassword, updateProfile } from '../controllers/authController.js';
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
// API test thử xem Token có hoạt động không
router.get("/me", verifyToken, (req, res) => {
  res.status(200).json({ message: "Bạn đã được xác thực!", user: req.user });
});
router.put('/change-password', verifyToken, changePassword);
router.put('/profile', verifyToken, updateProfile);
export default router;