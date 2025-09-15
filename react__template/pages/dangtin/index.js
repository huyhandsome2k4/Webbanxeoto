"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/router"
import { Button } from "primereact/button"
import AppConfig from "../../layout/AppConfig"

const CreateCarPage = () => {
  const [formData, setFormData] = useState({
    hang_xe: "",
    dong_xe: "",
    nam_san_xuat: "",
    gia: "",
    so_km_da_di: "",
    loai_nhien_lieu: "Xang", // Set default values
    hop_so: "So_san",
    mau_sac: "",
    so_cho_ngoi:"",
    tinh_trang: "Moi",
    mo_ta: "",
    image_url: "",
    ma_tai_khoan: "",
  })

  const router = useRouter()
  const [userName, setUserName] = useState(null)
  const [previewImage, setPreviewImage] = useState(null)
  const [mounted, setMounted] = useState(false)

  // Only run once the component has mounted on the client
  useEffect(() => {
    setMounted(true)
    
    // Now it's safe to access localStorage
    const token = localStorage.getItem("token")
    const storedUserName = localStorage.getItem("ten_tai_khoan")
    const maTaiKhoan = localStorage.getItem("ma_tai_khoan")
    
    if (!token) {
      router.push("/login")
    } else if (storedUserName) {
      setUserName(storedUserName)
    }
    
    // Update the ma_tai_khoan in formData
    if (maTaiKhoan) {
      setFormData(prev => ({
        ...prev,
        ma_tai_khoan: maTaiKhoan
      }))
    }
  }, [router])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }))
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("ten_tai_khoan")
    setUserName(null)
    router.push("/dangtin")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch("http://localhost:5000/hangcho/create-listing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert("Đăng bán xe thành công!")
        router.push("/trangchu")
      } else {
        const errorData = await response.json()
        console.error("Error data:", errorData)
        alert("Có lỗi xảy ra, vui lòng thử lại!")
      }
    } catch (error) {
      console.error("Error:", error)
      alert("Không thể kết nối với server!")
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewImage(reader.result)
        setFormData((prevData) => ({
          ...prevData,
          image_url: file.name,
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  // Return a loading state or simplified UI for server-side rendering
  if (!mounted) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="home-page">
      <header className="winauto-header">
        <div className="header-container">
          <div className="logo-container">
            <img src="/layout/images/logooto.jpg" alt="WINAUTO" className="logo-image" />
            <span className="logo-text">WINAUTO</span>
          </div>

          <div className="nav-links">
            <a href="/trangchu" className="nav-link">
              <i className="pi pi-car"></i> Mua Bán Ôtô Cũ
            </a>
            <a href="/giaxe" className="nav-link">
              <i className="pi pi-shopping-cart"></i> Giá xe
            </a>
            <a href="/dangtin" className="nav-link">
              <i className="pi pi-plus-circle"></i> Đăng Tin Bán Xe
            </a>
          </div>

          <div className="account-section">
            {userName ? (
              <div className="user-logged-in">
                <i className="pi pi-user"></i>
                <span>{userName}</span>
                <i className="pi pi-angle-down"></i>
                <div className="dropdown-menu">
                  <a href="/quanlytin">Quản lý tin</a>
                  <a href="/trangchu" onClick={handleLogout}>
                    Đăng xuất
                  </a>
                </div>
              </div>
            ) : (
              <button className="login-button" onClick={() => router.push("/login")}>
                <i className="pi pi-user"></i>
                Tài khoản
                <i className="pi pi-angle-down"></i>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Form đăng tin bán xe */}
      <div className="create-car-container">
        <h2 className="form-title">Đăng Tin Bán Xe</h2>
        <form className="create-car-form" onSubmit={handleSubmit}>
          {/* Hãng xe */}
          <div className="form-group">
            <label className="form-label">Hãng Xe</label>
            <input
              type="text"
              name="hang_xe"
              value={formData.hang_xe}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {/* Dòng xe */}
          <div className="form-group">
            <label className="form-label">Dòng Xe</label>
            <input
              type="text"
              name="dong_xe"
              value={formData.dong_xe}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {/* Năm sản xuất */}
          <div className="form-group">
            <label className="form-label">Năm Sản Xuất</label>
            <input
              type="number"
              name="nam_san_xuat"
              value={formData.nam_san_xuat}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

         {/* Giá */}
         <div className="form-group">
            <label className="form-label">Giá</label>
            <input
              type="text"
              name="gia"
              value={formData.gia}
              onChange={(e) => {
                // Only allow numbers
                const value = e.target.value.replace(/[^0-9]/g, "")
                setFormData((prev) => ({
                  ...prev,
                  gia: value,
                }))
              }}
              className="form-input"
              required
              placeholder="Nhập giá (VNĐ)"
            />
          </div>


          {/* Số km đã đi */}
          <div className="form-group">
            <label className="form-label">Số KM Đã Đi</label>
            <input
              type="number"
              name="so_km_da_di"
              value={formData.so_km_da_di}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {/* Loại nhiên liệu */}
          <div className="form-group">
            <label className="form-label">Loại Nhiên Liệu</label>
            <select
              name="loai_nhien_lieu"
              value={formData.loai_nhien_lieu}
              onChange={handleChange}
              className="form-input"
              required
            >
              <option value="Xang">Xăng</option>
              <option value="Dau">Dầu</option>
              <option value="Dien">Điện</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          {/* Loại hộp số */}
          <div className="form-group">
            <label className="form-label">Loại Hộp Số</label>
            <select name="hop_so" value={formData.hop_so} onChange={handleChange} className="form-input" required>
              <option value="So_san">Số sàn</option>
              <option value="So_tu_dong">Số tự động</option>
            </select>
          </div>
        
          {/* Màu sắc */}
          <div className="form-group">
            <label className="form-label">Màu Sắc</label>
            <input
              type="text"
              name="mau_sac"
              value={formData.mau_sac}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {/* Tình trạng */}
          <div className="form-group">
            <label className="form-label">Tình Trạng</label>
            <select
              name="tinh_trang"
              value={formData.tinh_trang}
              onChange={handleChange}
              className="form-input"
              required
            >
              <option value="Moi">Mới</option>
              <option value="Da_su_dung">Đã sử dụng</option>
            </select>
          </div>

          {/* Mô tả */}
          <div className="form-group">
            <label className="form-label">Mô Tả</label>
            <textarea name="mo_ta" value={formData.mo_ta} onChange={handleChange} className="form-textarea" required />
          </div>

          {/* URL hình ảnh */}
          <div className="form-group">
            <label htmlFor="image_url" className="form-label">
              Car Image
            </label>
            <input type="file" id="image_url" onChange={handleImageChange} className="form-input" accept="image/*" />
          </div>

          {/* Hiển thị ảnh preview nếu có */}
          {previewImage && (
            <div className="image-preview">
              <img
                src={previewImage}
                alt="Car Preview"
                style={{ width: "150px", height: "auto" }}
              />
            </div>
          )}

          <div className="form-group">
            <Button label="Đăng Tin" type="submit" className="submit-button" />
          </div>
        </form>
      </div>
      {/* Footer Section */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-item">
            <h4>WIN AUTO</h4>
            <p>
              WIN AUTO - Chuyên trang mua bán xe Ô tô hàng đầu Việt Nam. Cam kết mang đến cho khách hàng trải nghiệm
              hoàn toàn minh bạch, nhanh chóng và đăng tin cậy.
            </p>
          </div>
          <div className="footer-item">
            <h4>Về chúng tôi</h4>
            <ul>
              <li>
                <a href="#">Giới thiệu</a>
              </li>
              <li>
                <a href="#">Liên hệ với chúng tôi</a>
              </li>
              <li>
                <a href="#">Điều khoản sử dụng</a>
              </li>
              <li>
                <a href="#">Chính sách bảo mật</a>
              </li>
            </ul>
          </div>
          <div className="footer-item">
            <h4>Dịch vụ</h4>
            <ul>
              <li>
                <a href="#">Mua bán xe Ô tô mới</a>
              </li>
              <li>
                <a href="#">Mua bán xe Ô tô cũ</a>
              </li>
              <li>
                <a href="#">Thu mua xe Ô tô cũ</a>
              </li>
              <li>
                <a href="#">Bảng giá xe Ô tô</a>
              </li>
            </ul>
          </div>
          <div className="footer-item">
            <h4>Văn phòng</h4>
            <p>
              <strong>51 Nguyễn Cử Trinh, Q.1, TP.HCM</strong>
              <br /> Hàng ngày: 10:00 am – 6:00 pm
            </p>
            <p>
              <strong>Hotline: 0981 811 811</strong>
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 WIN AUTO. All rights reserved.</p>
        </div>
      </footer>
    </div>
    
  )
}

CreateCarPage.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default CreateCarPage