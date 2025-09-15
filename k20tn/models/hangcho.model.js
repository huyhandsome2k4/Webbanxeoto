const db = require("../common/db");

const HangCho = (hangCho) => {
  this.ma_xe = hangCho.ma_xe;
  this.hang_xe = hangCho.hang_xe;
  this.dong_xe = hangCho.dong_xe;
  this.nam_san_xuat = hangCho.nam_san_xuat;
  this.gia = hangCho.gia;
  this.so_km_da_di = hangCho.so_km_da_di;
  this.loai_nhien_lieu = hangCho.loai_nhien_lieu;
  this.hop_so = hangCho.hop_so;
  this.mau_sac = hangCho.mau_sac;
  this.tinh_trang = hangCho.tinh_trang;
  this.mo_ta = hangCho.mo_ta;
  this.image_url = hangCho.image_url;
  this.ma_nguoi_dung = hangCho.ma_nguoi_dung;
};

HangCho.createCar = (carData, callback) => {
  const { hang_xe, dong_xe, nam_san_xuat, gia, so_km_da_di, loai_nhien_lieu, hop_so, mau_sac, tinh_trang, mo_ta, image_url, ma_nguoi_dung } = carData;
  const query = `INSERT INTO hang_cho (hang_xe, dong_xe, nam_san_xuat, gia, so_km_da_di, loai_nhien_lieu, hop_so, mau_sac, tinh_trang, mo_ta, image_url, ma_nguoi_dung)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(query, [hang_xe, dong_xe, nam_san_xuat, gia, so_km_da_di, loai_nhien_lieu, hop_so, mau_sac, tinh_trang, mo_ta, image_url, ma_nguoi_dung], callback);
};

HangCho.getAll = (callback) => {
  const sqlString = "SELECT * FROM hang_cho";
  db.query(sqlString, (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(result);
  });
};

HangCho.getById = (id, callback) => {
  const sqlString = "SELECT * FROM hang_cho WHERE ma_xe = ?";
  db.query(sqlString, id, (err, result) => {
    if (err) {
      return callback(err);
    }
    callback(result);
  });
};

module.exports = HangCho;
