const DaiLy = require("../models/daily.model");

module.exports = {
  // Lấy tất cả đại lý
  getAll: (req, res) => {
    DaiLy.getAll((result) => {
      res.send(result);
    });
  },

  // Lấy đại lý theo ID
  getById: (req, res) => {
    const id = req.params.id;
    DaiLy.getById(id, (result) => {
      res.send(result);
    });
  },

  // Thêm đại lý mới
  insert: (req, res) => {
    const daiLy = req.body;
    DaiLy.insert(daiLy, (result) => {
      res.send(result);
    });
  },

  // Cập nhật đại lý theo ID
  update: (req, res) => {
    const daiLy = req.body;
    const id = req.params.id;
    DaiLy.update(daiLy, id, (result) => {
      res.send(result);
    });
  },

  // Xóa đại lý theo ID
  delete: (req, res) => {
    const id = req.params.id;
    DaiLy.delete(id, (result) => {
      res.send(result);
    });
  }
};
