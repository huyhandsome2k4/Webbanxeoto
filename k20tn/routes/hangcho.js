// routes/hangcho.js
const express = require('express');
const router = express.Router();
const hangchoController = require('../controllers/hangcho.controller');

// Đăng tin bán xe
router.post('/create-listing', hangchoController.createListing);

// Duyệt tin đăng
router.post('/approve', hangchoController.approveListing);

// Từ chối tin đăng
router.post('/reject', hangchoController.rejectListing);

// Lấy tất cả tin đăng
router.get('/', hangchoController.getAllListings);

module.exports = router;
