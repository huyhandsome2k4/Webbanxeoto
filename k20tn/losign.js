var express = require('express');
const app = express()
const mysql = require('mysql2')
const cors = require('cors')

const jwt = require('jsonwebtoken');  // Thêm thư viện jsonwebtoken

app.use(express.json())
app.use(cors())

// Tạo database
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Huybeo08032@@4',
  database: 'banxe'
})

// Cấu hình bí mật (secret) để mã hóa token
const SECRET_KEY = 'your_secret_key';  // Bạn có thể thay thế với một giá trị khác bảo mật hơn

// Route GET cho đường dẫn gốc để hiển thị toàn bộ dữ liệu từ bảng tài khoản
app.get('/', (req, res) => {
  const sqlString = "SELECT * FROM tai_khoan";  // Câu lệnh SQL để lấy tất cả tài khoản
  db.query(sqlString, (err, result) => {
    if (err) {
      return res.status(500).send(err);  // Nếu có lỗi, trả về lỗi 500
    }
    res.json(result);  // Trả về kết quả dưới dạng JSON
  });
});

// Route đăng ký
app.post('/register', (req, res) => {
  const { username, password, email, quyen_truy_cap = 'user' } = req.body;  // Mặc định là 'user' nếu không có

  // Tạo SQL
  const SQL = 'INSERT INTO tai_khoan (email, mat_khau, quyen_truy_cap, ten_tai_khoan) VALUES (?, ?, ?, ?)';
  const values = [email, password, quyen_truy_cap, username]; 

  // Thực hiện câu lệnh SQL
  db.query(SQL, values, (err, result) => {
      if (err) {
          res.send(err)
      }
      else{
          console.log('Thêm thành công')
          res.send({message: 'User added!'})
      }
  })  
});

// Route đăng nhập
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Kiểm tra xem tên tài khoản và mật khẩu có được gửi hay không
  if (!username || !password) {
    return res.status(400).send({ message: 'Vui lòng nhập tên tài khoản và mật khẩu.' });
  }

  // Tìm kiếm tài khoản trong cơ sở dữ liệu
  const sqlString = 'SELECT * FROM tai_khoan WHERE ten_tai_khoan = ? AND mat_khau = ?';
  db.query(sqlString, [username, password], (err, result) => {
    if (err) {
      return res.status(500).send({ message: 'Lỗi hệ thống, vui lòng thử lại sau.' });
    }
    if (result.length === 0) {
      return res.status(401).send({ message: 'Sai tên tài khoản hoặc mật khẩu!' });
    }

    const user = result[0];  // Lấy người dùng đầu tiên
    // Tạo token khi đăng nhập thành công và thêm quyền (role) vào token
    const token = jwt.sign({ 
      userId: user.ma_tai_khoan, 
      username: user.ten_tai_khoan,
      role: user.quyen_truy_cap  // Thêm quyền vào token
    }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ message: 'Đăng nhập thành công!', token: token});
  });
});

// Middleware để kiểm tra tính hợp lệ của token
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).send({ message: 'Không có token, quyền truy cập bị từ chối!' });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: 'Token không hợp lệ!' });
    }
    req.userId = decoded.userId;
    req.role = decoded.role;  // Lưu role vào request
    next();  // Chuyển tiếp yêu cầu đến route tiếp theo
  });
};

// Route bảo mật, chỉ có thể truy cập khi có token hợp lệ
app.get('/profile', verifyToken, (req, res) => {
  const userId = req.userId;

  const sqlString = 'SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?';
  db.query(sqlString, [userId], (err, result) => {
    if (err) {
      return res.status(500).send(err);
    }
    if (result.length === 0) {
      return res.status(404).send({ message: 'Không tìm thấy người dùng!' });
    }
    res.json(result[0]);  // Trả về thông tin người dùng
  });
});

// Route bảo mật cho admin, chỉ cho phép admin truy cập
app.get('/admin', verifyToken, (req, res) => {
  if (req.role !== 'admin') {
    return res.status(403).send({ message: 'Quyền truy cập bị từ chối!' });
  }

  // Trả về dữ liệu dành riêng cho admin
  res.json({ message: 'Chào mừng bạn đến với trang Admin' });
});

port = 3002;
app.listen(port, function() {
  console.log(`Server đang chạy tại http://localhost:${port}`);
});


app.post('/register', (req, res) => {
  const { username, password, email, quyen_truy_cap = 'user' } = req.body;  // Mặc định là 'user'

  // Kiểm tra nếu thiếu thông tin
  if (!username || !password || !email) {
    return res.status(400).send({ message: 'Vui lòng điền đầy đủ thông tin' });
  }

  // Tạo SQL
  const SQL = 'INSERT INTO tai_khoan (email, mat_khau, quyen_truy_cap, ten_tai_khoan) VALUES (?, ?, ?, ?)';
  const values = [email, password, quyen_truy_cap, username]; 

  // Thực hiện câu lệnh SQL
  db.query(SQL, values, (err, result) => {
      if (err) {
          res.status(500).send(err); // Nếu có lỗi, trả về lỗi 500
      } else {
          res.status(201).send({ message: 'Tạo tài khoản thành công!' }); // Nếu thành công
      }
  });  
});
