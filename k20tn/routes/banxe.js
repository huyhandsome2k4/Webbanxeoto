var express = require('express');
var router = express.Router();
const banxeController = require("../controllers/banxe.controller");

// Lấy tất cả xe ô tô
router.get('/', banxeController.getAll);

// Lấy xe ô tô theo ID
router.get('/:id', banxeController.getById);

// Thêm xe ô tô mới
router.post('/', banxeController.insert);

// Cập nhật xe ô tô theo ID
router.put('/:id', banxeController.update);

// Xóa xe ô tô theo ID
router.delete('/:id', banxeController.delete);

module.exports = router;
