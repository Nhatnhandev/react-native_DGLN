import Order from "../models/Order.js";
import moment from "moment";
import qs from "qs";
import crypto from "crypto";
import QRCode from "qrcode";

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

// 1. API Lấy lịch sử mua hàng
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: "Lỗi tải lịch sử mua hàng", error: error.message });
  }
};

// 2. API Tạo đơn hàng và gọi VNPay
export const createStoreOrder = async (req, res) => {
  try {
    const { items, totalAmount } = req.body;
    
    // Lưu đơn hàng vào DB với trạng thái pending
    const newOrder = new Order({
      userId: req.user.id,
      items,
      totalAmount,
      status: "pending_payment" 
    });
    const savedOrder = await newOrder.save();

    // === TẠO LINK VNPAY ===
    let date = new Date();
    let createDate = moment(date).format("YYYYMMDDHHmmss");
    let ipAddr = req.headers["x-forwarded-for"] || req.connection.remoteAddress || "127.0.0.1";

    let tmnCode = process.env.VNP_TMNCODE;
    let secretKey = process.env.VNP_HASHSECRET;
    let vnpUrl = process.env.VNP_URL;
    
    // Đổi link return về trang orders thay vì payments
    let returnUrl = "http://10.0.2.2:4000/api/orders/vnpay_return"; // NHỚ ĐỔI IP NẾU CẦN

    let vnp_Params = {};
    vnp_Params["vnp_Version"] = "2.1.0";
    vnp_Params["vnp_Command"] = "pay";
    vnp_Params["vnp_TmnCode"] = tmnCode;
    vnp_Params["vnp_Locale"] = "vn";
    vnp_Params["vnp_CurrCode"] = "VND";

    // Tạo mã đơn hàng duy nhất chống trùng lặp
    let uniqueTxnRef = savedOrder._id + "_" + new Date().getTime(); 
    vnp_Params["vnp_TxnRef"] = uniqueTxnRef;

    vnp_Params["vnp_OrderInfo"] = "Thanh toan mua hang DGLN: " + savedOrder._id;
    vnp_Params["vnp_OrderType"] = "other";
    vnp_Params["vnp_Amount"] = totalAmount * 100;
    vnp_Params["vnp_ReturnUrl"] = returnUrl;
    vnp_Params["vnp_IpAddr"] = ipAddr;
    vnp_Params["vnp_CreateDate"] = createDate;

    vnp_Params = sortObject(vnp_Params);
    let signData = qs.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(new Buffer.from(signData, "utf-8")).digest("hex");
    
    vnp_Params["vnp_SecureHash"] = signed;
    vnpUrl += "?" + qs.stringify(vnp_Params, { encode: false });

    // Tạo QR Code
    const qrCodeImage = await QRCode.toDataURL(vnpUrl);

    res.status(200).json({ 
      message: "Tạo đơn hàng thành công", 
      paymentUrl: vnpUrl, 
      qrCode: qrCodeImage 
    });

  } catch (error) {
    res.status(500).json({ message: "Lỗi server tạo đơn hàng", error: error.message });
  }
};