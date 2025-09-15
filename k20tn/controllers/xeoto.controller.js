const XeOTo = require("../models/xeoto.model")
const TaiKhoan = require("../models/taikhoan.model") // Model cho bảng tai_khoan
const path = require("path")
const db = require("../common/db")

module.exports = {
  // Thêm xe ô tô mới
  // In your controller, verify that all required fields are present
insert: (req, res) => {
  const xeOTo = req.body;
  console.log("Raw request body:", req.body);
  
  // Check for required fields
  const requiredFields = ['hang_xe', 'dong_xe', 'nam_san_xuat', 'gia'];
  const missingFields = requiredFields.filter(field => !xeOTo[field]);
  
  if (missingFields.length > 0) {
    console.error("Missing required fields:", missingFields);
    return res.status(400).send({ error: `Missing required fields: ${missingFields.join(', ')}` });
  }
  
  if (req.file) {
    xeOTo.image_url = req.file.filename;
    console.log("Added image filename:", req.file.filename);
  }
  
  XeOTo.insert(xeOTo, (result) => {
    if (result instanceof Error) {
      console.error("Insert error:", result);
      return res.status(500).send({ error: result.message });
    }
    console.log("Insert success, returning:", result);
    res.send(result);
  });
},

  // xeoto.controller.js (update)
  update: (req, res) => {
    const xeOTo = req.body
    const id = req.params.id
    if (req.file) {
      xeOTo.image_url = req.file.filename
    }

    // Log dữ liệu nhận được trước khi gọi truy vấn
    console.log("Dữ liệu update:", xeOTo)
    console.log("ID update:", id)

    XeOTo.update(xeOTo, id, (result) => {
      // Nếu result là lỗi (kiểu object) thì kiểm tra console xem chi tiết lỗi đã được in chưa
      if (typeof result === "object" && result instanceof Error) {
        console.error("Lỗi cập nhật xe:", result)
      }
      res.send(result)
    })
  },

  // Lấy tất cả xe ô tô
  getAll: (req, res) => {
    XeOTo.getAll((result) => {
      res.send(result)
    })
  },

  // Lấy xe ô tô theo ID
  getById: (req, res) => {
    const id = req.params.id
    XeOTo.getById(id, (result) => {
      res.send(result)
    })
  },

  // Xóa xe ô tô theo ID
  delete: (req, res) => {
    const id = req.params.id
    XeOTo.delete(id, (result) => {
      res.send(result)
    })
  },

  getListingsByUserId: (req, res) => {
    const id = req.params.userId // Lấy userId từ tham số trong URL (vì bạn sử dụng `:userId` trong route)
    XeOTo.getListingsByUserId(id, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Database query error" })
      }

      if (result.length === 0) {
        return res.status(404).json({ message: "No listings found for this user" })
      }

      res.json(result) // Trả về kết quả cho frontend
    })
  },

  // Lấy tất cả xe ô tô và tên người sở hữu
  getAllCarsWithOwner: (req, res) => {
    console.log("Gọi API /xeoto/all-cars")
    XeOTo.getAllCarsWithOwner((err, result) => {
      if (err) {
        console.log("Lỗi database:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }
      console.log("Dữ liệu từ database:", result)
      if (!result || result.length === 0) {
        console.log("Không có xe nào")
        return res.status(404).json({ message: "Không có xe nào" })
      }
      res.json(result)
    })
  },

  // Controller (API handler) - Đã sửa
  getCarByCarId: (req, res) => {
    const id = req.params.id
    console.log("Gọi API /xeoto/all-cars/" + id)

    XeOTo.getCarByCarId(id, (err, result) => {
      if (err) {
        console.log("Lỗi database:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }
      console.log("Dữ liệu từ database:", result)
      if (!result || result.length === 0) {
        console.log("Không tìm thấy xe với ID:", id)
        return res.status(404).json({ message: "Không tìm thấy xe nào" })
      }

      // THÊM DÒNG NÀY để gửi kết quả về client
      res.json(result)
    })
  },

  markAsSold: (req, res) => {
    const { ma_xe, gia_ban_thuc_te, ngay_ban, ghi_chu } = req.body

    console.log("Received data:", req.body)

    if (!ma_xe) {
      return res.status(400).json({ message: "Thiếu thông tin xe" })
    }

    // Bước 1: Lấy thông tin xe từ bảng xe_o_to
    const getCarQuery = `SELECT * FROM xe_o_to WHERE ma_xe = ?`

    db.query(getCarQuery, [ma_xe], (err, carResult) => {
      if (err) {
        console.error("Lỗi khi lấy thông tin xe:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }

      if (carResult.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy xe" })
      }

      const carInfo = carResult[0]
      const currentDate = new Date().toISOString().split("T")[0]
      const soldPrice = gia_ban_thuc_te || carInfo.gia
      const soldDate = ngay_ban || currentDate
      const soldNote = ghi_chu || "Đã bán qua WINAUTO"

      // Bước 2: Cập nhật trạng thái xe thành "đã bán"
      // SỬA: Bỏ cả cột gia_ban và ghi_chu vì không tồn tại trong bảng xe_o_to
      const updateCarQuery = `
        UPDATE xe_o_to 
        SET trang_thai = 'da_ban', 
            ngay_ban = ?
        WHERE ma_xe = ?
      `

      const updateValues = [soldDate, ma_xe]

      db.query(updateCarQuery, updateValues, (updateErr, updateResult) => {
        if (updateErr) {
          console.error("Lỗi khi cập nhật trạng thái xe:", updateErr)
          return res.status(500).json({ message: "Lỗi hệ thống", error: updateErr })
        }

        // Bước 3: Thêm vào bảng lịch sử bán xe
        const historyData = {
          ma_xe: carInfo.ma_xe,
          hang_xe: carInfo.hang_xe,
          dong_xe: carInfo.dong_xe,
          nam_san_xuat: carInfo.nam_san_xuat,
          gia_niem_yet: carInfo.gia,
          ngay_ban: soldDate,
          gia_ban: soldPrice,
          so_km_da_di: carInfo.so_km_da_di,
          loai_nhien_lieu: carInfo.loai_nhien_lieu,
          hop_so: carInfo.hop_so,
          mau_sac: carInfo.mau_sac,
          tinh_trang: carInfo.tinh_trang,
          mo_ta: carInfo.mo_ta,
          image_url: carInfo.image_url,
          ma_tai_khoan: carInfo.ma_tai_khoan,
          so_cho_ngoi: carInfo.so_cho_ngoi,
          ngay_dang: carInfo.ngay_dang,
          ghi_chu: soldNote,
        }

        const insertHistoryQuery = "INSERT INTO lich_su_ban_xe SET ?"

        db.query(insertHistoryQuery, historyData, (historyErr, historyResult) => {
          if (historyErr) {
            console.error("Lỗi khi thêm vào lịch sử bán xe:", historyErr)
            // Vẫn trả về thành công vì xe đã được đánh dấu là đã bán
            console.log("Xe đã được đánh dấu là đã bán nhưng không thêm được vào lịch sử")
          } else {
            console.log("Đã thêm vào lịch sử bán xe thành công")
          }

          // Trả về kết quả thành công
          res.json({
            message: "Đã đánh dấu xe là đã bán thành công",
            ma_xe: ma_xe,
          })
        })
      })
    })
  },

  // Lấy xe theo khoảng thời gian
  getCarsByDateRange: (req, res) => {
    const { startDate, endDate } = req.query

    if (!startDate || !endDate) {
      return res.status(400).json({ message: "Thiếu thông tin ngày bắt đầu hoặc ngày kết thúc" })
    }

    const query = `
      SELECT xe_o_to.*, 
      DATE_FORMAT(xe_o_to.ngay_dang, '%d/%m/%Y %H:%i') as ngay_dang_formatted
      FROM xe_o_to 
      WHERE ngay_dang BETWEEN ? AND ?
      ORDER BY ngay_dang DESC
    `

    db.query(query, [startDate, endDate], (err, results) => {
      if (err) {
        console.error("Lỗi khi lấy xe theo khoảng thời gian:", err)
        return res.status(500).json({ message: "Lỗi hệ thống", error: err })
      }

      res.json(results)
    })
  },

  // Thêm hàm mới để lấy lịch sử bán xe
getSoldHistoryByUserId: (req, res) => {
  const userId = req.params.userId

  if (!userId) {
    return res.status(400).json({ message: "Thiếu thông tin người dùng" })
  }

  console.log(`Lấy lịch sử bán xe của người dùng ID: ${userId}`)

  XeOTo.getSoldHistoryByUserId(userId, (err, historyResult) => {
    if (err) {
      console.error("Lỗi khi lấy lịch sử bán xe:", err)
      return res.status(500).json({ message: "Lỗi hệ thống", error: err })
    }

    // Nếu không có lịch sử trong bảng lich_su_ban_xe, lấy từ bảng xe_o_to với trang_thai = 'da_ban'
    if (historyResult.length === 0) {
      const sqlString = "SELECT * FROM xe_o_to WHERE ma_tai_khoan = ? AND trang_thai = 'da_ban'"

      db.query(sqlString, [userId], (err, soldCarsResult) => {
        if (err) {
          console.error("Lỗi khi lấy xe đã bán:", err)
          return res.status(500).json({ message: "Lỗi hệ thống", error: err })
        }

        res.json(soldCarsResult)
      })
    } else {
      res.json(historyResult)
    }
  })
}
}
