// upload.middleware.js
const multer = require('multer');
const path = require('path');

// Cấu hình lưu file vào thư mục 'uploads'
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Lưu file vào thư mục uploads (đảm bảo thư mục này tồn tại)
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    // Tạo tên file duy nhất bằng cách gộp timestamp và tên gốc (loại bỏ khoảng trắng nếu cần)
    const uniqueSuffix = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, uniqueSuffix);
  },
});

const upload = multer({ storage });

module.exports = upload;
