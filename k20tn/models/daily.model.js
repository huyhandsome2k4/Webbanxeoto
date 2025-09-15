const db = require("../common/db");

const DaiLy = (daiLy) => {
  this.id = daiLy.id;
  this.ten_dai_ly = daiLy.ten_dai_ly;
  this.email = daiLy.email;
  this.so_dien_thoai = daiLy.so_dien_thoai;
  this.dia_chi = daiLy.dia_chi;
};

DaiLy.getById = (id, callback) => {
  const sqlString = "SELECT * FROM dai_ly WHERE ma_dai_ly = ?";
  db.query(sqlString, id, (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(result);
  });
};

DaiLy.getAll = (callback) => {
  const sqlString = "SELECT * FROM dai_ly";
  db.query(sqlString, (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(result);
  });
};

DaiLy.insert = (daiLy, callBack) => {
  const sqlString = "INSERT INTO dai_ly SET ?";
  db.query(sqlString, daiLy, (err, res) => {
    if (err) {
      callBack(err);
      return;
    }
    callBack({ id: res.insertId, ...daiLy });
  });
};

DaiLy.update = (daiLy, id, callBack) => {
  const sqlString = "UPDATE dai_ly SET ? WHERE ma_dai_ly = ?";
  db.query(sqlString, [daiLy, id], (err, res) => {
    if (err) {
      callBack(err);
      return;
    }
    callBack("Cập nhật đại lý với ID = " + id + " thành công");
  });
};

DaiLy.delete = (id, callBack) => {
  db.query("DELETE FROM dai_ly WHERE ma_dai_ly = ?", id, (err, res) => {
    if (err) {
      callBack(err);
      return;
    }
    callBack("Xóa đại lý với ID = " + id + " thành công");
  });
};

module.exports = DaiLy;
