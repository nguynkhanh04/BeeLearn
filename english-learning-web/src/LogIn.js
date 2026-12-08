import React, { useState } from 'react';
import { FiUser, FiLock, FiShield } from 'react-icons/fi';
import beeLogo from './assets/beelearnlogo.png';



const LogIn = ({ onLoginSuccess, showAlert }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ fullName: '', phone: '', password: '', parentPin: '' });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isLogin ? 'http://localhost:5000/api/login' : 'http://localhost:5000/api/register';
    const bodyData = isLogin 
      ? { phone: formData.phone, password: formData.password }
      : { 
          student_name: formData.fullName, 
          phone: formData.phone, 
          password: formData.password, 
          parent_pin: formData.parentPin 
        };
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });
      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          onLoginSuccess(data.user);
        } else {
          showAlert("Tạo tài khoản thành công!", "Tài khoản của bạn đã được tạo thành công. Vui lòng đăng nhập để tiếp tục.");
          setIsLogin(true);
          setFormData({ fullName: '', phone: '', password: '', parentPin: '' });
        }
      } else {
        showAlert("Lỗi", data.message || "Lỗi! Mỗi số điện thoại chỉ được dùng cho 1 tài khoản");
      }
    } catch (err) {
      showAlert("Lỗi", "Chưa bật Server Backend, check lại terminal node server.js");
    }
  };

  

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* Logo Section */}
        <div style={styles.imagePlaceholder}>
  <img 
    src={beeLogo} 
    alt="Bee Learn Logo" 
    style={styles.logoImg} 
  />
</div>

        <h2 style={styles.title}>
          {isLogin ? "BEE LEARN" : "BEE LEARN"}
        </h2>
        <p style={styles.subtitle}>
          {isLogin ? "Sẵn sàng cho một hành trình mới!" : "Tạo tài khoản để bắt đầu khám phá!"}
        </p>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Họ và tên học sinh</label>
              <input 
                name="fullName" 
                placeholder="Nguyễn Văn Bee" 
                style={styles.input} 
                onChange={handleChange} 
                value={formData.fullName} 
                required 
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Số điện thoại</label>
            <div style={styles.inputWrapper}>
              <FiUser style={styles.icon} />
              <input 
                name="phone" 
                placeholder="Nhập số điện thoại" 
                style={styles.inputWithIcon} 
                onChange={handleChange} 
                value={formData.phone} 
                required 
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mật khẩu</label>
            <div style={styles.inputWrapper}>
              <FiLock style={styles.icon} />
              <input 
                name="password" 
                type="password" 
                placeholder="Nhập mật khẩu" 
                style={styles.inputWithIcon} 
                onChange={handleChange} 
                value={formData.password} 
                required 
              />
            </div>
          </div>

          {!isLogin && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Mã PIN Phụ huynh (Bảo mật)</label>
              <div style={styles.inputWrapper}>
                <FiShield style={styles.icon} />
                <input 
                  name="parentPin" 
                  type="password" 
                  maxLength="4" 
                  placeholder="Nhập mã PIN 4 số" 
                  style={styles.inputWithIcon} 
                  onChange={handleChange} 
                  value={formData.parentPin} 
                  required 
                />
              </div>
            </div>
          )}

          <button 
            type="submit" 
            style={styles.button}
            onMouseOver={(e) => e.target.style.backgroundColor = '#1E88E5'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#42A5F5'}
          >
            {isLogin ? "BẮT ĐẦU NGAY!" : "ĐĂNG KÝ TÀI KHOẢN"}
          </button>
        </form>
        
        {isLogin && (
          <p style={styles.forgotPass} onClick={() => showAlert("Quên mật khẩu?", "Vui lòng liên hệ hotline để lấy lại mật khẩu: 012345678")}>
            Quên mật khẩu?
          </p>
        )}

        <div style={styles.divider}></div>

        <p style={styles.signupText}>
          {isLogin ? "Bạn chưa có tài khoản? " : "Đã có tài khoản? "}
          <span 
            style={styles.link} 
            onClick={() => {
              setIsLogin(!isLogin);
              setFormData({ fullName: '', phone: '', password: '', parentPin: '' });
            }}
          >
            {isLogin ? "Đăng ký ngay!" : "Đăng nhập ngay!"}
          </span>
        </p>

        <p style={styles.footerText}>🍯 Learning is a sweet adventure! 🍯</p>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#E3F2FD',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
  },
  card: { 
    background: 'white', 
    padding: '40px', 
    borderRadius: '40px', 
    width: '400px', 
    textAlign: 'center', 
    boxShadow: '0 30px 60px rgba(25, 118, 210, 0.15)',
    margin: '20px' 
  },
  imagePlaceholder: { marginBottom: '20px' },
  logoImg: { width: '80px', height: '80px', objectFit: 'contain' },
  title: { color: '#1E88E5', fontSize: '26px', fontWeight: 'bold', marginBottom: '8px', letterSpacing: '1px' },
  subtitle: { color: '#90A4AE', fontSize: '14px', marginBottom: '30px' },
  form: { textAlign: 'left' },
  inputGroup: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#546E7A', marginBottom: '8px' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  icon: { position: 'absolute', left: '15px', color: '#90A4AE', fontSize: '18px' },
  inputWithIcon: { width: '100%', padding: '15px 15px 15px 45px', borderRadius: '18px', border: '1.5px solid #E1F5FE', outline: 'none', backgroundColor: '#F8FBFF', transition: '0.3s', boxSizing: 'border-box' },
  input: { width: '100%', padding: '15px', borderRadius: '18px', border: '1.5px solid #E1F5FE', outline: 'none', backgroundColor: '#F8FBFF', transition: '0.3s', boxSizing: 'border-box' },
  button: { width: '100%', padding: '18px', backgroundColor: '#42A5F5', color: 'white', border: 'none', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px', marginTop: '10px', boxShadow: '0 10px 20px rgba(66, 165, 245, 0.3)', transition: '0.3s' },
  forgotPass: { fontSize: '12px', color: '#90A4AE', marginTop: '15px', cursor: 'pointer', textDecoration: 'underline' },
  divider: { height: '1px', backgroundColor: '#ECEFF1', margin: '25px 0' },
  signupText: { fontSize: '14px', color: '#546E7A' },
  link: { color: '#1E88E5', fontWeight: 'bold', cursor: 'pointer' },
  footerText: { fontSize: '12px', color: '#BBDEFB', marginTop: '20px', fontWeight: 'bold' }
};

export default LogIn;