// routes/taikhoan.js
const express = require('express');
const router = express.Router();
const taikhoanController = require('../controllers/taikhoan.controller');

// Đăng ký tài khoản
router.post('/register', taikhoanController.register);

// Đăng nhập tài khoản
router.post('/login', taikhoanController.login);

module.exports = router;
