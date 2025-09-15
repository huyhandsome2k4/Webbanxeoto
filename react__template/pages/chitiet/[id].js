"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/router"
import AppConfig from "../../layout/AppConfig"
import { Button } from "primereact/button"

const CarDetailPage = () => {
  const router = useRouter()
  const { id } = router.query

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState(null)
  const [activeImage, setActiveImage] = useState(0)
  const [images, setImages] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
  
    const fetchCarDetails = async () => {
      setLoading(true)
      try {
        console.log(`Fetching car with ID: ${id}`)
        const response = await fetch(`http://localhost:5000/xeoto/all-cars/test/${id}`)
  
        if (!response.ok) {
          throw new Error("Không tìm thấy dữ liệu")
        }
  
        const data = await response.json()
        console.log("Car data received:", data)
  
        // Set car data regardless of whether it's an array or single object
        const carData = Array.isArray(data) && data.length > 0 ? data[0] : data
        setCar(carData)
        console.log("Owner name:", carData.ho_ten)
  
        // Set images AFTER we have the car data
        setImages([
          `/layout/images/${carData.image_url || 'Toyota Corolla Cross Hybrid.jpg'}`
        ])
  
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu sản phẩm:", error)
        setError(error.message)
      } finally {
        setLoading(false)
      }
  
      const token = localStorage.getItem("token")
      const storedUserName = localStorage.getItem("ten_tai_khoan")
      const storedUserId = localStorage.getItem("ma_tai_khoan")
  
      if (token) {
        setUserName(storedUserName)
      }
    }
  
    fetchCarDetails()
  }, [id])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("ten_tai_khoan")
    setUserName(null)
    router.push("/chitiet")
  }

  const changeImage = (index) => {
    setActiveImage(index)
  }

  if (loading) return <div className="loading-container">Đang tải...</div>
  if (error) return <div className="error-container">Lỗi: {error}</div>
  if (!car) return <div className="not-found-container">Không tìm thấy thông tin xe</div>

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
                  <a href="#" onClick={handleLogout}>
                    Đăng xuất
                  </a>
                </div>
              </div>
            ) : (
              <button className="login-button" onClick={() => router.push("/login")}>
                <i className="pi pi-user"></i> Tài khoản
                <i className="pi pi-angle-down"></i>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="car-detail-container">
        <div className="breadcrumb">
          <a href="/">Mua bán ô tô</a> &gt; <a href="#">{car.hang_xe}</a> &gt; <span>{car.dong_xe}</span>
        </div>

        <div className="car-detail-content">
          <div className="car-detail-left">
            <div className="car-gallery">
              <div className="main-image-container">
                <img
                  src={images[activeImage] || "/placeholder.svg"}
                  alt={`${car.hang_xe} ${car.dong_xe}`}
                  className="main-image"
                />
                <div className="image-counter">
                  {activeImage + 1}/{images.length}
                </div>
              </div>
              <div className="thumbnails">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className={`thumbnail ${activeImage === index ? "active" : ""}`}
                    onClick={() => changeImage(index)}
                  >
                    <img src={image || "/placeholder.svg"} alt={`Thumbnail ${index + 1}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="car-detail-right">
            <h1 className="car-title">
              {car.hang_xe} {car.dong_xe} {car.nam_san_xuat}
            </h1>
            <div className="car-price">
              {car.gia ? <span>{new Intl.NumberFormat("vi-VN").format(car.gia)} VND</span> : <span>Liên hệ</span>}
            </div>

            <div className="car-quick-info">
              <div className="info-item">
                <i className="pi pi-calendar"></i>
                <span>Năm sản xuất</span>
                <strong>{car.nam_san_xuat || "N/A"}</strong>
              </div>
              <div className="info-item">
                <i className="pi pi-cog"></i>
                <span>Hộp số</span>
                <strong>{car.hop_so || "N/A"}</strong>
              </div>
              <div className="info-item">
                <i className="pi pi-tachometer"></i>
                <span>Số km đã đi</span>
                <strong>{car.so_km_da_di ? `${car.so_km_da_di} km` : "N/A"}</strong>
              </div>
              <div className="info-item">
                <i className="pi pi-users"></i>
                <span>Số chỗ ngồi</span>
                <strong>{car.so_cho_ngoi || "5"}</strong>
              </div>
              <div className="info-item">
                <i className="pi pi-map-marker"></i>
                <span>Địa điểm</span>
                <strong>{"Toàn quốc"}</strong>
              </div>
              <div className="info-item">
                <i className="pi pi-tag"></i>
                <span>Đăng bởi</span>
                <strong>{car.ho_ten ? car.ho_ten : "Đại lý"}</strong>
              </div>
            </div>

            <div className="contact-buttons">
              <Button className="contact-button phone-button">
                <i className="pi pi-phone"></i>
                Gọi điện người bán
              </Button>
              <Button
                className="contact-button message-button"
                onClick={() => {
                  // Kiểm tra đăng nhập
                  const token = localStorage.getItem("token")
                  const userId = localStorage.getItem("ma_tai_khoan")

                  if (!token || !userId) {
                    // Nếu chưa đăng nhập, chuyển hướng đến trang đăng nhập
                    router.push("/login")
                    return
                  }

                  // Nếu đã đăng nhập, chuyển hướng đến trang tin nhắn với người bán
                  if (car.ma_tai_khoan) {
                    router.push(`/tin-nhan/${car.ma_tai_khoan}`)
                  } else {
                    alert("Không tìm thấy thông tin người bán")
                  }
                }}
              >
                <i className="pi pi-comment"></i>
                Nhắn tin người bán
              </Button>
            </div>
          </div>
        </div>

        <div className="car-specs-section">
          <h2 className="section-title">Thông số kỹ thuật động cơ</h2>
          <div className="specs-table">
            <div className="specs-row">
              <div className="specs-col">
                <div className="specs-label">Hãng xe</div>
                <div className="specs-value">{car.hang_xe || "N/A"}</div>
              </div>
              <div className="specs-col">
                <div className="specs-label">Dòng xe</div>
                <div className="specs-value">{car.dong_xe || "N/A"}</div>
              </div>
            </div>
            <div className="specs-row">
              <div className="specs-col">
                <div className="specs-label">Năm sản xuất</div>
                <div className="specs-value">{car.nam_san_xuat || "N/A"}</div>
              </div>
              <div className="specs-col">
                <div className="specs-label">Màu sắc</div>
                <div className="specs-value">{car.mau_sac || "N/A"}</div>
              </div>
            </div>
            <div className="specs-row">
              <div className="specs-col">
                <div className="specs-label">Số chỗ ngồi</div>
                <div className="specs-value">{car.so_cho_ngoi || "5"}</div>
              </div>
              
              <div className="specs-col">
                <div className="specs-label">Nhiên liệu</div>
                <div className="specs-value">{car.loai_nhien_lieu || "N/A"}</div>
              </div>
            </div>
            <div className="specs-row">
              <div className="specs-col">
                <div className="specs-label">Hộp số</div>
                <div className="specs-value">{car.hop_so || "N/A"}</div>
              </div>
              <div className="specs-col">
                <div className="specs-label">Tình trạng</div>
                <div className="specs-value">{car.tinh_trang || "N/A"}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="car-description-section">
          <h2 className="section-title">Mô tả</h2>
          <div className="description-content">
            {car.mo_ta ? (
              <p>{car.mo_ta}</p>
            ) : (
              <div className="no-description">
                <p>Xe chính chủ cần bán</p>
                <p>Liên hệ người bán để biết thêm chi tiết</p>
                <p>Hỗ trợ trả góp lãi suất thấp, thủ tục nhanh chóng</p>
                <p>Bao dưỡng định kỳ, bảo hành</p>
              </div>
            )}
          </div>
        </div>

        <div className="back-button-container">
          <Button className="back-button" onClick={() => router.back()}>
            <i className="pi pi-arrow-left"></i> Quay lại
          </Button>
        </div>
        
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

CarDetailPage.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default CarDetailPage
