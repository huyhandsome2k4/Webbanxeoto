"use client"
import React, { useState, useEffect } from 'react';
import Head from "next/head"
import Image from "next/image"
import Link from "next/link"


const gd = () => {

    // Dữ liệu mẫu cho FAQ
    const faqItems = [
    {
        question: "Tôi có thể mua xe trả góp tại VNAUTO không?",
        answer:
        "Có, VNAUTO hỗ trợ khách hàng mua xe trả góp với lãi suất ưu đãi thông qua các ngân hàng đối tác. Chúng tôi sẽ hỗ trợ bạn trong toàn bộ quá trình từ thẩm định, phê duyệt khoản vay đến giải ngân.",
    },
    {
        question: "Làm thế nào để đăng ký lái thử xe?",
        answer:
        "Bạn có thể đăng ký lái thử xe bằng cách điền thông tin vào form trên website, gọi điện trực tiếp đến hotline hoặc đến trực tiếp showroom của chúng tôi. Nhân viên tư vấn sẽ liên hệ để xác nhận lịch lái thử trong vòng 24 giờ.",
    },
    {
        question: "Các xe đã qua sử dụng có được bảo hành không?",
        answer:
        "Tất cả xe đã qua sử dụng tại VNAUTO đều được kiểm tra kỹ lưỡng và cung cấp bảo hành từ 3-12 tháng tùy theo tình trạng xe. Chúng tôi cam kết minh bạch về lịch sử và tình trạng xe.",
    },
    {
        question: "Tôi có thể giao dịch mua bán xe vào cuối tuần được không?",
        answer:
        "Có, VNAUTO mở cửa và phục vụ khách hàng tất cả các ngày trong tuần, kể cả thứ 7, chủ nhật và các ngày lễ từ 8h00 đến 18h00.",
    },
    {
        question: "VNAUTO có hỗ trợ đăng ký biển số không?",
        answer:
        "Có, chúng tôi hỗ trợ đầy đủ dịch vụ đăng ký biển số cho xe mới và xe đã qua sử dụng. Khách hàng chỉ cần cung cấp giấy tờ cá nhân, chúng tôi sẽ lo toàn bộ quy trình.",
    },
    {
        question: "Chính sách bảo hành của VNAUTO là gì?",
        answer:
        "Xe mới được bảo hành theo chính sách của hãng. Xe đã qua sử dụng được bảo hành từ 3-12 tháng cho động cơ và hộp số tùy theo tình trạng xe. Chúng tôi có trung tâm bảo hành riêng và đội ngũ kỹ thuật chuyên nghiệp.",
    },
    {
        question: "Thời gian giao xe là bao lâu kể từ khi đặt cọc?",
        answer:
        "Đối với xe có sẵn, thời gian giao xe là 1-3 ngày sau khi hoàn tất thủ tục thanh toán. Đối với xe cần đặt hàng, thời gian giao xe từ 7-30 ngày tùy thuộc vào mẫu xe và phiên bản.",
    },
    ]

    // Dữ liệu mẫu cho các thương hiệu xe
    const carBrands = [
    { name: "Toyota", logo: "/placeholder.svg?height=60&width=60&text=Toyota" },
    { name: "Ford", logo: "/placeholder.svg?height=60&width=60&text=Ford" },
    { name: "Honda", logo: "/placeholder.svg?height=60&width=60&text=Honda" },
    { name: "Mitsubishi", logo: "/placeholder.svg?height=60&width=60&text=Mitsubishi" },
    { name: "Hyundai", logo: "/placeholder.svg?height=60&width=60&text=Hyundai" },
    { name: "Kia", logo: "/placeholder.svg?height=60&width=60&text=Kia" },
    { name: "Mazda", logo: "/placeholder.svg?height=60&width=60&text=Mazda" },
    { name: "Audi", logo: "/placeholder.svg?height=60&width=60&text=Audi" },
    { name: "BMW", logo: "/placeholder.svg?height=60&width=60&text=BMW" },
    { name: "Mercedes", logo: "/placeholder.svg?height=60&width=60&text=Mercedes" },
    ]

    // Inline styles
    const styles = {
    // Biến màu chính
    colors: {
        primary: "#dc2626", // red-600
        secondary: "#eab308", // yellow-500
        accent: "#2563eb", // blue-600
        success: "#22c55e", // green-500
        dark: "#111827", // gray-900
        light: "#f3f4f6", // gray-100
        text: "#374151", // gray-700
        textLight: "#9ca3af", // gray-400
    },

    // Container
    container: {
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        fontFamily:
        "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
        color: "#374151",
        lineHeight: 1.5,
    },

    // Header
    header: {
        backgroundColor: "#111827",
        color: "white",
        padding: "0.5rem 0",
    },
    headerContainer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "0 1rem",
    },
    logo: {
        display: "flex",
        alignItems: "center",
    },
    nav: {
        display: "none",
        gap: "1.5rem",
        "@media (min-width: 768px)": {
        display: "flex",
        },
    },
    navLink: {
        color: "white",
        textDecoration: "none",
        fontSize: "0.875rem",
        transition: "color 0.2s ease",
    },
    navLinkHover: {
        color: "#d1d5db",
    },

    // Main content
    main: {
        flex: 1,
    },

    // Features section
    featuresSection: {
        padding: "3rem 0",
        backgroundColor: "white",
    },
    featuresContainer: {
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "0 1rem",
    },
    featuresGrid: {
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: "1.5rem",
        "@media (min-width: 768px)": {
        gridTemplateColumns: "repeat(3, 1fr)",
        },
    },
    featureItem: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        padding: "1.5rem",
        borderRadius: "0.5rem",
        backgroundColor: "#f3f4f6",
        transition: "transform 0.2s ease",
    },
    featureItemHover: {
        transform: "translateY(-4px)",
    },
    featureIcon: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "3rem",
        height: "3rem",
        borderRadius: "9999px",
        backgroundColor: "rgba(220, 38, 38, 0.1)",
        marginBottom: "1rem",
    },
    featureTitle: {
        fontWeight: 600,
        marginBottom: "0.5rem",
    },
    featureDescription: {
        fontSize: "0.875rem",
        color: "#9ca3af",
    },

    // Section container
    sectionContainer: {
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "0 1rem",
    },
    sectionTitle: {
        fontSize: "1.5rem",
        fontWeight: 700,
        textAlign: "center",
        marginBottom: "2rem",
        position: "relative",
    },
    sectionTitleAfter: {
        content: "''",
        position: "absolute",
        bottom: "-0.5rem",
        left: "50%",
        transform: "translateX(-50%)",
        width: "3rem",
        height: "0.25rem",
        backgroundColor: "#dc2626",
        borderRadius: "0.125rem",
    },

    // FAQ section
    faqSection: {
        padding: "3rem 0",
        backgroundColor: "white",
    },
    faqContainer: {
        backgroundColor: "#f3f4f6",
        borderRadius: "0.5rem",
        padding: "1.5rem",
    },
    faqItem: {
        borderBottom: "1px solid #e5e7eb",
    },
    faqItemLast: {
        borderBottom: "none",
    },
    faqQuestion: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1rem 0",
        cursor: "pointer",
    },
    faqQuestionActive: {
        color: "#dc2626",
    },
    questionWrapper: {
        display: "flex",
        alignItems: "flex-start",
    },
    questionNumber: {
        color: "#dc2626",
        marginRight: "0.5rem",
    },
    accordionIcon: {
        fontSize: "1.25rem",
        color: "#9ca3af",
    },
    faqAnswer: {
        padding: "0 0 1rem 1.5rem",
        display: "none",
    },
    faqAnswerActive: {
        display: "block",
    },
    faqAnswerText: {
        fontSize: "0.875rem",
        color: "#374151",
    },

    // Brands section
    brandsSection: {
        padding: "3rem 0",
        backgroundColor: "#f3f4f6",
    },
    brandsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "1rem",
        "@media (min-width: 768px)": {
        gridTemplateColumns: "repeat(5, 1fr)",
        },
    },
    brandItem: {
        backgroundColor: "white",
        padding: "1rem",
        borderRadius: "0.5rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        transition: "transform 0.2s ease",
    },
    brandItemHover: {
        transform: "translateY(-2px)",
    },
    brandLogo: {
        marginBottom: "0.5rem",
    },
    brandName: {
        fontSize: "0.875rem",
        textAlign: "center",
    },

    // Contact section
    contactSection: {
        padding: "3rem 0",
        backgroundColor: "white",
    },
    contactWrapper: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        "@media (min-width: 768px)": {
        flexDirection: "row",
        justifyContent: "space-between",
        },
    },
    contactInfo: {
        flex: 1,
        marginBottom: "2rem",
        "@media (min-width: 768px)": {
        marginBottom: 0,
        marginRight: "2rem",
        },
    },
    contactTitle: {
        fontSize: "1.5rem",
        fontWeight: 600,
        marginBottom: "0.5rem",
    },
    contactSubtitle: {
        fontSize: "1rem",
        color: "#9ca3af",
        marginBottom: "1.5rem",
    },
    contactForm: {
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        maxWidth: "400px",
    },
    formGroup: {
        marginBottom: "0.5rem",
    },
    formInput: {
        width: "100%",
        padding: "0.75rem",
        border: "1px solid #e5e7eb",
        borderRadius: "0.375rem",
    },
    formInputFocus: {
        outline: "none",
        borderColor: "#dc2626",
    },
    contactButton: {
        backgroundColor: "#22c55e",
        color: "white",
        border: "none",
        padding: "0.75rem",
        borderRadius: "0.375rem",
        fontWeight: 600,
        cursor: "pointer",
    },
    contactButtonHover: {
        backgroundColor: "#16a34a",
    },
    contactImage: {
        flex: 1,
        display: "flex",
        justifyContent: "center",
    },

    // Footer
    footer: {
        backgroundColor: "#111827",
        color: "white",
        padding: "3rem 0 1.5rem",
    },
    footerContainer: {
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "0 1rem",
    },
    footerLogo: {
        marginBottom: "2rem",
        textAlign: "center",
    },
    footerSlogan: {
        marginTop: "0.5rem",
        fontSize: "0.875rem",
        color: "#9ca3af",
    },
    footerGrid: {
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: "2rem",
        marginBottom: "2rem",
        "@media (min-width: 768px)": {
        gridTemplateColumns: "repeat(3, 1fr)",
        },
    },
    footerTitle: {
        fontSize: "1rem",
        fontWeight: 600,
        marginBottom: "1rem",
    },
    footerLinks: {
        listStyle: "none",
        padding: 0,
        margin: 0,
    },
    footerContact: {
        listStyle: "none",
        padding: 0,
        margin: 0,
    },
    footerLinksItem: {
        marginBottom: "0.5rem",
    },
    footerLink: {
        color: "#9ca3af",
        textDecoration: "none",
        fontSize: "0.875rem",
        transition: "color 0.2s ease",
    },
    footerLinkHover: {
        color: "white",
    },
    contactItem: {
        display: "flex",
        marginBottom: "0.75rem",
        fontSize: "0.875rem",
        color: "#9ca3af",
    },
    contactIcon: {
        marginRight: "0.5rem",
    },
    footerBottom: {
        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
        paddingTop: "1.5rem",
        textAlign: "center",
    },
    copyright: {
        fontSize: "0.75rem",
        color: "#9ca3af",
        marginBottom: "0.5rem",
    },
    license: {
        fontSize: "0.75rem",
        color: "#9ca3af",
        marginBottom: "0.5rem",
    },
    }

     function Home() {
    const [activeAccordion, setActiveAccordion] = useState(null)
    const [hoveredFeature, setHoveredFeature] = useState(null)
    const [hoveredBrand, setHoveredBrand] = useState(null)
    const [hoveredNavLink, setHoveredNavLink] = useState(null)

    // Hàm toggle accordion
    const toggleAccordion = (index) => {
        setActiveAccordion(activeAccordion === index ? null : index)
    }

    return (
        <div style={styles.container}>
        <Head>
            <title>VNAuto - Chuyên trang mua bán ô tô</title>
            <meta name="description" content="Trang web mua bán ô tô mới và cũ uy tín, chất lượng" />
            <link rel="icon" href="/favicon.ico" />
        </Head>

        {/* Header */}
        <header style={styles.header}>
            <div style={styles.headerContainer}>
            <div style={styles.logo}>
                <Image src="/placeholder.svg?height=40&width=120&text=VNAUTO" alt="VNAuto Logo" width={120} height={40} />
            </div>
            <nav style={{ ...styles.nav, display: "flex" }}>
                {["Trang chủ", "Tin tức", "Mua xe", "Bán xe", "Giá xe", "Liên hệ"].map((item, index) => (
                <Link
                    key={index}
                    href="#"
                    style={{
                    ...styles.navLink,
                    ...(hoveredNavLink === index ? styles.navLinkHover : {}),
                    }}
                    onMouseEnter={() => setHoveredNavLink(index)}
                    onMouseLeave={() => setHoveredNavLink(null)}
                >
                    {item}
                </Link>
                ))}
            </nav>
            </div>
        </header>

        <main style={styles.main}>
            {/* Features */}
            <section style={styles.featuresSection}>
            <div style={styles.featuresContainer}>
                <div style={styles.featuresGrid}>
                {[
                    { title: "Tư vấn", description: "Đội ngũ tư vấn chuyên nghiệp" },
                    { title: "Đăng ký lái thử", description: "Trải nghiệm xe trước khi mua" },
                    { title: "Bảo hành", description: "Chính sách bảo hành rõ ràng" },
                ].map((feature, index) => (
                    <div
                    key={index}
                    style={{
                        ...styles.featureItem,
                        ...(hoveredFeature === index ? styles.featureItemHover : {}),
                    }}
                    onMouseEnter={() => setHoveredFeature(index)}
                    onMouseLeave={() => setHoveredFeature(null)}
                    >
                    <div style={styles.featureIcon}>
                        <Image
                        src="/placeholder.svg?height=40&width=40&text=Icon"
                        alt={feature.title}
                        width={40}
                        height={40}
                        />
                    </div>
                    <h3 style={styles.featureTitle}>{feature.title}</h3>
                    <p style={styles.featureDescription}>{feature.description}</p>
                    </div>
                ))}
                </div>
            </div>
            </section>

            {/* FAQ Section */}
            <section style={styles.faqSection}>
            <div style={styles.sectionContainer}>
                <h2 style={styles.sectionTitle}>
                Các câu hỏi thường gặp
                <span
                    style={{
                    ...styles.sectionTitleAfter,
                    display: "block",
                    marginTop: "0.5rem",
                    height: "4px",
                    width: "48px",
                    backgroundColor: "#dc2626",
                    margin: "0.5rem auto 0",
                    }}
                ></span>
                </h2>

                <div style={styles.faqContainer}>
                {faqItems.map((item, index) => (
                    <div
                    key={index}
                    style={{
                        ...styles.faqItem,
                        ...(index === faqItems.length - 1 ? styles.faqItemLast : {}),
                    }}
                    >
                    <div
                        style={{
                        ...styles.faqQuestion,
                        ...(activeAccordion === index ? styles.faqQuestionActive : {}),
                        }}
                        onClick={() => toggleAccordion(index)}
                    >
                        <div style={styles.questionWrapper}>
                        <span style={styles.questionNumber}>{index + 1}.</span>
                        <span>{item.question}</span>
                        </div>
                        <span style={styles.accordionIcon}>{activeAccordion === index ? "−" : "+"}</span>
                    </div>
                    <div
                        style={{
                        ...styles.faqAnswer,
                        ...(activeAccordion === index ? styles.faqAnswerActive : {}),
                        }}
                    >
                        <p style={styles.faqAnswerText}>{item.answer}</p>
                    </div>
                    </div>
                ))}
                </div>
            </div>
            </section>

            {/* Car Brands */}
            <section style={styles.brandsSection}>
            <div style={styles.sectionContainer}>
                <h2 style={styles.sectionTitle}>
                Bảng giá xe các hãng
                <span
                    style={{
                    ...styles.sectionTitleAfter,
                    display: "block",
                    marginTop: "0.5rem",
                    height: "4px",
                    width: "48px",
                    backgroundColor: "#dc2626",
                    margin: "0.5rem auto 0",
                    }}
                ></span>
                </h2>

                <div style={{ ...styles.brandsGrid, gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}>
                {carBrands.map((brand, index) => (
                    <div
                    key={index}
                    style={{
                        ...styles.brandItem,
                        ...(hoveredBrand === index ? styles.brandItemHover : {}),
                    }}
                    onMouseEnter={() => setHoveredBrand(index)}
                    onMouseLeave={() => setHoveredBrand(null)}
                    >
                    <Image
                        src={brand.logo || "/placeholder.svg"}
                        alt={brand.name}
                        width={60}
                        height={60}
                        style={styles.brandLogo}
                    />
                    <span style={styles.brandName}>{brand.name}</span>
                    </div>
                ))}
                </div>
            </div>
            </section>

            {/* Contact Form */}
            <section style={styles.contactSection}>
            <div style={styles.sectionContainer}>
                <div style={styles.contactWrapper}>
                <div style={styles.contactInfo}>
                    <h2 style={styles.contactTitle}>Bạn có câu hỏi về dịch vụ của Chúng tôi?</h2>
                    <p style={styles.contactSubtitle}>Liên hệ với chúng tôi để được tư vấn!</p>

                    <form style={styles.contactForm}>
                    <div style={styles.formGroup}>
                        <input type="text" style={styles.formInput} placeholder="Tên" />
                    </div>
                    <div style={styles.formGroup}>
                        <input type="text" style={styles.formInput} placeholder="Số điện thoại" />
                    </div>
                    <button type="submit" style={styles.contactButton}>
                        YÊU CẦU NGAY
                    </button>
                    </form>
                </div>
                <div style={styles.contactImage}>
                    <Image
                    src="/placeholder.svg?height=300&width=250&text=Tư+Vấn+Viên"
                    alt="Tư vấn viên"
                    width={250}
                    height={300}
                    />
                </div>
                </div>
            </div>
            </section>
        </main>

        {/* Footer */}
        <footer style={styles.footer}>
            <div style={styles.footerContainer}>
            <div style={styles.footerLogo}>
                <Image src="/placeholder.svg?height=40&width=120&text=VNAUTO" alt="VNAuto Logo" width={120} height={40} />
                <p style={styles.footerSlogan}>Chuyên mua bán xe ô tô cũ mới uy tín</p>
            </div>

            <div style={styles.footerGrid}>
                <div>
                <h3 style={styles.footerTitle}>VỀ CHÚNG TÔI</h3>
                <ul style={styles.footerLinks}>
                    {["Giới thiệu", "Tuyển dụng", "Liên hệ", "Chính sách bảo mật"].map((item, index) => (
                    <li key={index} style={styles.footerLinksItem}>
                        <Link href="#" style={styles.footerLink}>
                        {item}
                        </Link>
                    </li>
                    ))}
                </ul>
                </div>

                <div>
                <h3 style={styles.footerTitle}>DỊCH VỤ</h3>
                <ul style={styles.footerLinks}>
                    {["Mua bán xe", "Tư vấn tài chính", "Bảo hiểm ô tô", "Đăng ký lái thử"].map((item, index) => (
                    <li key={index} style={styles.footerLinksItem}>
                        <Link href="#" style={styles.footerLink}>
                        {item}
                        </Link>
                    </li>
                    ))}
                </ul>
                </div>

                <div>
                <h3 style={styles.footerTitle}>THÔNG TIN LIÊN HỆ</h3>
                <ul style={styles.footerContact}>
                    <li style={styles.contactItem}>
                    <span style={styles.contactIcon}>📍</span>
                    <span>123 Đường ABC, Quận XYZ, TP. Hồ Chí Minh</span>
                    </li>
                    <li style={styles.contactItem}>
                    <span style={styles.contactIcon}>📞</span>
                    <span>Hotline: 0908 66 77 88</span>
                    </li>
                    <li style={styles.contactItem}>
                    <span style={styles.contactIcon}>✉️</span>
                    <span>Email: info@vnauto.vn</span>
                    </li>
                </ul>
                </div>
            </div>

            <div style={styles.footerBottom}>
                <p style={styles.copyright}>© 2023 VNAUTO - Chuyên trang mua bán ô tô</p>
                <p style={styles.license}>Giấy phép kinh doanh số: 0123456789 do Sở KH-ĐT TP.HCM cấp ngày 01/01/2023</p>
            </div>
            </div>
        </footer>
        </div>
    )
    };
}


export default gd;
