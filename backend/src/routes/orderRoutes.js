// routes/orderRoutes.js
import express from "express";
import { createStoreOrder, getMyOrders } from "../controllers/orderController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";
import { verifyVnPaySignature } from "../utils/vnPayConfig.js"; // Sử dụng helper để xác thực mã băm
import Order from "../models/Order.js";

const router = express.Router();

// --- API CHỨC NĂNG ---
router.post("/", verifyToken, createStoreOrder);
router.get("/my", verifyToken, getMyOrders);

// --- XỬ LÝ PHẢN HỒI VNPAY (WEBHOOK/RETURN) ---
router.get("/vnpay_return", async (req, res) => {
  try {
    const vnp_Params = req.query;
    const secureHash = vnp_Params["vnp_SecureHash"];
    
    // Tách lấy ID đơn hàng từ chuỗi TxnRef (Ví dụ: "ID_TIMESTAMP")[cite: 44, 45]
    const orderId = vnp_Params["vnp_TxnRef"]?.split("_")[0]; 

    // 1. KIỂM TRA BẢO MẬT (CHECKSUM)[cite: 52]
    const isValid = verifyVnPaySignature(vnp_Params, secureHash);

    if (isValid) {
      const order = await Order.findById(orderId);

      // 2. XỬ LÝ CẬP NHẬT TRẠNG THÁI[cite: 12, 16, 24]
      // Chỉ xử lý nếu đơn hàng tồn tại và đang ở trạng thái 'pending_payment'
      if (order && order.status === "pending_payment") {
        if (vnp_Params["vnp_ResponseCode"] === "00") {
          order.status = "confirmed";
          console.log(`✅ [VNPAY STORE] Giao dịch THÀNH CÔNG: Order ${orderId}`); 
        } else {
          order.status = "cancelled";
          console.error(`❌ [VNPAY STORE] Giao dịch THẤT BẠI: Order ${orderId}. Mã lỗi: ${vnp_Params["vnp_ResponseCode"]}`);
        }
        await order.save();
      } else {
        console.warn(`⚠️ [VNPAY STORE] Đơn hàng ${orderId} không tìm thấy hoặc đã được xử lý trước đó.`);
      }

      // 3. HIỂN THỊ GIAO DIỆN PHẢN HỒI CHO NGƯỜI DÙNG[cite: 16, 32]
      const isSuccess = vnp_Params["vnp_ResponseCode"] === "00";
      res.send(`
        <div style="text-align: center; margin-top: 50px; font-family: sans-serif; padding: 20px;">
          <h1 style="color: ${isSuccess ? "#4CAF50" : "#e74c3c"}; font-size: 28px;">
            ${isSuccess ? "🎉 Thanh toán thành công!" : "❌ Giao dịch thất bại"}
          </h1>
          <p style="font-size: 18px; color: #555;">
            ${isSuccess ? "Cảm ơn bạn đã mua sắm tại DGLN Store." : "Đã có lỗi xảy ra trong quá trình thanh toán."}
          </p>
          <div style="margin-top: 30px;">
            <a href="dgln://store" style="display: inline-block; padding: 12px 25px; background: #222; color: #fff; text-decoration: none; border-radius: 10px; font-weight: bold;">
              Quay lại Ứng dụng
            </a>
          </div>
          <p style="margin-top: 20px; font-size: 14px; color: #999;">Bạn có thể đóng trình duyệt này sau khi quay lại App.</p>
        </div>
      `);
    } else {
      // LOG LỖI BẢO MẬT KHI SAI MÃ CHECKSUM[cite: 52]
      console.error(`🚨 [VNPAY SECURITY] Sai mã Checksum cho Order ${orderId}. Có dấu hiệu giả mạo dữ liệu!`);
      res.status(400).send("<h1>Lỗi bảo mật: Dữ liệu không hợp lệ!</h1>");
    }
  } catch (error) {
    console.error(`🔥 [SYSTEM ERROR] Lỗi nghiêm trọng tại vnpay_return:`, error.message);
    res.status(500).send("Lỗi xử lý đơn hàng từ server");
  }
});

export default router;