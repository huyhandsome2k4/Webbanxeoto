const db = require("../common/db")

module.exports = {
  // Lấy tất cả tin nhắn giữa hai người dùng
  getMessagesBetweenUsers: (req, res) => {
    const userId1 = req.params.userId1
    const userId2 = req.params.userId2

    console.log(`Đang lấy tin nhắn giữa người dùng ${userId1} và ${userId2}`)

    // Kiểm tra tham số đầu vào
    if (!userId1 || !userId2) {
      return res.status(400).json({ message: "Thiếu thông tin người dùng" })
    }

    // Kiểm tra người dùng có tồn tại không - sử dụng truy vấn trực tiếp
    db.query("SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?", [userId1], (err, senderResult) => {
      if (err) {
        console.log("Lỗi khi kiểm tra người dùng:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }

      if (senderResult.length === 0) {
        console.log(`Người dùng ${userId1} không tồn tại`)
        return res.status(400).json({ message: "Người dùng không tồn tại" })
      }

      const sender = senderResult[0]

      db.query("SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?", [userId2], (err, receiverResult) => {
        if (err) {
          console.log("Lỗi khi kiểm tra người dùng:", err)
          return res.status(500).json({ message: "Lỗi hệ thống", error: err })
        }

        if (receiverResult.length === 0) {
          console.log(`Người dùng ${userId2} không tồn tại`)
          return res.status(400).json({ message: "Người dùng không tồn tại" })
        }

        const receiver = receiverResult[0]

        // Lấy tin nhắn - sử dụng truy vấn trực tiếp
        const sqlQuery = `
          SELECT t.*, 
                 s.ho_ten as ten_nguoi_gui, 
                 r.ho_ten as ten_nguoi_nhan
          FROM tin_nhan t
          JOIN tai_khoan s ON t.ma_nguoi_gui = s.ma_tai_khoan
          JOIN tai_khoan r ON t.ma_nguoi_nhan = r.ma_tai_khoan
          WHERE (t.ma_nguoi_gui = ? AND t.ma_nguoi_nhan = ?)
             OR (t.ma_nguoi_gui = ? AND t.ma_nguoi_nhan = ?)
          ORDER BY t.thoi_gian_gui ASC
        `

        db.query(sqlQuery, [userId1, userId2, userId2, userId1], (err, messages) => {
          if (err) {
            console.log("Lỗi khi lấy tin nhắn:", err)
            return res.status(500).json({ message: "Lỗi hệ thống", error: err })
          }

          console.log(`Đã tìm thấy ${messages.length} tin nhắn giữa người dùng ${userId1} và ${userId2}`)

          // Đánh dấu tin nhắn là đã đọc - sử dụng truy vấn trực tiếp
          db.query(
            "UPDATE tin_nhan SET da_doc = 1 WHERE ma_nguoi_gui = ? AND ma_nguoi_nhan = ? AND da_doc = 0",
            [userId2, userId1],
            (markErr) => {
              if (markErr) {
                console.log("Lỗi khi đánh dấu tin nhắn đã đọc:", markErr)
              } else {
                console.log(`Đã đánh dấu tin nhắn đã đọc từ ${userId2} đến ${userId1}`)
              }
            },
          )

          res.json(messages)
        })
      })
    })
  },

  // Lấy danh sách cuộc trò chuyện của một người dùng
  getConversations: (req, res) => {
    const userId = req.params.userId

    console.log(`Đang lấy cuộc trò chuyện cho người dùng ${userId}`)

    if (!userId) {
      return res.status(400).json({ message: "Thiếu thông tin người dùng" })
    }

    // Kiểm tra người dùng có tồn tại không - sử dụng truy vấn trực tiếp
    db.query("SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?", [userId], (err, userResult) => {
      if (err) {
        console.log("Lỗi khi kiểm tra người dùng:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }

      if (userResult.length === 0) {
        console.log(`Người dùng ${userId} không tồn tại`)
        return res.status(400).json({ message: "Người dùng không tồn tại" })
      }

      // Sử dụng subquery để lấy tin nhắn mới nhất cho mỗi cuộc trò chuyện
      const sqlQuery = `
        WITH LatestMessages AS (
          SELECT 
            t.*,
            CASE 
              WHEN t.ma_nguoi_gui = ? THEN t.ma_nguoi_nhan
              ELSE t.ma_nguoi_gui
            END as ma_nguoi_lien_he,
            ROW_NUMBER() OVER (
              PARTITION BY 
                CASE 
                  WHEN t.ma_nguoi_gui = ? THEN t.ma_nguoi_nhan
                  ELSE t.ma_nguoi_gui
                END
              ORDER BY t.thoi_gian_gui DESC
            ) as row_num
          FROM tin_nhan t
          WHERE t.ma_nguoi_gui = ? OR t.ma_nguoi_nhan = ?
        )
        SELECT 
          lm.ma_nguoi_lien_he,
          tk.ho_ten as ten_nguoi_lien_he,
          lm.noi_dung as tin_nhan_cuoi,
          lm.thoi_gian_gui as thoi_gian_cuoi,
          (SELECT COUNT(*) FROM tin_nhan 
           WHERE ma_nguoi_gui = lm.ma_nguoi_lien_he 
           AND ma_nguoi_nhan = ? 
           AND da_doc = 0) as so_tin_chua_doc
        FROM LatestMessages lm
        JOIN tai_khoan tk ON lm.ma_nguoi_lien_he = tk.ma_tai_khoan
        WHERE lm.row_num = 1
        ORDER BY lm.thoi_gian_gui DESC
      `

      // Nếu MySQL của bạn không hỗ trợ CTE (WITH), hãy sử dụng truy vấn thay thế này
      const alternativeSqlQuery = `
        SELECT 
          contact_id as ma_nguoi_lien_he,
          tk.ho_ten as ten_nguoi_lien_he,
          latest_message.noi_dung as tin_nhan_cuoi,
          latest_message.thoi_gian_gui as thoi_gian_cuoi,
          (SELECT COUNT(*) FROM tin_nhan 
           WHERE ma_nguoi_gui = contact_id 
           AND ma_nguoi_nhan = ? 
           AND da_doc = 0) as so_tin_chua_doc
        FROM (
          SELECT 
            CASE 
              WHEN t.ma_nguoi_gui = ? THEN t.ma_nguoi_nhan
              ELSE t.ma_nguoi_gui
            END as contact_id,
            MAX(t.ma_tin_nhan) as latest_message_id
          FROM tin_nhan t
          WHERE t.ma_nguoi_gui = ? OR t.ma_nguoi_nhan = ?
          GROUP BY contact_id
        ) as contacts
        JOIN tin_nhan latest_message ON latest_message.ma_tin_nhan = contacts.latest_message_id
        JOIN tai_khoan tk ON contacts.contact_id = tk.ma_tai_khoan
        ORDER BY latest_message.thoi_gian_gui DESC
      `

      // Sử dụng truy vấn thay thế
      db.query(alternativeSqlQuery, [userId, userId, userId, userId, userId], (err, conversations) => {
        if (err) {
          console.log("Lỗi khi lấy danh sách cuộc trò chuyện:", err)
          return res.status(500).json({ message: "Lỗi hệ thống", error: err })
        }

        console.log(`Đã tìm thấy ${conversations.length} cuộc trò chuyện cho người dùng ${userId}`)
        res.json(conversations)
      })
    })
  },

  // Gửi tin nhắn mới
  sendMessage: (req, res) => {
    const message = {
      ma_nguoi_gui: req.body.ma_nguoi_gui,
      ma_nguoi_nhan: req.body.ma_nguoi_nhan,
      noi_dung: req.body.noi_dung,
      thoi_gian_gui: new Date(),
      da_doc: 0,
    }

    console.log(`Đang gửi tin nhắn từ ${message.ma_nguoi_gui} đến ${message.ma_nguoi_nhan}`)
    console.log("Nội dung tin nhắn:", message)

    // Kiểm tra dữ liệu đầu vào
    if (!message.ma_nguoi_gui || !message.ma_nguoi_nhan || !message.noi_dung) {
      return res.status(400).json({ message: "Thiếu thông tin tin nhắn" })
    }

    // Kiểm tra người gửi và người nhận có tồn tại không - sử dụng truy vấn trực tiếp
    db.query("SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?", [message.ma_nguoi_gui], (err, senderResult) => {
      if (err) {
        console.log("Lỗi khi kiểm tra người gửi:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }

      if (senderResult.length === 0) {
        console.log(`Người gửi ${message.ma_nguoi_gui} không tồn tại`)
        return res.status(400).json({ message: "Người gửi không tồn tại" })
      }

      const sender = senderResult[0]

      db.query("SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?", [message.ma_nguoi_nhan], (err, receiverResult) => {
        if (err) {
          console.log("Lỗi khi kiểm tra người nhận:", err)
          return res.status(500).json({ message: "Lỗi hệ thống", error: err })
        }

        if (receiverResult.length === 0) {
          console.log(`Người nhận ${message.ma_nguoi_nhan} không tồn tại`)
          return res.status(400).json({ message: "Người nhận không tồn tại" })
        }

        const receiver = receiverResult[0]

        // Gửi tin nhắn - sử dụng truy vấn trực tiếp
        db.query(
          "INSERT INTO tin_nhan (ma_nguoi_gui, ma_nguoi_nhan, noi_dung, thoi_gian_gui, da_doc) VALUES (?, ?, ?, ?, ?)",
          [message.ma_nguoi_gui, message.ma_nguoi_nhan, message.noi_dung, message.thoi_gian_gui, message.da_doc],
          (err, result) => {
            if (err) {
              console.log("Lỗi khi gửi tin nhắn:", err)
              return res.status(500).json({ message: "Lỗi hệ thống", error: err })
            }

            // Lấy tin nhắn vừa gửi
            db.query("SELECT * FROM tin_nhan WHERE ma_tin_nhan = ?", [result.insertId], (err, messageResult) => {
              if (err) {
                console.log("Lỗi khi lấy tin nhắn vừa gửi:", err)
                return res.status(500).json({ message: "Lỗi hệ thống", error: err })
              }

              // Thêm thông tin người gửi và người nhận vào kết quả
              const sentMessage = messageResult[0]
              sentMessage.ten_nguoi_gui = sender.ho_ten
              sentMessage.ten_nguoi_nhan = receiver.ho_ten

              console.log("Tin nhắn đã được gửi thành công:", sentMessage)
              res.status(201).json(sentMessage)
            })
          },
        )
      })
    })
  },

  // Đánh dấu tin nhắn đã đọc
  markAsRead: (req, res) => {
    const senderId = req.params.senderId
    const receiverId = req.params.receiverId

    console.log(`Đánh dấu tin nhắn từ ${senderId} đến ${receiverId} là đã đọc`)

    if (!senderId || !receiverId) {
      return res.status(400).json({ message: "Thiếu thông tin người dùng" })
    }

    // Sử dụng truy vấn trực tiếp
    db.query(
      "UPDATE tin_nhan SET da_doc = 1 WHERE ma_nguoi_gui = ? AND ma_nguoi_nhan = ? AND da_doc = 0",
      [senderId, receiverId],
      (err, result) => {
        if (err) {
          console.log("Lỗi khi đánh dấu tin nhắn đã đọc:", err)
          return res.status(500).json({ message: "Lỗi hệ thống", error: err })
        }

        console.log(`Đã đánh dấu ${result.affectedRows} tin nhắn là đã đọc`)
        res.json(result)
      },
    )
  },

  // Lấy số lượng tin nhắn chưa đọc
  getUnreadCount: (req, res) => {
    const userId = req.params.userId

    console.log(`Đang lấy số lượng tin nhắn chưa đọc cho người dùng ${userId}`)

    if (!userId) {
      return res.status(400).json({ message: "Thiếu thông tin người dùng" })
    }

    // Sử dụng truy vấn trực tiếp
    db.query(
      "SELECT COUNT(*) as unread_count FROM tin_nhan WHERE ma_nguoi_nhan = ? AND da_doc = 0",
      [userId],
      (err, result) => {
        if (err) {
          console.log("Lỗi khi lấy số lượng tin nhắn chưa đọc:", err)
          return res.status(500).json({ message: "Lỗi hệ thống", error: err })
        }

        console.log(`Người dùng ${userId} có ${result[0].unread_count} tin nhắn chưa đọc`)
        res.json(result[0])
      },
    )
  },
}
