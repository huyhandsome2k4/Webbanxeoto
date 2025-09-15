const db = require("../common/db")

const XeOTo = (xeOTo) => {
  this.id = xeOTo.id
  this.ma_xe = xeOTo.ma_xe
  this.hang_xe = xeOTo.hang_xe
  this.dong_xe = xeOTo.dong_xe
  this.nam_san_xuat = xeOTo.nam_san_xuat
  this.gia = xeOTo.gia
  this.so_km_da_di = xeOTo.so_km_da_di
  this.loai_nhien_lieu = xeOTo.loai_nhien_lieu
  this.hop_so = xeOTo.hop_so
  this.mau_sac = xeOTo.mau_sac
  this.tinh_trang = xeOTo.tinh_trang
  this.mo_ta = xeOTo.mo_ta
  this.image_url = xeOTo.image_url
}

XeOTo.getById = (id, callback) => {
  const sqlString = "SELECT * FROM xe_o_to WHERE ma_xe = ?"
  db.query(sqlString, id, (err, result) => {
    if (err) {
      return callback(err)
    }
    callback(result)
  })
}

XeOTo.getAll = (callback) => {
  const sqlString = "SELECT * FROM xe_o_to"
  db.query(sqlString, (err, result) => {
    if (err) {
      return callback(err)
    }
    callback(result)
  })
}

XeOTo.insert = (xeOTo, callBack) => {
  console.log("Attempting to insert into database:", xeOTo);
  const sqlString = "INSERT INTO xe_o_to SET ?";
  
  db.query(sqlString, xeOTo, (err, res) => {
    if (err) {
      console.error("Database insert error:", err);
      callBack(err);
      return;
    }
    console.log("Database insert result:", res);
    callBack({ id: res.insertId, ...xeOTo });
  });
};

XeOTo.update = (xeOTo, id, callBack) => {
  const sqlString = "UPDATE xe_o_to SET ? WHERE ma_xe = ?"
  db.query(sqlString, [xeOTo, id], (err, res) => {
    if (err) {
      callBack(err)
      return
    }
    callBack("Cập nhật xe với id = " + id + " thành công")
  })
}

XeOTo.delete = (id, callBack) => {
  db.query("DELETE FROM xe_o_to WHERE ma_xe = ?", id, (err, res) => {
    if (err) {
      callBack(err)
      return
    }
    callBack("Xóa xe với id = " + id + " thành công")
  })
}

XeOTo.getListingsByUserId = (id, callback) => {
  // Lấy tất cả xe của người dùng, bao gồm cả đang hiển thị và đã bán
  const sqlString = "SELECT * FROM xe_o_to WHERE ma_tai_khoan = ?"

  // Đảm bảo tham số truyền vào dưới dạng mảng
  db.query(sqlString, [id], (err, result) => {
    if (err) {
      return callback(err) // Trả về lỗi nếu có vấn đề với truy vấn
    }
    callback(null, result) // Gọi callback với kết quả nếu không có lỗi
  })
}

// Thêm hàm mới để lấy lịch sử bán xe của người dùng
XeOTo.getSoldHistoryByUserId = (id, callback) => {
  // Truy vấn từ bảng lịch sử bán xe
  const sqlString = "SELECT * FROM lich_su_ban_xe WHERE ma_tai_khoan = ?"

  db.query(sqlString, [id], (err, result) => {
    if (err) {
      console.log("Lỗi khi truy vấn lịch sử bán xe:", err)
      return callback(err)
    }
    callback(null, result)
  })
}

// model (xeoto.model.js)
XeOTo.getAllCarsWithOwner = (callback) => {
  const sqlString = `
    SELECT xe_o_to.*, tai_khoan.ho_ten 
    FROM xe_o_to 
    LEFT JOIN tai_khoan ON xe_o_to.ma_tai_khoan = tai_khoan.ma_tai_khoan
  `
  console.log("Chạy SQL:", sqlString)
  db.query(sqlString, (err, result) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log("Kết quả SQL:", result)
    callback(null, result)
  })
}

// model (xeoto.model.js)
XeOTo.getCarByCarId = (id, callback) => {
  const sqlString = `
    SELECT xe_o_to.*, tai_khoan.ho_ten 
    FROM xe_o_to 
    LEFT JOIN tai_khoan ON xe_o_to.ma_tai_khoan = tai_khoan.ma_tai_khoan
    WHERE ma_xe = ?` // Giả sử bạn có cột id_ma_xe làm khóa chính cho xe ô tô

  console.log("Chạy SQL:", sqlString, id)
  db.query(sqlString, [id], (err, result) => {
    if (err) {
      console.log("Lỗi SQL:", err)
      return callback(err)
    }
    console.log("Kết quả SQL:", result)
    callback(null, result)
  })
}

module.exports = XeOTo
