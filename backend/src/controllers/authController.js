import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();
// [POST] Đăng ký tài khoản
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Kiểm tra email đã tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "Email đã được sử dụng!" });

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Tạo user mới
    const newUser = await User.create({
      name,
      email,
      passwordHash,
      phone,
      role: role || "customer" // Mặc định là khách hàng
    });

    res.status(201).json({ message: "Đăng ký thành công!", userId: newUser._id });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// [POST] Đăng nhập
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Tìm user
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Sai email hoặc mật khẩu!" });

    // Kiểm tra pass
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Sai email hoặc mật khẩu!" });

    // Tạo Token (có chứa id và role của user)
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" } // Token sống 7 ngày
    );

    res.status(200).json({
      message: "Đăng nhập thành công!",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
    
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// Cấu hình Email gửi đi (Bạn cần dùng Gmail và tạo Mật khẩu ứng dụng - App Password)
// Tạm thời test thì có thể để cứng email của bạn vào đây, sau này đưa vào file .env
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Lấy từ .env
    pass: process.env.EMAIL_PASS  // Lấy từ .env
  }
});

// [POST] Yêu cầu gửi mã OTP Quên mật khẩu
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(404).json({ message: "Email này chưa được đăng ký!" });

    // Tạo mã OTP ngẫu nhiên 6 số
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Lưu OTP vào database, cho phép sống trong 10 phút
    user.resetOtp = otp;
    user.resetOtpExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    // Gửi email
    const mailOptions = {
      from: '"DGLN Badminton" <no-reply@dgln.com>',
      to: email,
      subject: 'Mã OTP Đặt Lại Mật Khẩu',
      html: `<h3>Chào bạn,</h3><p>Mã OTP để đặt lại mật khẩu của bạn là: <b style="font-size:20px; color:#3deb98;">${otp}</b></p><p>Mã này sẽ hết hạn sau 10 phút.</p>`
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Mã OTP đã được gửi đến email của bạn!" });

  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// [POST] Xác nhận OTP và đổi mật khẩu mới
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ 
      email, 
      resetOtp: otp, 
      resetOtpExpire: { $gt: Date.now() } // Kiểm tra xem OTP còn hạn không
    });

    if (!user) return res.status(400).json({ message: "Mã OTP không hợp lệ hoặc đã hết hạn!" });

    // Mã hóa mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    
    // Xóa OTP đi sau khi dùng xong
    user.resetOtp = null;
    user.resetOtpExpire = null;
    await user.save();

    res.status(200).json({ message: "Đặt lại mật khẩu thành công!" });

  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// [PUT] Đổi mật khẩu
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    // 1. Kiểm tra mật khẩu cũ có đúng không
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Mật khẩu hiện tại không đúng!" });

    // 2. Mã hóa mật khẩu mới và lưu
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// [PUT] Cập nhật thông tin cá nhân
export const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    
    // Tìm user và cập nhật, { new: true } để trả về data sau khi đã update
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone },
      { new: true }
    ).select("-passwordHash -resetOtp -resetOtpExpire"); // Ẩn các trường nhạy cảm đi

    res.status(200).json({ message: "Cập nhật thông tin thành công!", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};