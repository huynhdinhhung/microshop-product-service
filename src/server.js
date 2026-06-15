const express = require("express"); // Import Express để tạo API server.
const mongoose = require("mongoose"); // Import Mongoose để kết nối MongoDB.
const cors = require("cors"); // Import CORS để cho phép gọi API.
require("dotenv").config(); // Đọc biến môi trường từ .env nếu có.

const app = express(); // Tạo app Express.
const PORT = process.env.PORT || 3002; // Port product-service, mặc định 3002.
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/microshop_product"; // Chuỗi kết nối MongoDB.

app.use(cors()); // Bật CORS.
app.use(express.json()); // Cho phép đọc JSON body.

const productSchema = new mongoose.Schema({ // Khai báo schema sản phẩm.
  name: { type: String, required: true }, // Tên sản phẩm là chuỗi và bắt buộc.
  price: { type: Number, required: true }, // Giá sản phẩm là số và bắt buộc.
  stock: { type: Number, default: 0 } // Tồn kho là số, mặc định 0.
}); // Kết thúc schema.

const Product = mongoose.model("Product", productSchema); // Tạo model Product.

app.get("/health", (req, res) => { // API kiểm tra product-service.
  res.json({ // Trả JSON.
    service: "product-service", // Tên service.
    status: "ok", // Trạng thái service.
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" // Trạng thái MongoDB.
  }); // Kết thúc response.
}); // Kết thúc route /health.

app.get("/products", async (req, res, next) => { // API lấy danh sách sản phẩm.
  try { // Bắt đầu xử lý lỗi.
    const products = await Product.find(); // Lấy toàn bộ sản phẩm.
    res.json(products); // Trả danh sách sản phẩm.
  } catch (error) { // Nếu lỗi.
    next(error); // Chuyển sang middleware lỗi.
  } // Kết thúc try/catch.
}); // Kết thúc route GET /products.

app.post("/products", async (req, res, next) => { // API tạo sản phẩm mới.
  try { // Bắt đầu xử lý lỗi.
    const { name, price, stock } = req.body; // Lấy dữ liệu từ request body.
    const product = await Product.create({ name, price, stock }); // Tạo sản phẩm trong MongoDB.
    res.status(201).json(product); // Trả sản phẩm vừa tạo.
  } catch (error) { // Nếu lỗi.
    next(error); // Chuyển sang middleware lỗi.
  } // Kết thúc try/catch.
}); // Kết thúc route POST /products.

app.get("/error", (req, res) => { // API cố tình tạo lỗi.
  throw new Error("Demo error from product-service"); // Ném lỗi giả lập.
}); // Kết thúc route /error.

app.use((error, req, res, next) => { // Middleware xử lý lỗi.
  console.error("[PRODUCT ERROR]", error.message); // In lỗi ra log container.
  res.status(500).json({ // Trả status 500.
    service: "product-service", // Cho biết lỗi từ product-service.
    error: error.message // Nội dung lỗi.
  }); // Kết thúc response.
}); // Kết thúc middleware lỗi.

async function startServer() { // Hàm khởi động service.
  await mongoose.connect(MONGO_URI); // Kết nối MongoDB.
  console.log("Product service connected to MongoDB"); // In log kết nối thành công.

  const count = await Product.countDocuments(); // Đếm số sản phẩm hiện có.

  if (count === 0) { // Nếu chưa có sản phẩm.
    await Product.create({ name: "Coffee", price: 15000, stock: 100 }); // Tạo sản phẩm mẫu Coffee.
    await Product.create({ name: "Milk Tea", price: 25000, stock: 50 }); // Tạo sản phẩm mẫu Milk Tea.
    console.log("Default products created"); // In log đã tạo dữ liệu mẫu.
  } // Kết thúc if.

  app.listen(PORT, () => { // Cho service lắng nghe port.
    console.log(`Product service running on port ${PORT}`); // In log service đang chạy.
  }); // Kết thúc listen.
} // Kết thúc startServer.

startServer().catch((error) => { // Gọi hàm startServer và bắt lỗi.
  console.error("Product service failed:", error.message); // In lỗi khởi động.
  process.exit(1); // Thoát nếu lỗi.
}); // Kết thúc catch.
