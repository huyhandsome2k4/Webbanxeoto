const db = require("../common/db")

const TinNhan = function (tinNhan) {
  this.ma_tin_nhan = tinNhan.ma_tin_nhan
  this.ma_nguoi_gui = tinNhan.ma_nguoi_gui
  this.ma_nguoi_nhan = tinNhan.ma_nguoi_nhan
  this.noi_dung = tinNhan.noi_dung
  this.thoi_gian_gui = tinNhan.thoi_gian_gui
  this.da_doc = tinNhan.da_doc || 0
}

// Lấy tất cả tin nhắn giữa hai người dùng
TinNhan.getMessagesBetweenUsers = (userId1, userId2, callback) => {
  const sqlString = `
    SELECT tin_nhan.*, 
           gui.ho_ten AS ten_nguoi_gui, 
           nhan.ho_ten AS ten_nguoi_nhan
    FROM tin_nhan
    LEFT JOIN tai_khoan AS gui ON tin_nhan.ma_nguoi_gui = gui.ma_tai_khoan
    LEFT JOIN tai_khoan AS nhan ON tin_nhan.ma_nguoi_nhan = nhan.ma_tai_khoan
    WHERE (tin_nhan.ma_nguoi_gui = ? AND tin_nhan.ma_nguoi_nhan = ?)
       OR (tin_nhan.ma_nguoi_gui = ? AND tin_nhan.ma_nguoi_nhan = ?)
    ORDER BY tin_nhan.thoi_gian_gui ASC
  `

  console.log("SQL Query:", sqlString, [userId1, userId2, userId2, userId1])

  db.query(sqlString, [userId1, userId2, userId2, userId1], (err, result) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log(`Found ${result.length} messages between users ${userId1} and ${userId2}`)
    callback(null, result)
  })
}

// Lấy danh sách cuộc trò chuyện của một người dùng
TinNhan.getConversations = (userId, callback) => {
  const sqlString = `
    SELECT 
      DISTINCT IF(t.ma_nguoi_gui = ?, t.ma_nguoi_nhan, t.ma_nguoi_gui) AS ma_nguoi_lien_he,
      tk.ho_ten AS ten_nguoi_lien_he,
      tk.email AS email_nguoi_lien_he,
      (SELECT noi_dung FROM tin_nhan 
       WHERE ((ma_nguoi_gui = ? AND ma_nguoi_nhan = tk.ma_tai_khoan) 
          OR (ma_nguoi_nhan = ? AND ma_nguoi_gui = tk.ma_tai_khoan))
       ORDER BY thoi_gian_gui DESC LIMIT 1) AS tin_nhan_cuoi,
      (SELECT thoi_gian_gui FROM tin_nhan 
       WHERE ((ma_nguoi_gui = ? AND ma_nguoi_nhan = tk.ma_tai_khoan) 
          OR (ma_nguoi_nhan = ? AND ma_nguoi_gui = tk.ma_tai_khoan))
       ORDER BY thoi_gian_gui DESC LIMIT 1) AS thoi_gian_cuoi,
      (SELECT COUNT(*) FROM tin_nhan 
       WHERE ma_nguoi_gui = tk.ma_tai_khoan AND ma_nguoi_nhan = ? AND da_doc = 0) AS so_tin_chua_doc
    FROM tin_nhan t
    JOIN tai_khoan tk ON (tk.ma_tai_khoan = t.ma_nguoi_gui OR tk.ma_tai_khoan = t.ma_nguoi_nhan)
    WHERE t.ma_nguoi_gui = ? OR t.ma_nguoi_nhan = ?
    GROUP BY ma_nguoi_lien_he
    ORDER BY thoi_gian_cuoi DESC
  `

  console.log("SQL Query:", sqlString, [userId, userId, userId, userId, userId, userId, userId, userId])

  db.query(sqlString, [userId, userId, userId, userId, userId, userId, userId, userId], (err, result) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log(`Found ${result.length} conversations for user ${userId}`)
    callback(null, result)
  })
}

// Gửi tin nhắn mới
TinNhan.sendMessage = (message, callback) => {
  const sqlString = "INSERT INTO tin_nhan SET ?"

  // Thêm thời gian gửi nếu chưa có
  if (!message.thoi_gian_gui) {
    message.thoi_gian_gui = new Date()
  }

  console.log("SQL Query:", sqlString, message)

  db.query(sqlString, message, (err, res) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log(`Message inserted with ID: ${res.insertId}`)
    callback(null, { ma_tin_nhan: res.insertId, ...message })
  })
}

// Đánh dấu tin nhắn đã đọc
TinNhan.markAsRead = (senderId, receiverId, callback) => {
  const sqlString = "UPDATE tin_nhan SET da_doc = 1 WHERE ma_nguoi_gui = ? AND ma_nguoi_nhan = ? AND da_doc = 0"

  console.log("SQL Query:", sqlString, [senderId, receiverId])

  db.query(sqlString, [senderId, receiverId], (err, res) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log(`Marked ${res.affectedRows} messages as read`)
    callback(null, { message: "Đã đánh dấu tất cả tin nhắn là đã đọc", affectedRows: res.affectedRows })
  })
}

// Lấy số lượng tin nhắn chưa đọc
TinNhan.getUnreadCount = (userId, callback) => {
  const sqlString = "SELECT COUNT(*) AS unread_count FROM tin_nhan WHERE ma_nguoi_nhan = ? AND da_doc = 0"

  console.log("SQL Query:", sqlString, [userId])

  db.query(sqlString, [userId], (err, res) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log(`User ${userId} has ${res[0].unread_count} unread messages`)
    callback(null, res[0])
  })
}

module.exports = TinNhan
