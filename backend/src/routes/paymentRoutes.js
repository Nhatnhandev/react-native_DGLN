import express from "express";
import { createPaymentUrl, vnpayIpn, createMoMoPaymentUrl, momoIpn } from "../controllers/paymentController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ==========================================
// VNPAY
// ==========================================
router.post("/create_url", verifyToken, createPaymentUrl);
router.get("/vnpay_ipn", vnpayIpn);
router.get("/vnpay_return", (req, res) => {
  res.send(`
    <div style="text-align: center; margin-top: 50px; font-family: sans-serif;">
      <h1 style="color: #4CAF50;">🎉 Giao dịch VNPay hoàn tất!</h1>
      <p>Cảm ơn bạn đã đặt sân. Hệ thống đã ghi nhận thanh toán.</p>
      <p>Bạn có thể đóng trình duyệt và quay lại ứng dụng.</p>
    </div>
  `);
});

// ==========================================a
// MOMO
// ==========================================
router.post("/momo/create_url", verifyToken, createMoMoPaymentUrl);
router.post("/momo_ipn", momoIpn);
router.get("/momo_return", (req, res) => {
  res.send(`
    <div style="text-align: center; margin-top: 50px; font-family: sans-serif;">
      <h1 style="color: #D82D8B;">🎉 Giao dịch MoMo hoàn tất!</h1>
      <p>Cảm ơn bạn đã đặt sân. Hệ thống đã ghi nhận thanh toán.</p>
      <p>Bạn có thể đóng trình duyệt và quay lại ứng dụng.</p>
    </div>
  `);
});

export default router;