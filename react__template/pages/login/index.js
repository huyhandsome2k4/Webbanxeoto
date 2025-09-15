import React, { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import AppConfig from '../../layout/AppConfig';

const LoginPage = () => {
    const [tenTaiKhoan, setTenTaiKhoan] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!tenTaiKhoan || !password) {
            setError('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);

        try {
            // Gửi yêu cầu đăng nhập
            const response = await axios.post('http://localhost:5000/taikhoan/login', {
                ten_tai_khoan: tenTaiKhoan,  // Gửi đúng tham số 'ten_tai_khoan'
                mat_khau: password           // Gửi đúng tham số 'mat_khau'
            });

            // Kiểm tra và lấy thông tin từ response
            if (response.data && response.data.token) {
                // Lưu thông tin vào localStorage
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('ma_tai_khoan', response.data.ma_tai_khoan); // Lưu ma_tai_khoan
                localStorage.setItem('ten_tai_khoan', response.data.ten_tai_khoan);
                const role = response.data.role;  // Lấy 'role' từ backend
                localStorage.setItem('quyen_truy_cap', role);
                
                // Chuyển hướng theo role
                if (role === 'admin') {
                    router.push('/');  // Nếu là admin, chuyển hướng đến trang chủ
                } else {
                    router.push('/trangchu');  // Nếu là user, chuyển hướng đến trang chính của người dùng
                }
            } else {
                setError('Đăng nhập thất bại, vui lòng thử lại!');
            }

        } catch (err) {
            setError(err.response?.data?.message || 'Đăng nhập thất bại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup-container">
            <div className="signup-form">
                <h2>Login</h2>
                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleLogin}>
                    <div>
                        <label>Username</label>
                        <input
                            type="text"
                            value={tenTaiKhoan}
                            onChange={(e) => setTenTaiKhoan(e.target.value)}
                            placeholder="Username"
                            required
                        />
                    </div>

                    <div>
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Đang đăng nhập...' : 'Login'}
                    </button>
                </form>

                <p>or, <a href="/register">sign up</a></p>
            </div>
        </div>
    );
};

LoginPage.getLayout = function getLayout(page) {
    return (
        <>
            {page}
            <AppConfig simple />
        </>
    );
};

export default LoginPage;
