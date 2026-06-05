import Booking from "../models/Booking.js";
import Court from "../models/Court.js";
import Venue from "../models/Venue.js";
import mongoose from "mongoose";

// [POST] Đặt sân mới
export const createBooking = async (req, res) => {
  // Bắt đầu một Transaction (Phiên giao dịch độc quyền)
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { courtId, startTime, endTime, paymentMethod } = req.body;
    const userId = req.user.id; // Lấy ID từ Token của khách hàng

    // 1. Kiểm tra sân có tồn tại không VÀ kéo theo dữ liệu của Venue
    const court = await Court.findById(courtId).populate("venueId");
    if (!court) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Sân không tồn tại!" });
    }

    // Kiểm tra xem Địa điểm (Venue) có đang hoạt động không
    if (!court.venueId || court.venueId.status !== "active") {
      await session.abortTransaction();
      return res.status(400).json({ message: "Rất tiếc, cơ sở này hiện đang đóng cửa hoặc chưa được duyệt!" });
    }

    // Kiểm tra thêm xem cái sân nhỏ (Court) này có đang bị chủ sân khóa tạm thời không
    if (court.status !== "active") {
      await session.abortTransaction();
      return res.status(400).json({ message: "Sân này hiện đang tạm nghỉ bảo trì!" });
    }

    // 2. Thuật toán chống Double-booking
    // Sân bị trùng nếu: (Start_Mới < End_Cũ) VÀ (End_Mới > Start_Cũ)
    const conflictBooking = await Booking.findOne({
      courtId,
      status: { $in: ["pending_payment", "confirmed"] }, // Đang giữ chỗ hoặc đã xác nhận
      startTime: { $lt: new Date(endTime) },
      endTime: { $gt: new Date(startTime) }
    }).session(session); // Gắn session để khóa bản ghi

    if (conflictBooking) {
      await session.abortTransaction(); // Hủy giao dịch ngay lập tức
      return res.status(400).json({ 
        message: "Rất tiếc, sân này đã có người đặt trong khung giờ bạn chọn!" 
      });
    }

    // 3. Tính tiền (Số giờ * Giá 1 giờ)
    const hours = (new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60);
    if (hours <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Thời gian đặt không hợp lệ!" });
    }
    const amount = court.pricePerHour * hours;

    // 4. Tạo lịch đặt sân (Gắn session vào)
    const newBooking = await Booking.create([{
      userId,
      courtId,
      startTime,
      endTime,
      amount,
      paymentMethod: paymentMethod || "cash"
    }], { session });

    // Mọi thứ hoàn hảo -> Lưu dữ liệu vĩnh viễn (Commit)
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ 
      message: "Giữ chỗ thành công! Vui lòng thanh toán trong 5 phút.", 
      booking: newBooking[0] 
    });

  } catch (error) {
    // Nếu có lỗi, hủy toàn bộ giao dịch, không lưu rác vào DB
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
  
};// [GET] Dành cho Khách hàng: Lấy lịch sử đặt sân của mình
export const getMyBookings = async (req, res) => {
  try {
    // Tìm tất cả booking của user đang đăng nhập
    // Dùng .populate() để kéo luôn thông tin Sân (Court) và Địa điểm (Venue) ra cho app dễ hiển thị
    const bookings = await Booking.find({ userId: req.user.id })
      .populate({
        path: "courtId",
        select: "code surfaceType pricePerHour",
        populate: { path: "venueId", select: "name address" } // Kéo lồng thêm thông tin Venue
      })
      .sort({ createdAt: -1 }); // Sắp xếp cái mới nhất lên đầu

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// [GET] Dành cho Chủ sân: Xem lịch khách đặt tại cơ sở của mình
export const getOwnerBookings = async (req, res) => {
  try {
    // 1. Tìm tất cả các Địa điểm (Venue) mà ông Chủ này đang sở hữu
    const myVenues = await Venue.find({ ownerId: req.user.id }).select("_id");
    const venueIds = myVenues.map(v => v._id);

    // 2. Tìm tất cả các Sân (Court) thuộc các Địa điểm trên
    const myCourts = await Court.find({ venueId: { $in: venueIds } }).select("_id");
    const courtIds = myCourts.map(c => c._id);

    // 3. Lấy tất cả lịch đặt nằm trong các Sân đó
    const bookings = await Booking.find({ courtId: { $in: courtIds } })
      .populate("userId", "name email phone") // Hiện tên, SĐT khách để chủ sân gọi
      .populate("courtId", "code")
      .sort({ startTime: 1 }); // Sắp xếp theo giờ đá từ sớm đến muộn

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// [PATCH] Hủy lịch đặt sân
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params; // ID của lịch đặt
    const userId = req.user.id; // ID của người dùng từ Token

    // 1. Tìm đơn hàng và kiểm tra quyền sở hữu
    const booking = await Booking.findOne({ _id: id, userId: userId });

    if (!booking) {
      return res.status(404).json({ message: "Không tìm thấy đơn đặt sân này!" });
    }

    // 2. Chỉ cho phép hủy khi đơn đang ở trạng thái chờ thanh toán
    if (booking.status !== "pending_payment") {
      return res.status(400).json({ 
        message: "Chỉ có thể hủy đơn hàng đang chờ thanh toán!" 
      });
    }

    // 3. Cập nhật trạng thái thành 'cancelled'
    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({ message: "Đã hủy đơn đặt sân thành công!" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi hủy đơn", error: error.message });
  }
};