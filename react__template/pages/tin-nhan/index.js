"use client"

import React, { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/router"
import AppConfig from "../../layout/AppConfig"
import { InputText } from "primereact/inputtext"
import { Avatar } from "primereact/avatar"
import { Badge } from "primereact/badge"
import { Button } from "primereact/button"
import { Skeleton } from "primereact/skeleton"
import { formatDistanceToNow } from "date-fns"
import { vi } from "date-fns/locale"

const MessagesPage = () => {
  const router = useRouter()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userName, setUserName] = useState(null)
  const [userId, setUserId] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")

  // Check authentication and fetch conversations
  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return

    const token = localStorage.getItem("token")
    const storedUserName = localStorage.getItem("ten_tai_khoan")
    const storedUserId = localStorage.getItem("ma_tai_khoan")

    if (!token || !storedUserId) {
      router.push("/login")
      return
    }

    setUserName(storedUserName)
    setUserId(storedUserId)

    fetchConversations(storedUserId)
  }, [router])

  // Fetch conversations with error handling
  const fetchConversations = useCallback(async (userId) => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:5000/xeoto/conversations/${userId}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      setConversations(data)
      setError(null)
    } catch (err) {
      console.error("Lỗi khi tải cuộc trò chuyện:", err)
      setError("Không thể tải danh sách cuộc trò chuyện. Vui lòng thử lại sau.")
    } finally {
      setLoading(false)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("ten_tai_khoan")
    localStorage.removeItem("ma_tai_khoan")
    router.push("/login")
  }

  const handleConversationClick = (contactId) => {
    router.push(`/tin-nhan/${contactId}`)
  }

  const formatMessageTime = (dateString) => {
    try {
      const date = new Date(dateString)
      return formatDistanceToNow(date, { addSuffix: true, locale: vi })
    } catch (error) {
      return "Không rõ"
    }
  }

  const filteredConversations = conversations.filter((conversation) =>
    conversation.ten_nguoi_lien_he.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Render loading skeletons
  const renderSkeletons = () => {
    return Array(5)
      .fill(0)
      .map((_, index) => (
        <div key={index} className="conversation-skeleton flex p-3 border-bottom">
          <Skeleton shape="circle" size="4rem" className="mr-3" />
          <div className="flex-grow-1">
            <Skeleton width="70%" height="1.5rem" className="mb-2" />
            <Skeleton width="100%" height="1rem" />
          </div>
        </div>
      ))
  }

  return (
    <div className="messages-page">
      <header className="winauto-header">
        <div className="header-container">
          <div className="logo-container" onClick={() => router.push("/")}>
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

      <div className="messages-container">
        <div className="messages-sidebar">
          <div className="messages-header">
            <h2>Tin nhắn</h2>
            <span className="p-input-icon-left w-full mt-3">
              <i className="pi pi-search" />
              <InputText
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm kiếm cuộc trò chuyện"
                className="w-full"
              />
            </span>
          </div>

          <div className="conversations-list">
            {loading ? (
              renderSkeletons()
            ) : error ? (
              <div className="error-container">
                <i className="pi pi-exclamation-triangle"></i>
                <p>{error}</p>
                <Button
                  label="Thử lại"
                  icon="pi pi-refresh"
                  onClick={() => fetchConversations(userId)}
                  className="p-button-outlined p-button-sm"
                />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="no-conversations">
                <i className="pi pi-comments"></i>
                <p>Bạn chưa có cuộc trò chuyện nào</p>
                <p>Khi bạn bắt đầu trò chuyện với người khác, cuộc trò chuyện sẽ xuất hiện ở đây</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <div
                  key={conversation.ma_nguoi_lien_he}
                  className="conversation-item"
                  onClick={() => handleConversationClick(conversation.ma_nguoi_lien_he)}
                >
                  <div className="conversation-avatar">
                    <Avatar
                      icon="pi pi-user"
                      size="large"
                      style={{
                        backgroundColor: conversation.so_tin_chua_doc > 0 ? "#2196F3" : "#64748b",
                        color: "#ffffff",
                      }}
                    />
                    {conversation.so_tin_chua_doc > 0 && (
                      <Badge value={conversation.so_tin_chua_doc} severity="danger" />
                    )}
                  </div>
                  <div className="conversation-content">
                    <div className="conversation-header">
                      <h3 className={`contact-name ${conversation.so_tin_chua_doc > 0 ? "font-bold" : ""}`}>
                        {conversation.ten_nguoi_lien_he}
                      </h3>
                      <span className="message-time">{formatMessageTime(conversation.thoi_gian_cuoi)}</span>
                    </div>
                    <p className={`last-message ${conversation.so_tin_chua_doc > 0 ? "font-semibold" : ""}`}>
                      {conversation.tin_nhan_cuoi}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="messages-welcome">
          <div className="welcome-content">
            <i className="pi pi-comments welcome-icon"></i>
            <h2>Chào mừng đến với tin nhắn</h2>
            <p>Chọn một cuộc trò chuyện từ danh sách bên trái hoặc bắt đầu cuộc trò chuyện mới.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

MessagesPage.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default MessagesPage
