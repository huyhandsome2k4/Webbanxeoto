const db = require('../common/db');
const TaiKhoan = function (taiKhoan) {
    this.ma_tai_khoan = taiKhoan.ma_tai_khoan
    this.ho_ten = taiKhoan.ho_ten
    this.email = taiKhoan.email
    // Add other fields as needed
}

// Get user by ID
TaiKhoan.getById = (userId, callback) => {
    console.log("TaiKhoan.getById called with userId:", userId)
  
    try {
      const sqlString = "SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?"
  
      console.log("SQL Query:", sqlString, [userId])
  
      db.query(sqlString, [userId], (err, result) => {
        if (err) {
          console.error("Database error in TaiKhoan.getById:", err)
          return callback(err, null)
        }
  
        console.log("Query result:", result)
  
        if (result.length === 0) {
          return callback(null, null)
        }
  
        callback(null, result[0])
      })
    } catch (error) {
      console.error("Exception in TaiKhoan.getById:", error)
      callback(error, null)
    }
  }




const registerUser = (email, password, username, quyen_truy_cap = 'user', ho_ten, ngay_sinh , dia_chi, callback) => {
    const SQL = 'INSERT INTO tai_khoan (email, mat_khau, quyen_truy_cap, ten_tai_khoan, ho_ten, ngay_sinh, dia_chi) VALUES (?, ?, ?, ?)';
    const values = [email, password, quyen_truy_cap, username, ho_ten, ngay_sinh, dia_chi];

    db.query(SQL, values, (err, result) => {
        if (err) {
            return callback(err);
        }
        callback(null, result);
    });
};

const loginUser = (username, callback) => {
    const sqlString = 'SELECT * FROM tai_khoan WHERE ten_tai_khoan = ?';
    db.query(sqlString, [username], (err, result) => {
        if (err) {
            return callback(err);
        }
        if (result.length === 0) {
            return callback(null, null);
        }
        callback(null, result[0]);
    });
};

const getUserById = (userId, callback) => {
    const sqlString = 'SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?';
    db.query(sqlString, [userId], (err, result) => {
        if (err) {
            return callback(err);
        }
        callback(null, result[0]);
    });
};

module.exports = {
    registerUser,
    loginUser,
    getUserById
};
