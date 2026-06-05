import express from 'express';
import { 
    createCourt,
    updateCourtPricing, 
    getOwnerDashboard, 
    getMyCourts,
    updateCourtStatus,
    getMyCustomers 
} from '../controllers/ownerController.js';
import { verifyToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Tất cả các route dưới đây đều yêu cầu đăng nhập và quyền 'owner'
router.use(verifyToken);
router.use(authorizeRoles('owner'));

// 1. Route thống kê Dashboard (Doanh thu, lịch đặt hôm nay)[cite: 5]
router.get('/dashboard', getOwnerDashboard);

// 2. Route lấy danh sách sân thuộc sở hữu của chủ sân
router.get('/my-courts', getMyCourts);

// 3. Route cập nhật trạng thái sân (Khóa/Mở sân bảo trì)
router.patch('/courts/:id/status', updateCourtStatus);

// 4. Route cập nhật giá cơ bản và giờ cao điểm
router.put('/courts/:id/pricing', updateCourtPricing);

router.post("/courts", createCourt);

router.get('/customers', getMyCustomers);
export default router;