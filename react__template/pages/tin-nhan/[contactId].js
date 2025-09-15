"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/router"
import AppConfig from "../../layout/AppConfig"
import { Button } from "primereact/button"
import { InputTextarea } from "primereact/inputtextarea"
import { Avatar } from "primereact/avatar"
import { ProgressSpinner } from "primereact/progressspinner"
import { Toast } from "primereact/toast"
import { format } from "date-fns"
import { vi } from "date-fns/locale"

const ChatPage = () => {
  const router = useRouter()
  const { contactId } = router.query
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userName, setUserName] = useState(null)
  const [userId, setUserId] = useState(null)
  const [newMessage, setNewMessage] = useState("")
  const [contactInfo, setContactInfo] = useState(null)
  const [contactLoading, setContactLoading] = useState(true)
  const [contactError, setContactError] = useState(null)
  const [sending, setSending] = useState(false)

  const messagesEndRef = useRef(null)
  const toastRef = useRef(null)
  const textareaRef = useRef(null)
  const pollingIntervalRef = useRef(null)

  // Check authentication and fetch initial data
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

    if (contactId && storedUserId) {
      fetchContactInfo(contactId)
      fetchMessages(storedUserId, contactId)

      // Set up polling for new messages every 10 seconds
      pollingIntervalRef.current = setInterval(() => {
        fetchMessages(storedUserId, contactId, true)
      }, 10000)
    }

    // Clean up interval on unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [router, contactId])

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Fetch messages with silent option for polling
  const fetchMessages = useCallback(
    async (userId, contactId, silent = false) => {
      if (!silent) setLoading(true)
      try {
        const response = await fetch(`http://localhost:5000/xeoto/messages/${userId}/${contactId}`)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()

        // Only update if we have new messages
        if (!silent || data.length !== messages.length) {
          setMessages(data)
        }

        setError(null)
      } catch (err) {
        console.error("Lỗi khi tải tin nhắn:", err)
        if (!silent) {
          setError("Không thể tải tin nhắn. Vui lòng thử lại sau.")
        }
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [messages.length],
  )

  // Update the fetchContactInfo function to handle the specific error
  const fetchContactInfo = async (contactId) => {
    setContactLoading(true)
    setContactError(null)

    try {
      console.log(`Fetching contact info for ID: ${contactId}`)
      const response = await fetch(`http://localhost:5000/xeoto/taikhoan/${contactId}`)

      console.log(`Response status: ${response.status}`)

      if (response.status === 404) {
        // User doesn't exist, create a placeholder
        setContactInfo({
          ma_tai_khoan: contactId,
          ho_ten: "Người dùng không tồn tại",
          email: "Tài khoản đã bị xóa hoặc không tồn tại",
        })

        setContactError("Người dùng này không tồn tại hoặc đã bị xóa khỏi hệ thống.")

        // Show a toast notification
        toastRef.current?.show({
          severity: "warn",
          summary: "Người dùng không tồn tại",
          detail: "Người dùng này có thể đã bị xóa hoặc không tồn tại trong hệ thống.",
          life: 5000,
        })
        return
      }

      if (response.status === 500) {
        // Server error, but we can still create a placeholder and allow messaging
        console.error("Server error when fetching user info")

        // Create a fallback user object
        setContactInfo({
          ma_tai_khoan: contactId,
          ho_ten: "Người dùng #" + contactId,
          email: "Không thể tải thông tin chi tiết",
        })

        setContactError("Có lỗi khi tải thông tin người dùng, nhưng bạn vẫn có thể gửi tin nhắn.")

        // Show a toast notification
        toastRef.current?.show({
          severity: "warn",
          summary: "Lỗi máy chủ",
          detail: "Không thể tải thông tin người dùng, nhưng bạn vẫn có thể gửi tin nhắn.",
          life: 5000,
        })
        return
      }

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`Error response: ${errorText}`)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log(`Contact info received:`, data)
      setContactInfo(data)
      setContactError(null)
    } catch (err) {
      console.error("Lỗi khi tải thông tin người dùng:", err)

      // Create a fallback user object
      setContactInfo({
        ma_tai_khoan: contactId,
        ho_ten: "Người dùng #" + contactId,
        email: "Không thể tải thông tin",
      })

      setContactError("Đã xảy ra lỗi khi tải thông tin người dùng. Bạn vẫn có thể gửi tin nhắn.")

      // Show a toast notification
      toastRef.current?.show({
        severity: "error",
        summary: "Lỗi",
        detail: "Không thể tải thông tin người dùng, nhưng bạn vẫn có thể gửi tin nhắn.",
        life: 5000,
      })
    } finally {
      setContactLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("ten_tai_khoan")
    localStorage.removeItem("ma_tai_khoan")
    router.push("/login")
  }

  // Update the handleSendMessage function to handle errors better
  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return

    setSending(true)
    try {
      // Log the request payload for debugging
      const payload = {
        ma_nguoi_gui: userId,
        ma_nguoi_nhan: contactId,
        noi_dung: newMessage,
      }
      console.log("Sending message with payload:", payload)

      const response = await fetch("http://localhost:5000/xeoto/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      // Handle different error scenarios
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Server error:", errorText)

        if (response.status === 400) {
          throw new Error("Người nhận không tồn tại hoặc thông tin không hợp lệ")
        } else {
          throw new Error(`Lỗi máy chủ: ${response.status}. Vui lòng thử lại sau.`)
        }
      }

      const sentMessage = await response.json()

      // Add the new message to the list with contact info
      const messageWithNames = {
        ...sentMessage,
        ten_nguoi_gui: userName,
        ten_nguoi_nhan: contactInfo?.ho_ten || `Người dùng #${contactId}`,
      }

      setMessages((prevMessages) => [...prevMessages, messageWithNames])
      setNewMessage("")

      // Focus the textarea again
      textareaRef.current?.focus()

      // Show success toast
      toastRef.current?.show({
        severity: "success",
        summary: "Tin nhắn đã gửi",
        detail: "Tin nhắn của bạn đã được gửi thành công",
        life: 3000,
      })
    } catch (err) {
      console.error("Lỗi khi gửi tin nhắn:", err)
      toastRef.current?.show({
        severity: "error",
        summary: "Lỗi",
        detail: `Không thể gửi tin nhắn: ${err.message}`,
        life: 5000,
      })
    } finally {
      setSending(false)
    }
  }

  const formatMessageTime = (dateString) => {
    try {
      const date = new Date(dateString)
      return format(date, "HH:mm - dd/MM/yyyy", { locale: vi })
    } catch (error) {
      return "Không rõ"
    }
  }

  // Group messages by date for better UI
  const groupMessagesByDate = () => {
    const groups = {}

    messages.forEach((message) => {
      const date = new Date(message.thoi_gian_gui)
      const dateKey = format(date, "dd/MM/yyyy")

      if (!groups[dateKey]) {
        groups[dateKey] = []
      }

      groups[dateKey].push(message)
    })

    return groups
  }

  const messageGroups = groupMessagesByDate()
  const canSendMessages = !contactError || contactError.includes("vẫn có thể gửi tin nhắn")

  return (
    <div className="chat-page">
      <Toast ref={toastRef} position="top-right" />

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
          {/* Thêm biểu tượng tin nhắn */}
          <a href="/tin-nhan" className="message-icon">
            <i className="pi pi-comment"></i>
          </a>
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

      <div className="chat-container">
        <div className="chat-header">
          <Button
            icon="pi pi-arrow-left"
            className="p-button-text p-button-rounded"
            onClick={() => router.push("/tin-nhan")}
            tooltip="Quay lại danh sách"
            tooltipOptions={{ position: "bottom" }}
          />

          {contactLoading ? (
            <div className="contact-info">
              <ProgressSpinner style={{ width: "30px", height: "30px" }} strokeWidth="4" />
              <div className="contact-details">
                <h3>Đang tải...</h3>
              </div>
            </div>
          ) : (
            <div className="contact-info">
              <Avatar
                icon="pi pi-user"
                size="large"
                style={{
                  backgroundColor: contactError && !canSendMessages ? "#9e9e9e" : "#2196F3",
                  color: "#ffffff",
                }}
              />
              <div className="contact-details">
                <h3>{contactInfo?.ho_ten || "Người dùng"}</h3>
                <span>{contactInfo?.email || ""}</span>
              </div>
            </div>
          )}

          <Button
            icon="pi pi-refresh"
            className="p-button-text p-button-rounded ml-auto"
            onClick={() => {
              fetchContactInfo(contactId)
              fetchMessages(userId, contactId)
            }}
            tooltip="Làm mới"
            tooltipOptions={{ position: "bottom" }}
            disabled={contactError && !canSendMessages}
          />
        </div>

        <div className="messages-list">
          {contactError && !canSendMessages ? (
            <div className="error-message">
              <i className="pi pi-user-minus" style={{ fontSize: "3rem", color: "#9e9e9e" }}></i>
              <p className="mt-3 mb-3">{contactError}</p>
              <Button label="Quay lại" onClick={() => router.push("/tin-nhan")} />
            </div>
          ) : contactError ? (
            <div className="warning-banner">
              <i className="pi pi-exclamation-triangle"></i>
              <p>{contactError}</p>
            </div>
          ) : null}

          {loading && messages.length === 0 ? (
            <div className="loading-container">
              <ProgressSpinner style={{ width: "50px", height: "50px" }} strokeWidth="4" />
              <p className="mt-3">Đang tải tin nhắn...</p>
            </div>
          ) : error ? (
            <div className="error-message">
              <i className="pi pi-exclamation-triangle" style={{ fontSize: "2rem", color: "red" }}></i>
              <p className="mt-3 mb-3">{error}</p>
              <Button label="Thử lại" onClick={() => fetchMessages(userId, contactId)} />
            </div>
          ) : messages.length === 0 ? (
            <div className="no-messages">
              <i className="pi pi-comments" style={{ fontSize: "3rem", color: "#64748b" }}></i>
              <p className="mt-3">Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!</p>
            </div>
          ) : (
            Object.entries(messageGroups).map(([date, groupMessages]) => (
              <div key={date} className="message-group">
                <div className="date-divider">
                  <span>{date}</span>
                </div>

                {groupMessages.map((message) => (
                  <div
                    key={message.ma_tin_nhan}
                    className={`message-item ${message.ma_nguoi_gui == userId ? "sent" : "received"}`}
                  >
                    {message.ma_nguoi_gui != userId && (
                      <Avatar
                        icon="pi pi-user"
                        style={{ backgroundColor: "#2196F3", color: "#ffffff" }}
                        shape="circle"
                      />
                    )}
                    <div className="message-content">
                      <div className="message-bubble">
                        <p className="whitespace-pre-wrap">{message.noi_dung}</p>
                      </div>
                      <div className="message-time">
                        {format(new Date(message.thoi_gian_gui), "HH:mm", { locale: vi })}
                        {message.ma_nguoi_gui == userId && (
                          <i className="pi pi-check-circle ml-1 text-xs" style={{ color: "#4CAF50" }}></i>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="message-input">
          <InputTextarea
            ref={textareaRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={canSendMessages ? "Nhập tin nhắn..." : "Không thể gửi tin nhắn đến người dùng này"}
            autoResize
            rows={1}
            className="w-full rounded-full"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSendMessage()
              }
            }}
            disabled={sending || !canSendMessages}
          />
          <Button
            icon={sending ? "pi pi-spin pi-spinner" : "pi pi-send"}
            className="p-button-rounded p-button-primary"
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending || !canSendMessages}
            tooltip={sending ? "Đang gửi..." : canSendMessages ? "Gửi tin nhắn" : "Không thể gửi tin nhắn"}
            tooltipOptions={{ position: "top" }}
          />
        </div>
      </div>
    </div>
  )
}

ChatPage.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default ChatPage
