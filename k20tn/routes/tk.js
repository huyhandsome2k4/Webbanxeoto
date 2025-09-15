var express = require("express")
var router = express.Router()
const taiKhoanController = require("../controllers/tk.controller")

// Lấy tất cả tài khoản
router.get("/", taiKhoanController.getAll)

// Lấy tài khoản theo ID
router.get("/:id", taiKhoanController.getById)

// Thêm tài khoản mới
router.post("/", taiKhoanController.insert)

// Cập nhật tài khoản theo ID
router.put("/:id", taiKhoanController.update)

// Xóa tài khoản theo ID
router.delete("/:id", taiKhoanController.delete)

// Đăng nhập
router.post("/login", taiKhoanController.login)

module.exports = router
