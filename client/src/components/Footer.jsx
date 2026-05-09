import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTwitter } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer style={styles.footer}>
            <div style={styles.container}>
                {/* Logo + mô tả */}
                <div>
                    <h3 style={styles.logo}>Viettravel</h3>
                    <p style={styles.text}>
                        Khám phá thế giới cùng chúng tôi, mang đến cho bạn những hành trình tuyệt vời và dịch vụ chất
                        lượng.
                    </p>

                    {/* Social */}
                    <div style={styles.social}>
                        <a href="https://www.facebook.com/vietravel" style={styles.icon}>
                            <FaFacebookF />
                        </a>
                        <a href="https://www.instagram.com/vietravel?igsh=ZHFmY2JtNmZoazg4" style={styles.icon}>
                            <FaInstagram />
                        </a>
                        <a href="#" style={styles.icon}>
                            <FaTwitter />
                        </a>
                    </div>
                </div>

                {/* Liên hệ */}
                <div>
                    <h4 style={styles.title}>Thông tin liên hệ</h4>
                    <p style={styles.text}>📍 Số 91 cầu Diễn, Phúc Diễn, Bắc Từ Liêm, Hà Nội</p>
                    <p style={styles.text}>📞 1800 646 888</p>
                    <p style={styles.text}>✉ info@travel.com</p>
                    <p style={styles.text}>⏰ 08:00 - 22:00</p>
                </div>

                {/* Điểm đến */}
                <div>
                    <h4 style={styles.title}>Điểm đến phổ biến</h4>
                    {/* Thẻ div bao quanh 2 cột */}
                    <div style={{ display: 'flex', gap: '40px' }}>
                        {/* Cột 1 */}
                        <div>
                            <p style={styles.link}>Đà Nẵng</p>
                            <p style={styles.link}>Nha Trang</p>
                            <p style={styles.link}>Phú Quốc</p>
                            <p style={styles.link}>Sapa</p>
                        </div>

                        {/* Cột 2 */}
                        <div>
                            <p style={styles.link}>Mỹ</p>
                            <p style={styles.link}>Trung Quốc</p>
                            <p style={styles.link}>Hàn Quốc</p>
                            <p style={styles.link}>Nhật Bản</p>
                        </div>
                    </div>
                </div>

                {/* Newsletter */}

                <div>
                    <h4 style={{ color: '#fff', marginBottom: '10px' }}>Nhận ưu đãi</h4>

                    <p style={{ color: '#b9c6d3', fontSize: '14px' }}>Nhập email để nhận tour giảm giá mới nhất.</p>

                    <div
                        style={{
                            display: 'flex',
                            marginTop: '10px',
                            gap: '20px', // khoảng cách giữa 2 ô
                        }}
                    >
                        <input
                            type="email"
                            placeholder="Email của bạn"
                            style={{
                                padding: '8px 10px',
                                border: 'none',
                                outline: 'none',
                                background: '#fff',
                                width: '180px',
                                borderRadius: '4px',
                                color: '#000', // chữ nhập vào đậm
                            }}
                        />

                        <Link
                            to="/contact"
                            style={{
                                background: '#ff7a00',
                                color: '#fff',
                                padding: '3px 7px', // giảm chiều cao nút
                                textDecoration: 'none',
                                borderRadius: '4px',
                                fontWeight: '500',
                            }}
                        >
                            Đăng ký
                        </Link>
                    </div>
                </div>
            </div>

            <div style={styles.bottom}>© 2026 Viettravel. All rights reserved.</div>
        </footer>
    );
};

const styles = {
    footer: {
        background: '#111827',
        color: '#e5e7eb',
        marginTop: '80px',
    },

    container: {
        maxWidth: '1200px',
        margin: 'auto',
        padding: '50px 20px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))',
        gap: '40px',
    },

    logo: {
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '15px',
    },

    title: {
        fontSize: '16px',
        marginBottom: '15px',
    },

    text: {
        fontSize: '14px',
        marginBottom: '8px',
        color: '#9ca3af',
    },

    link: {
        fontSize: '14px',
        marginBottom: '8px',
        cursor: 'pointer',
        color: '#d1d5db',
    },

    social: {
        display: 'flex',
        gap: '10px',
        marginTop: '15px',
    },

    icon: {
        width: '35px',
        height: '35px',
        background: '#1f2937',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        color: 'white',
        textDecoration: 'none',
    },

    inputGroup: {
        display: 'flex',
        marginTop: '10px',
    },

    input: {
        flex: 1,
        padding: '8px',
        border: 'none',
        outline: 'none',
    },

    button: {
        padding: '8px 12px',
        background: '#f97316',
        border: 'none',
        color: 'white',
        cursor: 'pointer',
    },

    bottom: {
        borderTop: '1px solid #374151',
        textAlign: 'center',
        padding: '15px',
        fontSize: '13px',
        color: '#9ca3af',
    },
};

export default Footer;
