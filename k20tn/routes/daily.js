var express = require('express');
var router = express.Router();
const daiLyController = require("../controllers/daily.controller");

// Lấy tất cả đại lý
router.get('/', daiLyController.getAll);

// Lấy đại lý theo ID
router.get('/:id', daiLyController.getById);

// Thêm đại lý mới
router.post('/', daiLyController.insert);

// Cập nhật đại lý theo ID
router.put('/:id', daiLyController.update);

// Xóa đại lý theo ID
router.delete('/:id', daiLyController.delete);

module.exports = router;
