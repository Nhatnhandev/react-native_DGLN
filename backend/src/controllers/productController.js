import Product from "../models/Product.js";

// [GET] Lấy danh sách sản phẩm (Hỗ trợ lọc theo danh mục và tìm kiếm)
export const getAllProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = {};

    // 1. Tìm theo tên
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    
    // 2. Lọc theo danh mục (Nếu không phải là chữ 'All')
    if (category && category !== 'All') {
      query.category = category;
    }

    const products = await Product.find(query);
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
// [POST] Thêm sản phẩm mới (Chỉ Admin)
export const addProduct = async (req, res) => {
  try {
    const { name, brand, category, price, image } = req.body;
    
    // Tạo sản phẩm mới trong Database
    const newProduct = await Product.create({
      name,
      brand,
      category,
      price,
      image
    });

    res.status(201).json({ 
      message: "Thêm sản phẩm thành công!", 
      product: newProduct 
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi thêm sản phẩm", error: error.message });
  }
};