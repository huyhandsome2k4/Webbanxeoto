// xeoto.routes.js
const express = require('express');
const router = express.Router();
const xeOToController = require("../controllers/xeoto.controller");
const tinNhanController = require("../controllers/tinnhan.controller")
const taiKhoanController = require("../controllers/taikhoan.controller")
const upload = require('../middleware/upload.middleware');

// Lấy tất cả xe ô tô
router.get('/', xeOToController.getAll);

// Lấy xe ô tô theo ID
router.get('/:id', xeOToController.getById);

// Thêm xe ô tô mới (upload file)
router.post('/', upload.single('file'), xeOToController.insert);

// Cập nhật xe ô tô theo ID (upload file)
router.put('/:id', upload.single('file'), xeOToController.update);

// Xóa xe ô tô theo ID
router.delete('/:id', xeOToController.delete);

// // Đoạn mã trong backend (ví dụ: app.js hoặc routes/xeoto.js)
// router.get('/', (req, res) => {
//   const query = `
//       SELECT xe_o_to.*, tai_khoan.ho_ten
//       FROM xe_o_to
//       JOIN tai_khoan ON xe_o_to.ma_tai_khoan = tai_khoan.ma_tai_khoan`;
  
  
//   db.query(query, (err, results) => {
//       if (err) {
//           console.error('Lỗi khi truy vấn dữ liệu:', err);
//           return res.status(500).send('Lỗi hệ thống');
//       }
//       res.json(results);  // Trả kết quả dưới dạng JSON cho frontend
//   });
// });

// Định nghĩa route để lấy tất cả xe ô tô và tên người sở hữu
router.get('/all-cars/test', xeOToController.getAllCarsWithOwner);

router.get('/all-cars/test/:id', xeOToController.getCarByCarId);


// Định nghĩa route để lấy tin đăng của người dùng theo ma_tai_khoan
router.get('/listings/:userId', xeOToController.getListingsByUserId);



 // Thêm routes tin nhắn vào routes xe ô tô
  // Lấy tất cả tin nhắn giữa hai người dùng
  router.get("/messages/:userId1/:userId2", tinNhanController.getMessagesBetweenUsers)

  // Lấy danh sách cuộc trò chuyện của một người dùng
  router.get("/conversations/:userId", tinNhanController.getConversations)

  // Gửi tin nhắn mới
  router.post("/send-message", tinNhanController.sendMessage)

  // Đánh dấu tin nhắn đã đọc
  router.put("/read/:senderId/:receiverId", tinNhanController.markAsRead)

  // Lấy số lượng tin nhắn chưa đọc
  router.get("/unread/:userId", tinNhanController.getUnreadCount)

  // Lấy thông tin tài khoản

// Lấy thông tin tài khoản - FIX: Use the correct method name
router.get("/taikhoan/:id", taiKhoanController.getById)

// Thêm route để đánh dấu xe đã bán
router.post("/mark-as-sold", xeOToController.markAsSold)

 // Thêm route để lấy lịch sử bán xe của người dùng
 router.get("/sold-history/:userId", xeOToController.getSoldHistoryByUserId)
module.exports = router;
