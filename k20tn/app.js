var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var cors = require('cors')


// Import các router
const indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var nhanvienRouter = require('./routes/banxe');
var daiLy = require('./routes/daily');
var xeoTo = require('./routes/xeoto')
const taiKhoanRoutes = require('./routes/taikhoan'); // Change this line to match your actual file name
const hangchoRoutes = require('./routes/hangcho');
const bodyParser = require('body-parser');
const tinnhan = require('./routes/tinnhan');
const tk = require('./routes/tk');


// Khởi tạo ứng dụng Express
var app = express();  // Đúng
app.use(cors())
// Port của server
const port = 5000;

// Set up view engine (ejs)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');


// Middleware
app.use(bodyParser.json());  // Dùng body-parser để xử lý dữ liệu POST
// Cấu hình middleware
app.use(logger('dev')); // Logger middleware
app.use(express.json()); // Middleware xử lý dữ liệu JSON
app.use(express.urlencoded({ extended: true })); // Middleware xử lý form-urlencoded
app.use(cookieParser()); // Middleware xử lý cookies
app.use(express.static(path.join(__dirname, 'public'))); // Xử lý tệp tĩnh từ thư mục public



// Cấu hình Express để phục vụ ảnh từ thư mục 'uploads'
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/layout/images', express.static(path.join(__dirname, 'layout/images')));

// Các route
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/banxe', nhanvienRouter);
app.use('/daily', daiLy);
app.use('/xeoto', xeoTo); 
app.use('/tk', tk);
// Kết nối route hangcho
app.use('/hangcho', hangchoRoutes); // Đảm bảo rằng bạn đã gán đúng URL
app.use('/taikhoan', taiKhoanRoutes);
app.use('/tinnhan', tinnhan)
// Catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404)); // Nếu không tìm thấy route, sẽ chuyển tiếp đến handler lỗi
});

// Error handler
app.use(function(err, req, res, next) {
  // Set locals, chỉ cung cấp lỗi trong môi trường phát triển
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // Render trang lỗi
  res.status(err.status || 500);
  res.render('error');  // Render trang error (file error.ejs trong thư mục views)
});




// Khởi tạo và chạy server
app.listen(port, function() {
  console.log(`Server đang chạy tại http://localhost:${port}`);
});



module.exports = app;
