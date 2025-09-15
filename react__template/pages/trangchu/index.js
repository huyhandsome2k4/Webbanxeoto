"use client"

import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { Paginator } from "primereact/paginator"
import { InputText } from "primereact/inputtext"

import React, { useState, useEffect } from "react"
import AppConfig from "../../layout/AppConfig"
import { useRouter } from "next/navigation" // Changed from next/router to next/navigation

const HomePage = () => {
  const [selectedBrand, setSelectedBrand] = useState(null)
  const [selectedPriceRange, setSelectedPriceRange] = useState(null)
  const [selectedYear, setSelectedYear] = useState(null)
  const [selectedKm, setSelectedKm] = useState(null)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [selectedBodyType, setSelectedBodyType] = useState(null)
  const [selectedFuel, setSelectedFuel] = useState(null)
  const [selectedTransmission, setSelectedTransmission] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSeats, setSelectedSeats] = useState(null)
  const [selectedSeller, setSelectedSeller] = useState(null)

  const [searchTerm, setSearchTerm] = useState("")
  const [userName, setUserName] = useState("")
  const [mounted, setMounted] = useState(false)
  const [isClient, setIsClient] = useState(false)

  const router = useRouter()
  const [cars, setCars] = useState([])
  const [filteredCars, setFilteredCars] = useState([])

  // Pagination states
  const [first, setFirst] = useState(0)
  const [rows, setRows] = useState(9)
  const [totalRecords, setTotalRecords] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)

  const handleCreateCarClick = () => {
    router.push("/dangtin")
  }

  // Fix hydration mismatch by ensuring client-side rendering only
  useEffect(() => {
    setMounted(true)
    setIsClient(true)
  }, [])

  // Separate useEffect for user data that depends on client-side rendering
  useEffect(() => {
    if (isClient && typeof window !== 'undefined') {
      const token = localStorage.getItem("token")
      const storedUserName = localStorage.getItem("ten_tai_khoan")
      if (storedUserName) {
        setUserName(storedUserName)
      }
    }
  }, [isClient])

  // Fetch data only on client-side
  useEffect(() => {
    if (isClient) {
      fetch("http://localhost:5000/xeoto/all-cars/test")
        .then((response) => response.json())
        .then((data) => {
          setCars(data)
          setFilteredCars(data)
          setTotalRecords(data.length)
        })
        .catch((error) => console.log(error))
    }
  }, [isClient])

  useEffect(() => {
    if (cars.length > 0) {
      filterCars()
    }
  }, [
    selectedBrand,
    selectedPriceRange,
    selectedYear,
    selectedKm,
    selectedLocation,
    selectedBodyType,
    selectedFuel,
    selectedTransmission,
    selectedColor,
    selectedSeats,
    selectedSeller,
    cars,
  ])

  const handleLogout = () => {
    if (mounted && typeof window !== 'undefined') {
      localStorage.removeItem("token")
      localStorage.removeItem("ten_tai_khoan")
      setUserName("")
      router.push("/trangchu")
    }
  }

  // Dữ liệu lọc
  const brands = [
    { label: "Toyota", value: "Toyota" },
    { label: "Honda", value: "Honda" },
    { label: "Mazda", value: "Mazda" },
    { label: "Ford", value: "Ford" },
    { label: "Hyundai", value: "Hyundai" },
    { label: "Kia", value: "Kia" },
  ]

  const priceRanges = [
    { label: "Dưới 500 triệu", value: "under500" },
    { label: "500 triệu - 1 tỷ", value: "500to1000" },
    { label: "Trên 1 tỷ", value: "over1000" },
  ]

  const years = [
    { label: "2023", value: "2023" },
    { label: "2022", value: "2022" },
    { label: "2021", value: "2021" },
    { label: "2020", value: "2020" },
    { label: "2019", value: "2019" },
    { label: "2018", value: "2018" },
  ]

  const kms = [
    { label: "Dưới 10.000 km", value: "under10000" },
    { label: "10.000 km - 50.000 km", value: "10000to50000" },
    { label: "Trên 50.000 km", value: "over50000" },
  ]

  const locations = [
    { label: "Hà Nội", value: "hanoi" },
    { label: "TP. Hồ Chí Minh", value: "hcm" },
    { label: "Đà Nẵng", value: "danang" },
  ]

  const bodyTypes = [
    { label: "Sedan", value: "sedan" },
    { label: "SUV", value: "suv" },
    { label: "Hatchback", value: "hatchback" },
  ]

  const fuels = [
    { label: "Xăng", value: "Xang" },
    { label: "Dầu", value: "Dau" },
    { label: "Điện", value: "Dien" },
    { label: "Hybrid", value: "Hybrid" },
  ]

  const transmissions = [
    { label: "Số sàn", value: "So_san" },
    { label: "Số tự động", value: "So_tu_dong" },
  ]

  const colors = [
    { label: "Đen", value: "den" },
    { label: "Trắng", value: "trang" },
    { label: "Đỏ", value: "do" },
    { label: "Xanh", value: "xanh" },
  ]

  const seats = [
    { label: "4 chỗ", value: "4" },
    { label: "5 chỗ", value: "5" },
    { label: "7 chỗ", value: "7" },
  ]

  const sellers = [
    { label: "Cá nhân", value: "ca_nhan" },
    { label: "Salon", value: "salon" },
  ]

  // Hàm lọc các xe dựa trên các giá trị đã chọn
  const filterCars = () => {
    if (!cars || cars.length === 0) return

    let filtered = [...cars]

    if (selectedBrand) {
      filtered = filtered.filter((car) => car.hang_xe && car.hang_xe.toLowerCase() === selectedBrand.toLowerCase())
    }

    if (selectedPriceRange) {
      if (selectedPriceRange === "under500") {
        filtered = filtered.filter((car) => car.gia < 500000000)
      } else if (selectedPriceRange === "500to1000") {
        filtered = filtered.filter((car) => car.gia >= 500000000 && car.gia <= 1000000000)
      } else if (selectedPriceRange === "over1000") {
        filtered = filtered.filter((car) => car.gia > 1000000000)
      }
    }

    if (selectedYear) {
      filtered = filtered.filter((car) => car.nam_san_xuat && car.nam_san_xuat.toString() === selectedYear.toString())
    }

    if (selectedKm) {
      if (selectedKm === "under10000") {
        filtered = filtered.filter((car) => car.so_km_da_di < 10000)
      } else if (selectedKm === "10000to50000") {
        filtered = filtered.filter((car) => car.so_km_da_di >= 10000 && car.so_km_da_di <= 50000)
      } else if (selectedKm === "over50000") {
        filtered = filtered.filter((car) => car.so_km_da_di > 50000)
      }
    }

    if (selectedFuel) {
      filtered = filtered.filter((car) => car.loai_nhien_lieu && car.loai_nhien_lieu === selectedFuel)
    }

    if (selectedTransmission) {
      filtered = filtered.filter((car) => car.hop_so && car.hop_so === selectedTransmission)
    }

    setFilteredCars(filtered)
    setTotalRecords(filtered.length)
    setFirst(0) // Reset về trang đầu tiên khi lọc
    setCurrentPage(1)
  }

  // Hàm xử lý khi nhấn nút lọc
  const handleApplyFilters = () => {
    filterCars()
  }

  // Hàm xử lý khi thay đổi trang
  const onPageChange = (event) => {
    setFirst(event.first)
    setRows(event.rows)
    setCurrentPage(event.page + 1)
  }

  // Hàm reset bộ lọc
  const resetFilters = () => {
    setSelectedBrand(null)
    setSelectedPriceRange(null)
    setSelectedYear(null)
    setSelectedKm(null)
    setSelectedLocation(null)
    setSelectedBodyType(null)
    setSelectedFuel(null)
    setSelectedTransmission(null)
    setSelectedColor(null)
    setSelectedSeats(null)
    setSelectedSeller(null)
    setFilteredCars(cars)
    setTotalRecords(cars.length)
    setFirst(0)
    setCurrentPage(1)
  }

  const handleDetailClick = (id) => {
    router.push(`/chitiet/${id}`)
  }

  // Lấy danh sách xe hiện tại dựa trên phân trang
  const getCurrentCars = () => {
    return filteredCars.slice(first, first + rows)
  }

  // Format giá tiền
  const formatCurrency = (value) => {
    if (!value) return "Liên hệ"
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value)
  }

  // Fix hydration issue by conditionally rendering components only on client-side
  const renderAccountSection = () => {
    if (!mounted) {
      return null // Return nothing during SSR to avoid hydration mismatch
    }

    if (userName) {
      return (
        <div className="user-logged-in">
          <i className="pi pi-user"></i>
          <span>{userName}</span>
          <i className="pi pi-angle-down"></i>
          <div className="dropdown-menu">
            <a href="/quanlytin">Quản lý tin</a>
            <a href="/tin-nhan">Tin nhắn</a>
            <a href="#" onClick={handleLogout}>
              Đăng xuất
            </a>
          </div>
        </div>
      )
    }

    return (
      <button className="login-button" onClick={() => router.push("/login")}>
        <i className="pi pi-user"></i>
        Tài khoản
        <i className="pi pi-angle-down"></i>
      </button>
    )
  }

  // Don't render anything until client-side hydration is complete
  if (!mounted) {
    return null // Prevent any server-side rendering
  }

  return (
    <div className="winautohome-page">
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
              <i className="pi pi-shopping-cart"></i> Giá xe ô tô
            </a>
            <a href="/dangtin" className="nav-link">
              <i className="pi pi-plus-circle"></i> Đăng Tin Bán Xe
            </a>
          </div>

          <div className="account-section">
            {renderAccountSection()}
          </div>
        </div>
      </header>

      {/* Quảng cáo và nội dung chính */}
      <div className="advertisement-section">
        <img src="/layout/images/qc_vinfast.jpg" alt="Advertisement" className="advertisement-image" />
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="filter-section">
          <h3 className="filter-title">Bộ lọc</h3>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-car"></i>
              </div>
              <h4 className="filter-name">HÃNG XE, DÒNG XE</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedBrand}
                options={brands}
                onChange={(e) => setSelectedBrand(e.value)}
                placeholder="Chọn hãng xe"
                className="w-full"
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-dollar"></i>
              </div>
              <h4 className="filter-name">GIÁ</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedPriceRange}
                options={priceRanges}
                onChange={(e) => setSelectedPriceRange(e.value)}
                placeholder="Chọn khoảng giá"
                className="w-full"
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-calendar"></i>
              </div>
              <h4 className="filter-name">NĂM SẢN XUẤT</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedYear}
                options={years}
                onChange={(e) => setSelectedYear(e.value)}
                placeholder="Chọn năm sản xuất"
                className="w-full"
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-chart-line"></i>
              </div>
              <h4 className="filter-name">SỐ KM</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedKm}
                options={kms}
                onChange={(e) => setSelectedKm(e.value)}
                placeholder="Chọn số km đã đi"
                className="w-full"
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-th-large"></i>
              </div>
              <h4 className="filter-name">KIỂU DÁNG</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedBodyType}
                onChange={(e) => setSelectedBodyType(e.value)}
                placeholder="Chọn kiểu dáng"
                className="w-full"
                options={bodyTypes}
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-cog"></i>
              </div>
              <h4 className="filter-name">NHIÊN LIỆU</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedFuel}
                onChange={(e) => setSelectedFuel(e.value)}
                placeholder="Chọn loại nhiên liệu"
                className="w-full"
                options={fuels}
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-sliders-h"></i>
              </div>
              <h4 className="filter-name">HỘP SỐ</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedTransmission}
                onChange={(e) => setSelectedTransmission(e.value)}
                placeholder="Chọn loại hộp số"
                className="w-full"
                options={transmissions}
              />
            </div>
          </div>

          <div className="filter-category">
            <div className="filter-header">
              <div className="filter-icon">
                <i className="pi pi-palette"></i>
              </div>
              <h4 className="filter-name">MÀU SẮC</h4>
            </div>
            <div className="filter-content">
              <Dropdown
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.value)}
                placeholder="Chọn màu sắc"
                className="w-full"
                options={colors}
              />
            </div>
          </div>

          <div className="filter-buttons">
            <Button label="Lọc" className="apply-filters p-button-danger w-full mt-3" onClick={handleApplyFilters} />
            <Button
              label="Xóa bộ lọc"
              className="reset-filters p-button-outlined p-button-secondary w-full mt-2"
              onClick={resetFilters}
            />
          </div>
        </div>

        {/* Product Section */}
        <div className="product-section">
          <div className="product-header">
            <h2>Kết quả tìm kiếm ({filteredCars.length} xe)</h2>
          </div>

          <div className="car-models-grid">
            {getCurrentCars().map((car) => (
              <div key={car.ma_xe} className="car-model">
                <img
                  src={car.image_url ? `/layout/images/${car.image_url}` : "/layout/images/Camry HEV MID.png"}
                  alt={car.hang_xe || "Car Image"}
                  onClick={() => handleDetailClick(car.ma_xe)}
                  style={{ cursor: "pointer" }}
                />

                <h3 onClick={() => handleDetailClick(car.ma_xe)} style={{ cursor: "pointer", color: "black" }}>
                  {car.hang_xe} {car.dong_xe}
                </h3>
                <div className="car-details">
                  <div className="car-specs">
                    <div className="car-spec-item">
                      <i className="pi pi-calendar"></i>
                      <span className="car-spec-value">{car.nam_san_xuat || "N/A"}</span>
                    </div>

                    <div className="car-spec-item">
                      <i className="pi pi-chart-line"></i>
                      <span className="car-spec-value">{car.so_km_da_di || "0"} Km</span>
                    </div>

                    <div className="car-spec-item">
                      <i className="pi pi-cog"></i>
                      <span className="car-spec-value">{car.loai_nhien_lieu || "Xăng"}</span>
                    </div>
                    <div className="car-spec-item">
                      <i className="pi pi-sliders-h"></i>
                      <span className="car-spec-value">{car.hop_so || "Số sàn"}</span>
                    </div>
                  </div>

                  <div className="car-price">{formatCurrency(car.gia)}</div>

                  <div className="car-location">
                    <i className="pi pi-user"></i>
                    <span>{car.ho_ten || "Đại lý"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="pagination-container">
            <Paginator
              first={first}
              rows={rows}
              totalRecords={totalRecords}
              rowsPerPageOptions={[9, 18, 27]}
              onPageChange={onPageChange}
              template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
            />
          </div>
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

HomePage.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default HomePage