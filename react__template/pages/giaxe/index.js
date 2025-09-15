"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/router"
import AppConfig from "../../layout/AppConfig"

const CarPricePage = () => {
  const router = useRouter()
  const [userName, setUserName] = useState(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)

    if (typeof window !== "undefined") {
      const storedUserName = localStorage.getItem("ten_tai_khoan")
      if (storedUserName) {
        setUserName(storedUserName)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("ten_tai_khoan")
    setUserName(null)
    router.push("/trangchu")
  }

  return (
    <div className="car-price-page">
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
            {isClient && userName ? (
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

      <div className="brand-logos-section">
        <div className="container">
          <div className="brand-logos-grid">
            <div className="brand-logo-item">
              <img src="/layout/images/huyndai.webp" alt="Hyundai" />
              <span>Hyundai</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/kia.webp" alt="Kia" />
              <span>Kia</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/mg.webp" alt="MG" />
              <span>MG</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/toyota.webp" alt="Toyota" />
              <span>Toyota</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/lexuslogo.webp" alt="Lexus" />
              <span>Lexus</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/honda.webp" alt="Honda" />
              <span>Honda</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/audi.webp" alt="Audi" />
              <span>Audi</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/madza.webp" alt="Mazda" />
              <span>Mazda</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/mec.webp" alt="Mercedes-Benz" />
              <span>Mercedes-Benz</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/bmw.webp" alt="BMW" />
              <span>BMW</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/ford.png" alt="Ford" />
              <span>Ford</span>
            </div>
            <div className="brand-logo-item">
              <img src="/layout/images/jeep.webp" alt="Jeep" />
              <span>Jeep</span>
            </div>
          </div>
        </div>
      </div>

      <div className="page-title-section">
        <div className="container">
          <h1 className="page-title">Giá xe Ô tô năm 2025: Bảng giá xe mới nhất và xu hướng thị trường</h1>
        </div>
      </div>

      <div className="main-content">
        <div className="container">
          <div className="contact-section">
            <div className="contact-row">
              <div className="contact-box">
                <h3>★ LIÊN HỆ BÁO GIÁ - TƯ VẤN TRẢ GÓP ★</h3>
              </div>
            </div>
            <div className="contact-row">
              <div className="contact-box">
                <h4>Đặt Hotline đại lý tại đây</h4>
                <p>Liên hệ quảng cáo</p>
                <button className="zalo-button">Zalo</button>
              </div>
              <div className="contact-box">
                <h4>Thu mua xe Ôtô cũ</h4>
                <p>Thu mua toàn quốc, giá cao hơn thị trường 15-30tr</p>
                <div className="button-group">
                  <button className="zalo-button">Zalo</button>
                  <button className="phone-button">0908.66.77.88</button>
                </div>
              </div>
            </div>
          </div>

          <div className="rating-section">
            <div className="stars">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
            </div>
            <span className="rating-text">5/5 - (1 bình chọn)</span>
          </div>

          <div className="description-section">
            <p>
              Bảng giá xe Ô tô – Giá xe hơi năm 2025 của các hãng xe Oto tại Việt Nam. Tin tức khuyến mãi mua bán xe Oto
              mới. Ước tính chi phí lăn bánh và trả góp của từng mẫu xe Ô tô tại Việt Nam.
            </p>
            <p>
              Cập nhật bảng giá xe Ô tô mới nhất 2025 trong tháng của hơn 30 hãng xe hơi đang bán tại Việt Nam như:
              Toyota, KIA, Hyundai, Honda, Mazda, Ford, Mercedes, Mitsubishi, Audi, BMW, Wuling, Skoda, Lynk & Co,
              Isuzu, LandRover, Lexus, Vinfast, Maserati, Mini, Nissan, MG, RAM, Jeep, Peugeot, Porsche, Subaru, Suzuki,
              Volkswagen, Volvo, Jaguar...
            </p>
          </div>

          
          <div className="price-info-section">
            <p>
              Bảng giá xe ô tô mới nhất 2025 được cập nhật liên tục từ các đại lý chính hãng tại Việt Nam. Giá xe ô tô
              niêm yết chỉ mang tính chất tham khảo, giá xe lăn bánh sẽ bao gồm: giá niêm yết + các khoản thuế phí (thuế
              trước bạ, phí đăng ký biển số, phí đăng kiểm, phí bảo trì đường bộ, bảo hiểm trách nhiệm dân sự).
            </p>
            <p>
              Các hãng xe ô tô tại Việt Nam thường xuyên có chương trình khuyến mãi, giảm giá để kích cầu thị trường.
              Vui lòng liên hệ với các đại lý để biết thêm chi tiết về giá xe và các chương trình khuyến mãi.
            </p>
          </div>

          <div className="section-title">
            <h2>Bảng giá xe ô tô các hãng mới nhất 2025</h2>
          </div>

          <div className="brand-price-grid">
            <div className="brand-price-item">
              <img src="/layout/images/audi.webp" alt="Audi" />
              <a href="/gia-xe-audi">Giá xe Audi</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/ben.webp" alt="Bentley" />
              <a href="/gia-xe-bentley">Giá xe Bentley</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/bmw.webp" alt="BMW" />
              <a href="/gia-xe-bmw">Giá xe BMW</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/ford.png" alt="Ford" />
              <a href="/gia-xe-ford">Giá xe Ford</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/mg.webp" alt="MG" />
              <a href="/gia-xe-mg">Giá xe MG</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/kia.webp" alt="Bentley" />
              <a href="/gia-xe-bentley">Giá xe Kia</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/huyndai.webp" alt="Hyundai" />
              <a href="/gia-xe-hyundai">Giá xe Hyundai</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/vin.webp" alt="Kia" />
              <a href="/gia-xe-kia">Giá xe VINFAST</a>
            </div>
            <div className="brand-price-item">
              <img src="/layout/images/ngua.webp" alt="Ferrari" />
              <a href="/gia-xe-ferrari">Giá xe Ferrari</a>
            </div>
          </div>

          <div className="price-table-section">
            <h2>Bảng giá xe ô tô khuyến mãi mới nhất tháng 12/2024</h2>
            <div className="price-table-container">
              <table className="price-table">
                <thead>
                  <tr>
                    <th>Hãng xe</th>
                    <th>Khuyến mãi tháng 12/2024</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Toyota</td>
                    <td>
                      <a href="/gia-xe-toyota">Giá xe Toyota</a> - Ưu đãi lên đến 50 triệu đồng cho dòng xe Vios,
                      Corolla Cross, Veloz Cross, Avanza Premio, Raize.
                    </td>
                  </tr>
                  <tr>
                    <td>Hyundai</td>
                    <td>
                      <a href="/gia-xe-hyundai">Giá xe Hyundai</a> - Giảm giá từ 15-30 triệu đồng cho các dòng xe
                      Accent, Santa Fe, Tucson, Creta, Stargazer.
                    </td>
                  </tr>
                  <tr>
                    <td>Mazda</td>
                    <td>
                      <a href="/gia-xe-mazda">Giá xe Mazda</a> - Ưu đãi 50% lệ phí trước bạ cho Mazda CX-5, Mazda3,
                      Mazda6, Mazda2.
                    </td>
                  </tr>
                  <tr>
                    <td>Kia</td>
                    <td>
                      <a href="/gia-xe-kia">Giá xe Kia</a> - Giảm giá từ 20-40 triệu đồng cho các dòng xe Seltos, Sonet,
                      Carnival, Sorento.
                    </td>
                  </tr>
                  <tr>
                    <td>Honda</td>
                    <td>
                      <a href="/gia-xe-honda">Giá xe Honda</a> - Ưu đãi 50% lệ phí trước bạ cho Honda City, HR-V, Civic.
                    </td>
                  </tr>
                  <tr>
                    <td>MG</td>
                    <td>
                      <a href="/gia-xe-mg">Giá xe MG</a> - Giảm giá từ 30-50 triệu đồng cho các dòng xe MG5, MG ZS, HS.
                    </td>
                  </tr>
                  <tr>
                    <td>Ford</td>
                    <td>
                      <a href="/gia-xe-ford">Giá xe Ford</a> - Ưu đãi lên đến 100 triệu đồng cho dòng xe Everest,
                      Ranger, Territory.
                    </td>
                  </tr>
                  <tr>
                    <td>Mitsubishi</td>
                    <td>
                      <a href="/gia-xe-mitsubishi">Giá xe Mitsubishi</a> - Giảm giá từ 30-60 triệu đồng cho các dòng xe
                      Xpander, Outlander, Pajero Sport.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="explanation-section">
            <h2>Lưu ý chung:</h2>
            <ul>
              <li>
                Giá xe ô tô niêm yết chỉ mang tính chất tham khảo, có thể thay đổi tùy theo chính sách của từng đại lý.
              </li>
              <li>
                Để biết thông tin chính xác về giá xe và khuyến mãi, vui lòng liên hệ trực tiếp với các đại lý chính
                hãng.
              </li>
              <li>Chọn thời điểm mua xe hợp lý để được hưởng các chương trình khuyến mãi tốt nhất.</li>
            </ul>
          </div>

          <div className="section-title">
            <h2>Kinh nghiệm tham khảo giá xe ô tô năm 2025</h2>
          </div>

          <div className="tips-section">
            <div className="tip-item">
              <h3>1. Tìm đúng thời điểm</h3>
              <p>
                Các đại lý thường có chương trình giảm giá vào cuối tháng, cuối quý hoặc cuối năm. Thời điểm này các đại
                lý cần hoàn thành chỉ tiêu bán hàng nên sẽ có nhiều ưu đãi hơn.
              </p>
            </div>
            <div className="tip-item">
              <h3>2. Chọn thời điểm ra mắt xe mới</h3>
              <p>Khi một mẫu xe mới ra mắt, các đại lý thường giảm giá mạnh cho mẫu xe cũ để dọn kho.</p>
            </div>
            <div className="tip-item">
              <h3>3. So sánh giá từ nhiều đại lý</h3>
              <p>
                Mỗi đại lý có thể có mức giá và chương trình khuyến mãi khác nhau. Hãy tham khảo giá từ ít nhất 3 đại lý
                để có sự lựa chọn tốt nhất.
              </p>
            </div>
          </div>

          <div className="section-title">
            <h2>Tin tức, đánh giá ô tô nổi bật tại Việt Nam</h2>
          </div>

          <div className="news-section">
            <div className="news-item">
              <div className="news-image">
                <img src="/layout/images/forf.jpg" alt="Ford Ranger" />
              </div>
              <div className="news-content">
                <h3>Ford là thương hiệu bán chạy nhất tại Việt Nam tháng 11/2025</h3>
                <p>
                  Ford Ranger tiếp tục dẫn đầu phân khúc bán tải với doanh số ấn tượng. Mẫu xe này được ưa chuộng nhờ
                  thiết kế mạnh mẽ, tính năng hiện đại và khả năng vận hành bền bỉ.
                </p>
                <a href="/tin-tuc/ford-ranger" className="read-more">
                  Xem thêm
                </a>
              </div>
            </div>
            <div className="news-item">
              <div className="news-image">
                <img src="/layout/images/hondacity.webp" alt="Honda City" />
              </div>
              <div className="news-content">
                <h3>Honda City 2025 ra mắt với nhiều nâng cấp đáng giá</h3>
                <p>
                  Honda City phiên bản mới ra mắt tại Việt Nam với nhiều cải tiến về thiết kế, công nghệ và tính năng an
                  toàn. Mẫu sedan hạng B này được kỳ vọng sẽ tạo ra cuộc đua mới trong phân khúc.
                </p>
                <a href="/tin-tuc/honda-city" className="read-more">
                  Xem thêm
                </a>
              </div>
            </div>
            <div className="news-item">
              <div className="news-image">
                <img src="/layout/images/hyundai.png" alt="Hyundai Tucson" />
              </div>
              <div className="news-content">
                <h3>Hyundai Tucson 2025 - Đối thủ đáng gờm của Mazda CX-5</h3>
                <p>
                  Hyundai Tucson thế hệ mới đã có mặt tại Việt Nam với thiết kế hoàn toàn mới, nhiều trang bị hiện đại
                  và động cơ mạnh mẽ, tiết kiệm nhiên liệu hơn.
                </p>
                <a href="/tin-tuc/hyundai-tucson" className="read-more">
                  Xem thêm
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-item">
            <h4>WIN AUTO</h4>
            <p>
              WIN AUTO - Chuyên trang mua bán xe Ô tô hàng đầu Việt Nam. Cam kết mang đến cho khách hàng trải nghiệm
              hoàn toàn minh bạch, nhanh chóng và đáng tin cậy.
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

CarPricePage.getLayout = function getLayout(page) {
  return (
    <React.Fragment>
      {page}
      <AppConfig simple />
    </React.Fragment>
  )
}

export default CarPricePage
