import Booking from "../models/Booking.js";
import Venue from "../models/Venue.js";
import Court from "../models/Court.js";

// 1. Lấy dữ liệu thống kê Dashboard
export const getOwnerDashboard = async (req, res) => {
  try {
    const myVenues = await Venue.find({ ownerId: req.user.id });
    const venueIds = myVenues.map(v => v._id);

    const myCourts = await Court.find({ venueId: { $in: venueIds } });
    const courtIds = myCourts.map(c => c._id);

    const allBookings = await Booking.find({ courtId: { $in: courtIds } })
      .populate('userId', 'name phone email')
      .populate({
        path: 'courtId',
        populate: { path: 'venueId', select: 'name' }
      })
      .sort({ startTime: 1 });

    const totalRevenue = allBookings
      .filter(b => b.status === 'confirmed')
      .reduce((sum, b) => sum + (b.amount || 0), 0);

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todaysBookings = allBookings.filter(b => {
      const bookingDate = new Date(b.startTime);
      return bookingDate >= startOfDay && bookingDate <= endOfDay;
    });

    res.status(200).json({
      totalRevenue,
      totalBookings: allBookings.length,
      todayCount: todaysBookings.length,
      todaysBookings
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi tải dữ liệu Dashboard", error: error.message });
  }
};

// 2. API lấy danh sách sân thuộc quản lý
export const getMyCourts = async (req, res) => {
  try {
    const myVenues = await Venue.find({ ownerId: req.user.id });
    const venueIds = myVenues.map(v => v._id);

    const myCourts = await Court.find({ venueId: { $in: venueIds } })
      .populate('venueId', 'name address');

    res.status(200).json(myCourts);
  } catch (error) {
    res.status(500).json({ message: "Lỗi tải danh sách sân", error: error.message });
  }
};

// 3. Cập nhật giá cơ bản và giờ cao điểm (Cần thiết cho edit-court-price.tsx)
export const updateCourtPricing = async (req, res) => {
  try {
    const { id } = req.params;
    const { pricePerHour, peakPrices } = req.body;

    const court = await Court.findById(id).populate('venueId');
    if (!court) return res.status(404).json({ message: "Không tìm thấy sân." });

    // Kiểm tra quyền sở hữu (đảm bảo ownerId trong Venue khớp với User đang đăng nhập)
    if (court.venueId.ownerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền chỉnh sửa sân này." });
    }

    court.pricePerHour = pricePerHour;
    court.peakPrices = peakPrices;
    await court.save();

    res.status(200).json({ message: "Cập nhật bảng giá thành công!", court });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi cập nhật giá.", error: error.message });
  }
};

// 4. THÊM MỚI: Cập nhật trạng thái sân (Khóa/Mở sân bảo trì)
export const updateCourtStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'active' hoặc 'maintenance'

    const court = await Court.findById(id).populate('venueId');
    if (!court) return res.status(404).json({ message: "Không tìm thấy sân." });

    // Kiểm tra quyền sở hữu
    if (court.venueId.ownerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền chỉnh sửa trạng thái sân này." });
    }

    court.status = status;
    await court.save();

    res.status(200).json({ message: "Đã cập nhật trạng thái sân thành công", court });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi cập nhật trạng thái.", error: error.message });
  }
};
// controllers/ownerController.js
export const createCourt = async (req, res) => {
  try {
    const { venueId, code, type, pricePerHour } = req.body;

    // 1. Kiểm tra xem cơ sở (Venue) có tồn tại và thuộc về chủ này không
    const venue = await Venue.findOne({ _id: venueId, ownerId: req.user.id });
    if (!venue) {
      return res.status(403).json({ message: "Cơ sở không hợp lệ hoặc không thuộc quyền sở hữu của bạn." });
    }

    // 2. Tạo sân mới
    const newCourt = new Court({
      venueId,
      code,
      surfaceType: type, // Khớp với trường surfaceType trong Model Court.js
      pricePerHour,
      status: 'active'
    });

    await newCourt.save();
    res.status(201).json({ message: "Thêm sân thành công!", court: newCourt });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi thêm sân.", error: error.message });
  }
};
export const getMyCustomers = async (req, res) => {
  try {
    // 1. Tìm các sân thuộc sở hữu của chủ sân này[cite: 6]
    const myVenues = await Venue.find({ ownerId: req.user.id }).select("_id");
    const myCourts = await Court.find({ venueId: { $in: myVenues.map(v => v._id) } }).select("_id");

    // 2. Tìm tất cả Booking của các sân đó và lấy danh sách User duy nhất[cite: 6, 8]
    const bookings = await Booking.find({ courtId: { $in: myCourts.map(c => c._id) } })
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    const customersMap = new Map();
    bookings.forEach(b => {
      if (b.userId && !customersMap.has(b.userId._id.toString())) {
        customersMap.set(b.userId._id.toString(), {
          _id: b.userId._id,
          name: b.userId.name,
          email: b.userId.email,
          phone: b.userId.phone,
          lastBooking: b.createdAt
        });
      }
    });

    res.status(200).json(Array.from(customersMap.values()));
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};