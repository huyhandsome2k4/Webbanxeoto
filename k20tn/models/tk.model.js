const db = require("../common/db")

const TaiKhoan = function (taiKhoan) {
  this.ma_tai_khoan = taiKhoan.ma_tai_khoan
  this.email = taiKhoan.email
  this.mat_khau = taiKhoan.mat_khau
  this.quyen_truy_cap = taiKhoan.quyen_truy_cap
  this.ten_tai_khoan = taiKhoan.ten_tai_khoan
  this.ho_ten = taiKhoan.ho_ten
  this.ngay_sinh = taiKhoan.ngay_sinh
  this.dia_chi = taiKhoan.dia_chi
  this.so_dien_thoai = taiKhoan.so_dien_thoai
}

// Lấy tài khoản theo ID
TaiKhoan.getById = (id, callback) => {
  const sqlString = "SELECT * FROM tai_khoan WHERE ma_tai_khoan = ?"
  db.query(sqlString, id, (err, result) => {
    if (err) {
      return callback({ error: err })
    }
    callback(result)
  })
}

// Lấy tất cả tài khoản
TaiKhoan.getAll = (callback) => {
  const sqlString = "SELECT * FROM tai_khoan"
  db.query(sqlString, (err, result) => {
    if (err) {
      return callback({ error: err })
    }
    callback(result)
  })
}

// Tìm tài khoản theo email
TaiKhoan.findByEmail = (email, callback) => {
  const sqlString = "SELECT * FROM tai_khoan WHERE email = ?"
  db.query(sqlString, email, (err, result) => {
    if (err) {
      console.error("Error finding account by email:", err)
      return callback({ error: err })
    }
    callback(result)
  })
}

// Thêm tài khoản mới
TaiKhoan.insert = (taiKhoan, callback) => {
  const sqlString = "INSERT INTO tai_khoan SET ?"
  db.query(sqlString, taiKhoan, (err, res) => {
    if (err) {
      console.error("Error inserting account:", err)
      return callback({ error: err })
    }
    callback({ id: res.insertId, ...taiKhoan })
  })
}

// Cập nhật tài khoản
TaiKhoan.update = (taiKhoan, id, callback) => {
  // Ensure id is a number
  const accountId = Number.parseInt(id, 10)
  if (isNaN(accountId)) {
    return callback({ error: "Invalid account ID" })
  }

  const sqlString = "UPDATE tai_khoan SET ? WHERE ma_tai_khoan = ?"
  db.query(sqlString, [taiKhoan, accountId], (err, res) => {
    if (err) {
      console.error("Error updating account:", err)
      return callback({ error: err })
    }

    // Check if any row was affected
    if (res.affectedRows === 0) {
      return callback({ error: "Account not found" })
    }

    callback({ message: "Cập nhật tài khoản với ID = " + id + " thành công" })
  })
}

// Xóa tài khoản
TaiKhoan.delete = (id, callback) => {
  const sqlString = "DELETE FROM tai_khoan WHERE ma_tai_khoan = ?"
  db.query(sqlString, id, (err, res) => {
    if (err) {
      console.error("Error deleting account:", err)
      return callback({ error: err })
    }

    // Check if any row was affected
    if (res.affectedRows === 0) {
      return callback({ error: "Account not found" })
    }

    callback({ message: "Xóa tài khoản với ID = " + id + " thành công" })
  })
}

module.exports = TaiKhoan