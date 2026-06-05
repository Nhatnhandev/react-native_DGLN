import Venue from "../models/Venue.js";

// [PATCH] Admin duyệt hoặc khóa sân
export const updateVenueStatus = async (req, res) => {
  try {
    const { id } = req.params; // Lấy ID của Venue trên URL
    const { status } = req.body; // Admin gửi trạng thái muốn đổi lên ("active" hoặc "inactive")

    // Kiểm tra đầu vào
    if (!["active", "inactive", "pending"].includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ!" });
    }

    // Tìm và cập nhật Venue
    const venue = await Venue.findByIdAndUpdate(
      id,
      { status },
      { new: true } // Trả về data mới sau khi update
    );

    if (!venue) {
      return res.status(404).json({ message: "Không tìm thấy địa điểm này!" });
    }

    res.status(200).json({ 
      message: `Đã cập nhật trạng thái địa điểm thành: ${status}`, 
      venue 
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};