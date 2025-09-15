// middleware/verifyToken.js
const jwt = require('jsonwebtoken');
const SECRET_KEY = 'your_secret_key';  // Thay thế với secret key của bạn

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).send({ message: 'Không có token, quyền truy cập bị từ chối!' });
    }

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).send({ message: 'Token không hợp lệ!' });
        }
        req.userId = decoded.userId;  // Lưu ID người dùng vào req
        req.role = decoded.role;      // Lưu role vào req
        next();  // Chuyển tiếp yêu cầu đến route tiếp theo
    });
};

module.exports = { verifyToken };
