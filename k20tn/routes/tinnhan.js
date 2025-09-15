module.exports = (app) => {
    const tinNhanController = require("../controllers/tinnhan.controller")
    const router = require("express").Router()
  
    // Lấy tất cả tin nhắn giữa hai người dùng
    router.get("/messages/:userId1/:userId2", tinNhanController.getMessagesBetweenUsers)
  
    // Lấy danh sách cuộc trò chuyện của một người dùng
    router.get("/conversations/:userId", tinNhanController.getConversations)
  
    // Gửi tin nhắn mới
    router.post("/send", tinNhanController.sendMessage)
  
    // Đánh dấu tin nhắn đã đọc
    router.put("/read/:senderId/:receiverId", tinNhanController.markAsRead)
  
    // Lấy số lượng tin nhắn chưa đọc
    router.get("/unread/:userId", tinNhanController.getUnreadCount)
  
    app.use("/api/tinnhan", router)
  }
  