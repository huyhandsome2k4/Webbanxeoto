const TaiKhoan = require("../models/tk.model")
const bcrypt = require("bcrypt")

module.exports = {
    // Lấy tất cả tài khoản
    getAll: (req, res) => {
      TaiKhoan.getAll((result) => {
        // Không trả về mật khẩu trong response
        const sanitizedResult = result.map((account) => {
          const { mat_khau, ...accountWithoutPassword } = account
          return accountWithoutPassword
        })
        res.send(sanitizedResult)
      })
    },
  
    // Lấy tài khoản theo ID
    getById: (req, res) => {
      const id = req.params.id
      TaiKhoan.getById(id, (result) => {
        if (result.length === 0) {
          return res.status(404).send({ message: "Không tìm thấy tài khoản" })
        }
        // Không trả về mật khẩu trong response
        const { mat_khau, ...accountWithoutPassword } = result[0]
        res.send(accountWithoutPassword)
      })
    },
  
    // Thêm tài khoản mới
insert: async (req, res) => {
    try {
      const taiKhoan = req.body
  
      // Validate required fields
      if (!taiKhoan.email || !taiKhoan.email.trim()) {
        return res.status(400).send({ message: "Email là bắt buộc" })
      }
  
      if (!taiKhoan.mat_khau) {
        return res.status(400).send({ message: "Mật khẩu là bắt buộc" })
      }
  
      if (!taiKhoan.ten_tai_khoan || !taiKhoan.ten_tai_khoan.trim()) {
        return res.status(400).send({ message: "Tên tài khoản là bắt buộc" })
      }
  
      // Xử lý định dạng ngày sinh nếu có
      if (taiKhoan.ngay_sinh) {
        try {
          const date = new Date(taiKhoan.ngay_sinh);
          // Kiểm tra xem ngày có hợp lệ không
          if (!isNaN(date.getTime())) {
            // Chuyển đổi sang định dạng YYYY-MM-DD
            taiKhoan.ngay_sinh = date.toISOString().slice(0, 10);
          } else {
            return res.status(400).send({ message: "Định dạng ngày sinh không hợp lệ" });
          }
        } catch (dateError) {
          return res.status(400).send({ 
            message: "Lỗi khi xử lý ngày sinh", 
            error: dateError.message 
          });
        }
      }
  
      // Kiểm tra email đã tồn tại chưa
      TaiKhoan.findByEmail(taiKhoan.email, async (existingAccount) => {
        if (existingAccount.error) {
          return res.status(500).send({
            message: "Lỗi khi kiểm tra email",
            error: existingAccount.error.message || existingAccount.error,
          })
        }
  
        if (existingAccount.length > 0) {
          return res.status(400).send({ message: "Email đã được sử dụng" })
        }
  
        // Mã hóa mật khẩu
        const salt = await bcrypt.genSalt(10)
        taiKhoan.mat_khau = await bcrypt.hash(taiKhoan.mat_khau, salt)
  
        // Mặc định quyền truy cập là 'user' nếu không được cung cấp
        if (!taiKhoan.quyen_truy_cap) {
          taiKhoan.quyen_truy_cap = "user"
        }
  
        TaiKhoan.insert(taiKhoan, (result) => {
          if (result.error) {
            console.error("Error in insert controller:", result.error)
            return res.status(500).send({
              message: "Lỗi khi thêm tài khoản",
              error: result.error.message || result.error,
            })
          }
  
          // Không trả về mật khẩu trong response
          const { mat_khau, ...accountWithoutPassword } = result
          res.status(201).send(accountWithoutPassword)
        })
      })
    } catch (error) {
      console.error("Exception in insert controller:", error)
      res.status(500).send({
        message: "Lỗi server khi thêm tài khoản",
        error: error.message,
      })
    }
  },
  
    // Cập nhật tài khoản theo ID
update: async (req, res) => {
    try {
      const taiKhoan = req.body
      const id = req.params.id
  
      if (!id) {
        return res.status(400).send({ message: "ID tài khoản không được cung cấp" })
      }
  
      // Validate required fields
      if (taiKhoan.email && !taiKhoan.email.trim()) {
        return res.status(400).send({ message: "Email không được để trống" })
      }
  
      if (taiKhoan.ten_tai_khoan && !taiKhoan.ten_tai_khoan.trim()) {
        return res.status(400).send({ message: "Tên tài khoản không được để trống" })
      }
  
      // Xử lý định dạng ngày sinh nếu có
      if (taiKhoan.ngay_sinh) {
        try {
          const date = new Date(taiKhoan.ngay_sinh);
          // Kiểm tra xem ngày có hợp lệ không
          if (!isNaN(date.getTime())) {
            // Chuyển đổi sang định dạng YYYY-MM-DD
            taiKhoan.ngay_sinh = date.toISOString().slice(0, 10);
          } else {
            return res.status(400).send({ message: "Định dạng ngày sinh không hợp lệ" });
          }
        } catch (dateError) {
          return res.status(400).send({ 
            message: "Lỗi khi xử lý ngày sinh", 
            error: dateError.message 
          });
        }
      }
  
      // Nếu cập nhật mật khẩu, mã hóa mật khẩu mới
      if (taiKhoan.mat_khau) {
        const salt = await bcrypt.genSalt(10)
        taiKhoan.mat_khau = await bcrypt.hash(taiKhoan.mat_khau, salt)
      }
  
      TaiKhoan.update(taiKhoan, id, (result) => {
        if (result.error) {
          console.error("Error in update controller:", result.error)
  
          if (result.error === "Account not found") {
            return res.status(404).send({ message: "Không tìm thấy tài khoản với ID = " + id })
          }
  
          if (result.error === "Invalid account ID") {
            return res.status(400).send({ message: "ID tài khoản không hợp lệ" })
          }
  
          return res.status(500).send({
            message: "Lỗi khi cập nhật tài khoản",
            error: result.error.message || result.error,
          })
        }
  
        res.send({ message: "Cập nhật tài khoản thành công", id: id })
      })
    } catch (error) {
      console.error("Exception in update controller:", error)
      res.status(500).send({
        message: "Lỗi server khi cập nhật tài khoản",
        error: error.message,
      })
    }
  },
  
    // Xóa tài khoản theo ID
    delete: (req, res) => {
      const id = req.params.id
  
      if (!id) {
        return res.status(400).send({ message: "ID tài khoản không được cung cấp" })
      }
  
      TaiKhoan.delete(id, (result) => {
        if (result.error) {
          console.error("Error in delete controller:", result.error)
  
          if (result.error === "Account not found") {
            return res.status(404).send({ message: "Không tìm thấy tài khoản với ID = " + id })
          }
  
          return res.status(500).send({
            message: "Lỗi khi xóa tài khoản",
            error: result.error.message || result.error,
          })
        }
  
        res.send({ message: "Xóa tài khoản thành công", id: id })
      })
    },
  
    // Đăng nhập
    login: (req, res) => {
      const { email, mat_khau } = req.body
  
      if (!email || !mat_khau) {
        return res.status(400).send({ message: "Email và mật khẩu là bắt buộc" })
      }
  
      TaiKhoan.findByEmail(email, async (result) => {
        if (result.length === 0) {
          return res.status(401).send({ message: "Email hoặc mật khẩu không đúng" })
        }
  
        const account = result[0]
        const validPassword = await bcrypt.compare(mat_khau, account.mat_khau)
  
        if (!validPassword) {
          return res.status(401).send({ message: "Email hoặc mật khẩu không đúng" })
        }
  
        // Không trả về mật khẩu trong response
        const { mat_khau: password, ...accountWithoutPassword } = account
        res.send({
          message: "Đăng nhập thành công",
          user: accountWithoutPassword,
        })
      })
    },
  }
  