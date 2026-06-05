import jwt from "jsonwebtoken";

// Middleware kiểm tra xem người dùng đã đăng nhập (có Token) chưa
export const verifyToken = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1]; // Format: Bearer <token>

  if (!token) return res.status(401).json({ message: "Từ chối truy cập! Không có token." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Gắn thông tin {id, role} vào req để các hàm sau dùng
    next();
  } catch (error) {
    res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn!" });
  }
};

// Middleware kiểm tra quyền (RBAC - Role Based Access Control)
// Ví dụ dùng: authorizeRoles("admin", "owner")
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Bạn không có quyền thực hiện hành động này!" });
    }
    next();
  };
};