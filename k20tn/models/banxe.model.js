const db = require("../common/db");


const Nhanvien = (nhanvien) => {
  this.id = nhanvien.id;
  this.ho_ten = nhanvien.ho_ten;
  this.email = nhanvien.email;
  this.mat_khau = nhanvien.mat_khau;
  this.so_dien_thoai = nhanvien.so_dien_thoai;
  this.dia_chi = nhanvien.dia_chi;
};

Nhanvien.getById = (id, callback) => {
  const sqlString = "SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ? ";
  db.query(sqlString, id, (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(result);
  });
};

Nhanvien.getAll = (callback) => {
  const sqlString = "SELECT * FROM nguoi_dung ";
  db.query(sqlString, (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(result);
  });
};

Nhanvien.insert = (nhanvien, callBack) => {
  const sqlString = "INSERT INTO nguoi_dung SET ?";
  db.query(sqlString, nhanvien, (err, res) => {
    if (err) {
      callBack(err);
      return;
    }
    callBack({ id: res.insertId, ...nhanvien });
  });
};

Nhanvien.update = (nhanvien, id, callBack) => {
  const sqlString = "UPDATE nguoi_dung SET ? WHERE ma_nguoi_dung = ?";
  db.query(sqlString, [nhanvien, id], (err, res) => {
    if (err) {
      callBack(err);
      return;
    }
    callBack("cập nhân viên đĩa id = " + id + " thành công");
  });
};
Nhanvien.delete = (id, callBack) => {
  db.query(`DELETE FROM nguoi_dung WHERE ma_nguoi_dung = ?`, id, (err, res) => {
    if (err) {
      callBack(err);
      return;
    }
    callBack("xóa nhân viên id = " + id + " thành công");
  });
};

module.exports = Nhanvien;