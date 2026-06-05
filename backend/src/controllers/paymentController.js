import Booking from "../models/Booking.js";
import moment from "moment";
import qs from "qs";
import crypto from "crypto";
import QRCode from "qrcode";
import axios from "axios"; 

function sortObject(obj) {
  let sorted = {};
  let str = [];
  let key;
  for (key in obj) {
    if (obj.hasOwnProperty(key)) {
      str.push(encodeURIComponent(key));
    }
  }
  str.sort();
  for (key = 0; key < str.length; key++) {
    sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
  }
  return sorted;
}

// ==========================================
// VNPAY (ĐÃ FIX LỖI TRÙNG MÃ ĐƠN HÀNG)
// ==========================================
export const createPaymentUrl = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId);

    if (!booking) return res.status(404).json({ message: "Không tìm thấy lịch đặt sân!" });
    if (booking.status !== "pending_payment") {
      return res.status(400).json({ message: "Đơn hàng này không ở trạng thái chờ thanh toán!" });
    }

    let date = new Date();
    let createDate = moment(date).format("YYYYMMDDHHmmss");
    let ipAddr = req.headers["x-forwarded-for"] || req.connection.remoteAddress || "127.0.0.1";

    let tmnCode = process.env.VNP_TMNCODE;
    let secretKey = process.env.VNP_HASHSECRET;
    let vnpUrl = process.env.VNP_URL;
    let returnUrl = process.env.VNP_RETURN_URL;

    let vnp_Params = {};
    vnp_Params["vnp_Version"] = "2.1.0";
    vnp_Params["vnp_Command"] = "pay";
    vnp_Params["vnp_TmnCode"] = tmnCode;
    vnp_Params["vnp_Locale"] = "vn";
    vnp_Params["vnp_CurrCode"] = "VND";

    // VŨ KHÍ BÍ MẬT: Gắn thêm timestamp vào sau bookingId để tạo mã duy nhất
    let uniqueTxnRef = bookingId + "_" + new Date().getTime(); 
    vnp_Params["vnp_TxnRef"] = uniqueTxnRef;

    vnp_Params["vnp_OrderInfo"] = "Thanh toan dat san DGLN: " + bookingId;
    vnp_Params["vnp_OrderType"] = "other";
    vnp_Params["vnp_Amount"] = booking.amount * 100;
    vnp_Params["vnp_ReturnUrl"] = returnUrl;
    vnp_Params["vnp_IpAddr"] = ipAddr;
    vnp_Params["vnp_CreateDate"] = createDate;

    vnp_Params = sortObject(vnp_Params);
    let signData = qs.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(new Buffer.from(signData, "utf-8")).digest("hex");
    
    vnp_Params["vnp_SecureHash"] = signed;
    vnpUrl += "?" + qs.stringify(vnp_Params, { encode: false });

    const qrCodeImage = await QRCode.toDataURL(vnpUrl);

    res.status(200).json({ message: "Tạo link thanh toán VNPay thành công", paymentUrl: vnpUrl, qrCode: qrCodeImage });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server VNPay", error: error.message });
  }
};

export const vnpayIpn = async (req, res) => {
  try {
    let vnp_Params = req.query;
    let secureHash = vnp_Params["vnp_SecureHash"];
    
    // ĐÃ SỬA: Tách bỏ phần timestamp dư thừa để lấy lại ID chuẩn đi tìm trong Database
    let txnRef = vnp_Params["vnp_TxnRef"];
    let orderId = txnRef.split("_")[0]; 

    let rspCode = vnp_Params["vnp_ResponseCode"];

    delete vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHashType"];

    vnp_Params = sortObject(vnp_Params);
    let secretKey = process.env.VNP_HASHSECRET;
    let signData = qs.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(new Buffer.from(signData, "utf-8")).digest("hex");

    if (secureHash === signed) {
      const booking = await Booking.findById(orderId);
      if (booking && booking.status === "pending_payment") {
        if (rspCode == "00") {
          booking.status = "confirmed";
        } else {
          booking.status = "cancelled";
        }
        await booking.save();
        res.status(200).json({ RspCode: "00", Message: "Confirm Success" });
      } else {
        res.status(200).json({ RspCode: "02", Message: "Order already confirmed or not pending" });
      }
    } else {
      res.status(200).json({ RspCode: "97", Message: "Checksum failed" });
    }
  } catch (error) {
    res.status(500).json({ RspCode: "99", Message: "Unknown error" });
  }
};

// ==========================================
// MOMO (GÓI TIN TỐI GIẢN TỐI ĐA ĐỂ LẤY QR)
// ==========================================
export const createMoMoPaymentUrl = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId);

    if (!booking) return res.status(404).json({ message: "Không tìm thấy lịch đặt sân!" });

    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const accessKey = process.env.MOMO_ACCESS_KEY;
    const secretKey = process.env.MOMO_SECRET_KEY;
    const redirectUrl = process.env.MOMO_RETURN_URL;
    const ipnUrl = process.env.MOMO_IPN_URL;
    
    // Ép kiểu số nguyên tuyệt đối
    const amount = Math.round(Number(booking.amount)); 
    
    // ĐỂ RỖNG extraData để tránh lỗi mã hóa Base64 của MoMo
    const extraData = ""; 
    const orderInfo = "Thanh toan DGLN";
    
    // Làm ngắn orderId lại, chỉ dùng chữ và số
    const orderId = "DGLN" + new Date().getTime(); 
    const requestId = orderId;
    const requestType = "captureWallet";

    const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;
    
    const signature = crypto.createHmac("sha256", secretKey).update(rawSignature).digest("hex");

    const requestBody = {
      partnerCode,
      partnerName: "DGLN",
      storeId: "DGLN_Store",
      requestId,
      amount,
      orderId,
      orderInfo,
      redirectUrl,
      ipnUrl,
      lang: "vi",
      requestType,
      autoCapture: true,
      extraData,
      signature,
    };

    const result = await axios.post(process.env.MOMO_API_URL, requestBody);

    if (result.data.resultCode !== 0) {
      console.log("====================================");
      console.log("❌ LỖI MOMO TỪ CHỐI TẠO LINK:", result.data);
      console.log("====================================");
      
      return res.status(400).json({ message: "MoMo từ chối: " + (result.data.localMessage || result.data.message) });
    }

    res.status(200).json({
      message: "Tạo mã MoMo thành công!",
      paymentUrl: result.data.payUrl, 
      qrCodeUrl: result.data.qrCodeUrl 
    });

  } catch (error) {
    console.log("❌ LỖI CRASH KHI GỌI MOMO:", error.message);
    res.status(500).json({ message: "Lỗi kết nối với MoMo", error: error.message });
  }
};

export const momoIpn = async (req, res) => {
  res.status(204).send(); 
};