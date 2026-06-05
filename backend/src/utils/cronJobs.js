import cron from 'node-cron';
import Booking from '../models/Booking.js';
import Order from '../models/Order.js'; // Nhúng thêm Order để dọn cả đơn cửa hàng

export const startCronJobs = () => {
  // Lịch trình: '* * * * *' nghĩa là chạy lặp lại CỨ MỖI 1 PHÚT
  cron.schedule('* * * * *', async () => {
    try {
      // 1. Tính toán thời điểm "10 phút trước" so với hiện tại
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

      // 2. Chém bay lịch ĐẶT SÂN vi phạm (> 10 phút chưa thanh toán)
      const bookingResult = await Booking.updateMany(
        { status: 'pending_payment', createdAt: { $lte: tenMinutesAgo } },
        { $set: { status: 'cancelled' } }
      );

      // 3. Chém bay ĐƠN CỬA HÀNG vi phạm (> 10 phút chưa thanh toán)
      const orderResult = await Order.updateMany(
        { status: 'pending_payment', createdAt: { $lte: tenMinutesAgo } },
        { $set: { status: 'cancelled' } }
      );

      // 4. In log ra màn hình Console để theo dõi
      if (bookingResult.modifiedCount > 0) {
        console.log(`[CRON JOB] 🏸 Đã tự động hủy ${bookingResult.modifiedCount} lịch đặt sân quá hạn 10 phút!`);
      }
      if (orderResult.modifiedCount > 0) {
        console.log(`[CRON JOB] 🛒 Đã tự động hủy ${orderResult.modifiedCount} đơn Cửa hàng quá hạn 10 phút!`);
      }

    } catch (error) {
      console.log('[CRON JOB] ❌ Lỗi khi tự động dọn dẹp:', error.message);
    }
  });

  console.log('[CRON JOB] ⏱️ Người gác cổng đã thức giấc và bắt đầu tuần tra mỗi phút!');
};