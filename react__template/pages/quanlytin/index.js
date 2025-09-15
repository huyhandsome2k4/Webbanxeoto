"use client"

import React, { useState, useRef, useEffect } from "react"
import { Button } from "primereact/button"
import { useRouter } from "next/router"
import { Toast } from "primereact/toast"
import { TabView, TabPanel } from "primereact/tabview"
import { Card } from "primereact/card"
import { Dialog } from "primereact/dialog"
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog"
import { InputText } from "primereact/inputtext"
import { Calendar } from "primereact/calendar"
import AppConfig from "../../layout/AppConfig"

const ManageListings = () => {
  const [listings, setListings] = useState([])
  const [soldListings, setSoldListings] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [userName, setUserName] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState(0)
  const [showSoldDialog, setShowSoldDialog] = useState(false)
  const [selectedListing, setSelectedListing] = useState(null)
  const [soldPrice, setSoldPrice] = useState("")
  const [soldDate, setSoldDate] = useState(new Date())
  const [soldNote, setSoldNote] = useState("")

  const toast = useRef(null)
  const router = useRouter()

  // Lấy thông tin từ localStorage và gọi API
  useEffect(() => {
    const token = localStorage.getItem("token")
    const storedUserName = localStorage.getItem("ten_tai_khoan")
    const storedUserId = localStorage.getItem("ma_tai_khoan")

    if (!token) {
      router.push("/login")
    } else {
      setUserName(storedUserName)
    }

    // Fetch tin đăng của người dùng dựa trên mã tài khoản
    const fetchListings = async () => {
      try {
        setLoading(true)

        // Lấy tất cả xe của người dùng
        const listingsResponse = await fetch(`http://localhost:5000/xeoto/listings/${storedUserId}`)
        if (!listingsResponse.ok) {
          throw new Error("Không thể tải dữ liệu tin đăng")
        }
        const listingsData = await listingsResponse.json()

        // Lọc xe đang hiển thị (không phải đã bán)
        const activeListings = Array.isArray(listingsData)
          ? listingsData.filter((listing) => listing.trang_thai !== "da_ban" && listing.ma_tai_khoan == storedUserId)
          : []

        setListings(activeListings)

        // Lấy lịch sử bán xe
        const soldResponse = await fetch(`http://localhost:5000/xeoto/sold-history/${storedUserId}`)
        if (!soldResponse.ok) {
          // Nếu API lịch sử bán xe lỗi, sử dụng dữ liệu từ listings đã lọc
          console.warn("Không thể tải lịch sử bán xe, sử dụng dữ liệu từ listings")
          const soldFromListings = Array.isArray(listingsData)
            ? listingsData.filter((listing) => listing.trang_thai === "da_ban" && listing.ma_tai_khoan == storedUserId)
            : []
          setSoldListings(soldFromListings)
        } else {
          const soldData = await soldResponse.json()
          setSoldListings(soldData)
        }

        setLoading(false)
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu:", err)
        setError("Không thể tải dữ liệu tin đăng")
        setLoading(false)
        toast.current?.show({ severity: "error", summary: "Lỗi", detail: "Không thể tải tin đăng", life: 3000 })
      }
    }

    if (storedUserId) {
      fetchListings()
    }
  }, [router])

  const handleDelete = (id) => {
    confirmDialog({
      message: "Bạn có chắc chắn muốn xóa tin đăng này không?",
      header: "Xác nhận xóa",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: () => {
        // Gọi API để xóa tin đăng
        fetch(`http://localhost:5000/xeoto/${id}`, {
          method: "DELETE",
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error("Không thể xóa tin đăng")
            }
            return response.json()
          })
          .then(() => {
            // Cập nhật state sau khi xóa thành công
            setListings(listings.filter((listing) => listing.ma_xe !== id))
            toast.current?.show({
              severity: "success",
              summary: "Thành công",
              detail: "Đã xóa tin đăng",
              life: 3000,
            })
          })
          .catch((error) => {
            toast.current?.show({
              severity: "error",
              summary: "Lỗi",
              detail: error.message,
              life: 3000,
            })
          })
      },
    })
  }

  const openSoldDialog = (listing) => {
    setSelectedListing(listing)
    setSoldPrice(listing.gia.toString())
    setSoldDate(new Date())
    setSoldNote("")
    setShowSoldDialog(true)
  }

  const handleMarkAsSold = () => {
    if (!selectedListing) return

    // Chuyển đổi ngày từ đối tượng Date sang chuỗi YYYY-MM-DD
    const formattedDate = soldDate.toISOString().split("T")[0]

    const soldData = {
      ma_xe: selectedListing.ma_xe,
      gia_ban_thuc_te: Number.parseFloat(soldPrice),
      ngay_ban: formattedDate,
      ghi_chu: soldNote || "Đã bán qua WINAUTO",
    }

    console.log("Dữ liệu gửi đi:", soldData)

    // Gọi API để cập nhật trạng thái xe
    fetch(`http://localhost:5000/xeoto/mark-as-sold`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(soldData),
    })
      .then((response) => {
        if (!response.ok) {
          return response.json().then((data) => {
            throw new Error(data.message || "Không thể cập nhật trạng thái xe")
          })
        }
        return response.json()
      })
      .then((data) => {
        console.log("Kết quả từ server:", data)

        // Cập nhật state - Thêm trạng thái đã bán vào xe
        const updatedListing = {
          ...selectedListing,
          trang_thai: "da_ban",
          gia_ban: Number.parseFloat(soldPrice),
          ngay_ban: formattedDate,
          ghi_chu: soldNote || "Đã bán qua WINAUTO",
        }

        // Xóa khỏi danh sách đang hiển thị
        setListings(listings.filter((item) => item.ma_xe !== selectedListing.ma_xe))

        // Thêm vào danh sách đã bán
        setSoldListings([updatedListing, ...soldListings])

        setShowSoldDialog(false)
        toast.current?.show({
          severity: "success",
          summary: "Thành công",
          detail: "Đã cập nhật trạng thái xe thành đã bán",
          life: 3000,
        })
      })
      .catch((error) => {
        console.error("Lỗi khi đánh dấu đã bán:", error)
        toast.current?.show({
          severity: "error",
          summary: "Lỗi",
          detail: error.message,
          life: 3000,
        })
      })
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("ten_tai_khoan")
    setUserName(null)
    router.push("/dangtin")
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN").format(value)
  }

  const formatDate = (dateString) => {
    if (!dateString) return ""
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString("vi-VN", options)
  }

  const soldDialogFooter = (
    <React.Fragment>
      <Button label="Hủy" icon="pi pi-times" className="p-button-text" onClick={() => setShowSoldDialog(false)} />
      <Button label="Xác nhận đã bán" icon="pi pi-check" onClick={handleMarkAsSold} />
    </React.Fragment>
  )

  if (loading) return <p>Đang tải...</p>
  if (error) return <p>{error}</p>

  return (
    <div className="listing-page">
      <Toast ref={toast} />
      <ConfirmDialog />

      <header className="winauto-header">
        <div className="header-container">
          <div className="logo-container">
            <img src="/layout/images/logooto.jpg" alt="WINAUTO" className="logo-image" />
            <span className="logo-text">WINAUTO</span>
          </div>

          <div className="nav-links">
            <a href="/" className="nav-link">
              <i className="pi pi-car"></i> Mua Bán Ôtô Cũ
            </a>
            <a href="#" className="nav-link">
              <i className="pi pi-shopping-cart"></i> Thu Mua Ôtô Cũ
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
                  <a href="/tin-nhan">Tin nhắn</a>
                  <a href="#" onClick={handleLogout}>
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

      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-info">
            <div className="avatar-container">
              <img src="/layout/images/user.webp" alt="User Avatar" className="avatar-image" />
            </div>
            <div className="user-info">
              <h2>{userName || "Người dùng"}</h2>
            </div>
          </div>
        </div>

        <div className="listings-tabs">
          <TabView activeIndex={activeTab} onTabChange={(e) => setActiveTab(e.index)}>
            <TabPanel header={`Đang hiện thị (${listings.length})`}>
              <div className="tab-content">
                {listings.length > 0 ? (
                  <div className="car-listings">
                    {listings
                      .filter(
                        (listing) =>
                          listing.hang_xe?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          listing.dong_xe?.toLowerCase().includes(searchTerm.toLowerCase()),
                      )
                      .map((listing) => (
                        <Card key={listing.ma_xe} className="car-listing-card">
                          <div className="car-listing-content">
                            <div className="car-image">
                              <img
                                src={
                                  listing.image_url ? `/layout/images/${listing.image_url}` : "/layout/images/qc.jpg"
                                }
                                alt={`${listing.hang_xe} ${listing.dong_xe}`}
                              />
                              <span className="car-tag">{listing.tinh_trang || "Mới"}</span>
                            </div>
                            <div className="car-details">
                              <h3 className="car-title">
                                {listing.hang_xe} {listing.dong_xe}
                              </h3>
                              <p className="car-price">{formatCurrency(listing.gia)} VNĐ</p>
                              <div className="listing-date">
                                <i className="pi pi-calendar"></i>
                                <span>{formatDate(listing.ngay_dang || new Date())}</span>
                              </div>
                            </div>
                            <div className="listing-actions">
                              <Button
                                label="Đã bán"
                                icon="pi pi-check-circle"
                                className="p-button-success p-button-sm mark-sold-btn"
                                onClick={() => openSoldDialog(listing)}
                              />
                            
                            </div>
                          </div>
                        </Card>
                      ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-illustration">
                      <i className="pi pi-car" style={{ fontSize: "3rem", color: "#DDD" }}></i>
                    </div>
                    <h3>Bạn chưa có tin đăng nào</h3>
                    <Button
                      label="ĐĂNG TIN NGAY"
                      className="p-button-warning post-now-btn"
                      onClick={() => router.push("/dangtin")}
                    />
                  </div>
                )}
              </div>
            </TabPanel>
            <TabPanel header={`Đã bán (${soldListings.length})`}>
              <div className="tab-content">
                {soldListings.length > 0 ? (
                  <div className="car-listings">
                    {soldListings
                      .filter(
                        (listing) =>
                          listing.hang_xe?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          listing.dong_xe?.toLowerCase().includes(searchTerm.toLowerCase()),
                      )
                      .map((listing) => (
                        <Card key={listing.ma_xe} className="car-listing-card sold-card">
                          <div className="car-listing-content">
                            <div className="car-image">
                              <img
                                src={
                                  listing.image_url ? `/layout/images/${listing.image_url}` : "/layout/images/qc.jpg"
                                }
                                alt={`${listing.hang_xe} ${listing.dong_xe}`}
                              />
                              <span className="car-tag sold-tag">Đã bán</span>
                            </div>
                            <div className="car-details">
                              <h3 className="car-title">
                                {listing.hang_xe} {listing.dong_xe}
                              </h3>
                              <p className="car-price">
                                <span className="original-price">
                                  {formatCurrency(listing.gia || listing.gia_niem_yet)} VNĐ
                                </span>
                                {(listing.gia_ban || listing.gia_ban_thuc_te) && (
                                  <span className="sold-price">
                                    Giá bán: {formatCurrency(listing.gia_ban || listing.gia_ban_thuc_te)} VNĐ
                                  </span>
                                )}
                              </p>
                              <div className="listing-date">
                                <i className="pi pi-calendar"></i>
                                <span>Ngày bán: {formatDate(listing.ngay_ban || new Date())}</span>
                              </div>
                              {listing.ghi_chu && (
                                <div className="listing-note">
                                  <i className="pi pi-info-circle"></i>
                                  <span>Ghi chú: {listing.ghi_chu}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-illustration">
                      <i className="pi pi-check-circle" style={{ fontSize: "3rem", color: "#DDD" }}></i>
                    </div>
                    <h3>Bạn chưa có tin đã bán nào</h3>
                  </div>
                )}
              </div>
            </TabPanel>
          </TabView>
        </div>
      </div>

      <Dialog
        header="Xác nhận đã bán xe"
        visible={showSoldDialog}
        style={{ width: "450px" }}
        footer={soldDialogFooter}
        onHide={() => setShowSoldDialog(false)}
      >
        {selectedListing && (
          <div className="sold-dialog-content">
            <p className="mb-3">
              Bạn đang đánh dấu xe{" "}
              <strong>
                {selectedListing.hang_xe} {selectedListing.dong_xe}
              </strong>{" "}
              là đã bán.
            </p>

            <div className="field mb-3">
              <label htmlFor="soldPrice" className="block mb-2">
                Giá bán thực tế (VNĐ)
              </label>
              <InputText
                id="soldPrice"
                value={soldPrice}
                onChange={(e) => setSoldPrice(e.target.value)}
                className="w-full"
                placeholder="Nhập giá bán thực tế"
                keyfilter="money"
              />
            </div>

            <div className="field mb-3">
              <label htmlFor="soldDate" className="block mb-2">
                Ngày bán
              </label>
              <Calendar
                id="soldDate"
                value={soldDate}
                onChange={(e) => setSoldDate(e.value)}
                dateFormat="dd/mm/yy"
                showIcon
                className="w-full"
                maxDate={new Date()}
              />
            </div>

            <div className="field">
              <label htmlFor="soldNote" className="block mb-2">
                Ghi chú
              </label>
              <InputText
                id="soldNote"
                value={soldNote}
                onChange={(e) => setSoldNote(e.target.value)}
                className="w-full"
                placeholder="Nhập ghi chú (không bắt buộc)"
              />
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Sau khi đánh dấu đã bán, tin đăng sẽ không còn hiển thị trên trang chủ và sẽ được chuyển vào mục "Đã bán".
            </p>
          </div>
        )}
      </Dialog>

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

ManageListings.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default ManageListings
