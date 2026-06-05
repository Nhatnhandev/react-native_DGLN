import Venue from "../models/Venue.js";
import Court from "../models/Court.js";

// 1. [POST] Tạo địa điểm mới (Venue)
export const createVenue = async (req, res) => {
  try {
    const { name, address, amenities } = req.body;
    
    // Tạo Venue, lấy ownerId chính là id của user đang đăng nhập (từ Token)
    const newVenue = await Venue.create({
      ownerId: req.user.id,
      name,
      address,
      amenities,
    });

    res.status(201).json({ message: "Tạo địa điểm thành công!", venue: newVenue });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 2. [GET] Lấy danh sách địa điểm của chính chủ sân này
export const getMyVenues = async (req, res) => {
  try {
    const venues = await Venue.find({ ownerId: req.user.id });
    res.status(200).json(venues);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// 3. [POST] Thêm Sân (Court) vào một Địa điểm (Venue)
export const addCourt = async (req, res) => {
  try {
    const { venueId } = req.params;
    const { code, surfaceType, pricePerHour } = req.body;

    // Kiểm tra xem Venue này có đúng là của ông Owner đang đăng nhập không
    const venue = await Venue.findOne({ _id: venueId, ownerId: req.user.id });
    if (!venue) return res.status(403).json({ message: "Bạn không có quyền hoặc Venue không tồn tại!" });

    // Tạo Court mới
    const newCourt = await Court.create({
      venueId,
      code,
      surfaceType,
      pricePerHour,
    });

    res.status(201).json({ message: "Thêm sân thành công!", court: newCourt });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// ==========================================================
// 4. [GET] Lấy TẤT CẢ địa điểm (Dành cho trang chủ App Khách hàng)
// ==========================================================
// ==========================================================
// 4. [GET] Lấy TẤT CẢ địa điểm (Có hỗ trợ Tìm kiếm theo Tên/Địa chỉ)
// ==========================================================
export const getAllVenues = async (req, res) => {
  try {
    const { search } = req.query; // Hứng từ khóa từ App Mobile gửi lên
    let query = {};

    // Nếu người dùng có gõ chữ vào thanh tìm kiếm
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } }, // "i" = không phân biệt HOA/thường
          { address: { $regex: search, $options: "i" } }
        ]
      };
    }

    // Tìm trong DB với điều kiện đã lọc
    const venues = await Venue.find(query);
    res.status(200).json(venues);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server lấy danh sách", error: error.message });
  }
};
// 5. [GET] Lấy danh sách sân nhỏ (Courts) của một Venue cụ thể
export const getCourtsByVenue = async (req, res) => {
  try {
    const { venueId } = req.params;
    const courts = await Court.find({ venueId });
    res.status(200).json(courts);
  } catch (error) {
    res.status(500).json({ message: "Lỗi lấy danh sách sân nhỏ", error: error.message });
  }
};