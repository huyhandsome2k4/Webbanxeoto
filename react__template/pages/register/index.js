import React, { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

import { StyleClass } from 'primereact/styleclass';
import { Ripple } from 'primereact/ripple';
import { Divider } from 'primereact/divider';
import AppConfig from '../../layout/AppConfig';
import { LayoutContext } from '../../layout/context/layoutcontext';
import { classNames } from 'primereact/utils';

const SignUpPage = () => {
  const [tenTaiKhoan, setTenTaiKhoan] = useState('');  // Thay 'username' thành 'tenTaiKhoan'
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');  // Mặc định là user
  const [hoTen, setHoTen] = useState('');  // Thêm họ tên
  const [ngaySinh, setNgaySinh] = useState('');  // Thêm ngày sinh
  const [diaChi, setDiaChi] = useState('');  // Thêm địa chỉ
  const [soDienThoai, setSoDienThoai] = useState('');  // Thêm state cho số điện thoại

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  // Hàm xử lý khi người dùng submit form
  const handleSignUp = async (e) => {
    e.preventDefault();

    if (!tenTaiKhoan || !password || !email || !hoTen || !ngaySinh || !diaChi || !soDienThoai) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    setLoading(true); // Bắt đầu loading

    try {
      // Gửi request đăng ký tới backend
      const response = await axios.post('http://localhost:5000/taikhoan/register', {
        ten_tai_khoan: tenTaiKhoan,  // Gửi đúng tham số 'ten_tai_khoan'
        mat_khau: password,         // Gửi đúng tham số 'mat_khau'
        email,
        quyen_truy_cap: role,       // Gửi quyền truy cập (user/admin)
        ho_ten: hoTen,              // Gửi họ tên
        ngay_sinh: ngaySinh,        // Gửi ngày sinh
        dia_chi: diaChi,            // Gửi địa chỉ
        so_dien_thoai: soDienThoai  // Gửi số điện thoại khi đăng ký

      });

      // Chuyển hướng đến trang đăng nhập sau khi đăng ký thành công
      router.push('/login');

    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false); // Kết thúc loading
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-form">
        <h2>Sign Up</h2>
        {error && <p className="error-message">{error}</p>}
        
        <form onSubmit={handleSignUp}>
          <div>
            <label>Username</label>
            <input 
              type="text" 
              value={tenTaiKhoan}  // Cập nhật tên tài khoản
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

          <div>
            <label>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="Email" 
              required
            />
          </div>

          <div>
            <label>Full Name</label>
            <input 
              type="text" 
              value={hoTen} 
              onChange={(e) => setHoTen(e.target.value)} 
              placeholder="Full Name" 
              required
            />
          </div>

          <div>
            <label>Date of Birth</label>
            <input 
              type="date" 
              value={ngaySinh} 
              onChange={(e) => setNgaySinh(e.target.value)} 
              placeholder="Date of Birth" 
              required
            />
          </div>

          <div>
            <label>Address</label>
            <input 
              type="text" 
              value={diaChi} 
              onChange={(e) => setDiaChi(e.target.value)} 
              placeholder="Address" 
              required
            />
          </div>
          <div>
            <label>Phone Number</label>
            <input 
              type="text" 
              value={soDienThoai}  // Cập nhật giá trị số điện thoại
              onChange={(e) => setSoDienThoai(e.target.value)} 
              placeholder="Phone Number" 
              required
            />
          </div>

          <div>
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Đang đăng ký...' : 'Sign Up'}
          </button>
        </form>

        <p>or, <a href="/login">log in</a></p>
      </div>
    </div>
  );
};

SignUpPage.getLayout = function getLayout(page) {
  return (
      <React.Fragment>
          {page}
          <AppConfig simple />
      </React.Fragment>
  );
};

export default SignUpPage;
