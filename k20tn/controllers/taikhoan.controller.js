// taikhoan.controller.js
const db = require('../common/db');  // Import kết nối từ db.js
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'your_secret_key';  // Cấu hình key để mã hóa token

// Đăng ký tài khoản mới
exports.register = (req, res) => {
  const { email, ten_tai_khoan, mat_khau, quyen_truy_cap = 'user', ho_ten, ngay_sinh, dia_chi, so_dien_thoai } = req.body;

  if (!email || !ten_tai_khoan || !mat_khau || !ho_ten || !ngay_sinh || !dia_chi || !so_dien_thoai) {
    return res.status(400).send({ message: 'Vui lòng điền đầy đủ thông tin' });
  }

  // Kiểm tra xem email hoặc tên tài khoản đã tồn tại chưa
  db.query('SELECT * FROM tai_khoan WHERE email = ? OR ten_tai_khoan = ?', [email, ten_tai_khoan], (err, result) => {
    if (err) {
      return res.status(500).send({ message: 'Lỗi hệ thống khi kiểm tra tài khoản' });
    }

    if (result.length > 0) {
      return res.status(400).send({ message: 'Email hoặc tên tài khoản đã tồn tại' });
    }

    // Thêm tài khoản vào cơ sở dữ liệu mà không mã hóa mật khẩu
    const sqlString = 'INSERT INTO tai_khoan (email, mat_khau, quyen_truy_cap, ten_tai_khoan, ho_ten, ngay_sinh, dia_chi, so_dien_thoai) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sqlString, [email, mat_khau, quyen_truy_cap, ten_tai_khoan, ho_ten, ngay_sinh, dia_chi, so_dien_thoai], (err, result) => {
      if (err) {
        return res.status(500).send({ message: 'Lỗi khi đăng ký tài khoản' });
      }
      res.status(201).send({ message: 'Tạo tài khoản thành công!' });
    });
  });
};



// Đăng nhập tài khoản
exports.login = (req, res) => {
  const { ten_tai_khoan, mat_khau } = req.body;

  if (!ten_tai_khoan || !mat_khau) {
    return res.status(400).send({ message: 'Vui lòng nhập tên tài khoản và mật khẩu.' });
  }

  // Kiểm tra tài khoản trong cơ sở dữ liệu
  db.query('SELECT * FROM tai_khoan WHERE ten_tai_khoan = ?', [ten_tai_khoan], (err, result) => {
    if (err) {
      return res.status(500).send({ message: 'Lỗi hệ thống khi đăng nhập' });
    }

    if (result.length === 0) {
      return res.status(401).send({ message: 'Tài khoản không tồn tại!' });
    }

    const user = result[0];  // Lấy tài khoản đầu tiên từ kết quả

    // So sánh mật khẩu
    if (mat_khau !== user.mat_khau) {
      return res.status(401).send({ message: 'Mật khẩu không chính xác!' });
    }

    // Tạo token khi đăng nhập thành công
    const token = jwt.sign({ 
      
      userId: user.ma_tai_khoan, 
      username: user.ten_tai_khoan,
      role: user.quyen_truy_cap 
    }, SECRET_KEY, { expiresIn: '1h' });

    // Trả về token cho người dùng
    res.json({ 
      message: 'Đăng nhập thành công!', 
      ma_tai_khoan: user.ma_tai_khoan,  // Trả về ma_tai_khoan
      ten_tai_khoan: user.ten_tai_khoan ,
      token: token,
      role: user.quyen_truy_cap  // Trả về role cùng với token
    });
  });

};


// Lấy người dùng theo ID - Sử dụng truy vấn DB trực tiếp
exports.getById = (req, res) => {
  const userId = req.params.id

  console.log(`Đang lấy thông tin người dùng với ID: ${userId}`)

  if (!userId) {
    return res.status(400).json({ message: "Thiếu thông tin người dùng" })
  }

  try {
    // Sử dụng truy vấn DB trực tiếp thay vì model
    db.query("SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?", [userId], (err, result) => {
      if (err) {
        console.error("Lỗi khi lấy thông tin người dùng:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err.message || err })
      }

      if (result.length === 0) {
        console.log(`Không tìm thấy người dùng với ID: ${userId}`)
        return res.status(404).json({ message: "Không tìm thấy người dùng" })
      }

      const user = result[0]
      console.log(`Đã tìm thấy người dùng: ${JSON.stringify(user)}`)
      res.json(user)
    })
  } catch (error) {
    console.error("Ngoại lệ trong controller getById:", error)
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message || error })
  }
}