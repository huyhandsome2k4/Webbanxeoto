const Nhanvien = require("../models/banxe.model");

module.exports = {
  getAll: (req, res) => {
    Nhanvien.getAll((result) => {
      res.send(result);
    });
  },

  getById: (req, res) => {
    const id = req.params.id;
    Nhanvien.getById(id, (result) => {
      res.send(result);
    });
  },

  insert: (req, res) => {
    const nhanvien = req.body;
    Nhanvien.insert(nhanvien, (result) => {
      res.send(result);
    });
  },

  update: (req, res) => {
    const nhanvien = req.body;
    const id = req.params.id;
    Nhanvien.update(nhanvien,id, (result) => {
      res.send(result);
    });
  },

  
  delete: (req, res) => {
    const id = req.params.id;
    console.log(`Attempting to delete record with ID: ${id}`);  // Log ID để kiểm tra
    Nhanvien.delete(id, (err, result) => {
        if (err) {
            console.error("Error during deletion:", err);  // In lỗi chi tiết
            return res.status(500).send({ message: 'Error deleting record', error: err });
        }
        if (!result) {
            return res.status(404).send({ message: 'Record not found' });
        }
        res.send(result);  // Trả kết quả thành công về client
    });
  }


};
