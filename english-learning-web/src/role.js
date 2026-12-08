import React, { useState } from 'react';
import { FiUser, FiLock } from 'react-icons/fi';
import { LuBird } from 'react-icons/lu'; 

const RoleSelection = ({ user, setStep }) => {
  // ⚡ CÁC STATE QUẢN LÝ POP-UP MODAL MÃ PIN
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState(''); // 💥 STATE MỚI ĐỂ LƯU DÒNG NHẮC NHỞ MÀU ĐỎ

  // Hàm kích hoạt khi bấm vào thẻ Phụ huynh
  const handleParentClick = () => {
    setPinInput('');      // Reset ô nhập về trống rỗng
    setErrorMsg('');     // Xóa thông báo lỗi cũ
    setShowPinModal(true); // Bật hộp thoại modal lên
  };

  // Hàm xử lý kiểm tra mã PIN khi bấm xác nhận
  const handleVerifyPin = () => {
    // Ép kiểu chuỗi để so sánh chính xác tuyệt đối
    if (user && String(pinInput) === String(user.parent_pin)) {
      setShowPinModal(false);
      setErrorMsg('');
      setStep('parent-dashboard'); 
    } else {
      // 💥 THAY ALERT BẰNG DÒNG NHẮC NHỞ ĐỎ DƯỚI INPUT
      setErrorMsg("Mã PIN chưa chính xác, vui lòng kiểm tra lại!");
      setPinInput('');
    }
  };

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.title}>Lựa chọn vai trò</h1>
      <div style={styles.cardContainer}>
        
        {/* THẺ HỌC SINH */}
        <div 
          style={styles.roleCard} 
          onClick={() => setStep('student-home')}
          onMouseEnter={(e) => Object.assign(e.currentTarget.style, styles.roleCardHover)}
          onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.roleCard)}
        >
          <div style={{...styles.iconCircle, backgroundColor: '#E3F2FD'}}>
            <LuBird size={60} color="#1976D2" />
          </div>
          <h2 style={styles.roleText}>Học sinh</h2>
          <p style={styles.subText}>Vào học ngay thôi!</p>
        </div>

        {/* THẺ PHỤ HUYNH */}
        <div 
          style={styles.roleCard} 
          onClick={handleParentClick} 
          onMouseEnter={(e) => Object.assign(e.currentTarget.style, styles.roleCardHover)}
          onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.roleCard)}
        >
          <div style={{...styles.iconCircle, backgroundColor: '#F5F5F5', position: 'relative'}}>
            <FiUser size={60} color="#3F51B5" />
            <div style={styles.lockBadge}>
              <FiLock size={16} color="white" />
            </div>
          </div>
          <h2 style={styles.roleText}>Phụ huynh</h2>
          <p style={styles.subText}>Nhập mã PIN 🔒</p>
        </div>
      </div>

      {/* ⚡ HỘP THOẠI POP-UP MODAL NHẬP MÃ PIN THIẾT KẾ PHẲNG SIÊU ĐẸP */}
      {showPinModal && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.modalBox}>
            <h3 style={modalStyles.modalTitle}>🔒 Xác thực quyền truy cập</h3>
            <p style={modalStyles.modalSubText}>Vui lòng nhập mã PIN phụ huynh để mở báo cáo:</p>
            
            <input 
              type="password" 
              maxLength={4} 
              placeholder="••••"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (errorMsg) setErrorMsg(''); // Đang gõ lại thì ẩn chữ đỏ đi
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleVerifyPin()} 
              style={modalStyles.pinInput}
              autoFocus
            />

            {/* 💥 DÒNG CHỮ NHẮC NHỞ MÀU ĐỎ KHI GÕ SAI PIN */}
            {errorMsg && (
              <p style={{ color: '#E53935', fontSize: '13px', fontWeight: 'bold', margin: '-15px 0 20px 0' }}>
                {errorMsg}
              </p>
            )}

            <div style={modalStyles.btnRow}>
              <button 
                onClick={() => setShowPinModal(false)} 
                style={{...modalStyles.btn, backgroundColor: '#ECEFF1', color: '#546E7A'}}
              >
                HỦY BỎ
              </button>
              <button 
                onClick={handleVerifyPin} 
                style={{...modalStyles.btn, backgroundColor: '#4CAF50', color: 'white'}}
              >
                XÁC NHẬN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- BỘ STYLE CSS (GIỮ NGUYÊN) ---
const styles = {
  wrapper: { height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FBFF' },
  title: { color: '#1A237E', fontSize: '32px', marginBottom: '40px', fontWeight: 'bold', letterSpacing: '1px' },
  cardContainer: { display: 'flex', gap: '40px' },
  roleCard: { 
    width: '280px', height: '350px', background: 'white', borderRadius: '40px', 
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
    cursor: 'pointer', boxShadow: '0 15px 45px rgba(0,0,0,0.05)', transition: '0.3s',
    border: '2px solid transparent'
  },
  roleCardHover: { transform: 'translateY(-10px)', border: '2px solid #1E88E5' }, 
  iconCircle: { width: '130px', height: '130px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' },
  roleText: { color: '#1A237E', fontSize: '24px', fontWeight: 'bold', margin: '0 0 10px 0' },
  subText: { color: '#90A4AE', fontSize: '14px', margin: 0 },
  lockBadge: {
    position: 'absolute', bottom: '5px', right: '5px', width: '32px', height: '32px',
    backgroundColor: '#FF7043', borderRadius: '50%', display: 'flex', alignItems: 'center',
    justifyContent: 'center', border: '3px solid white', boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
  }
};

const modalStyles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(38, 50, 56, 0.5)', 
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(5px)' 
  },
  modalBox: {
    backgroundColor: 'white', padding: '35px 30px', borderRadius: '24px',
    width: '360px', textAlign: 'center',
    boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
  },
  modalTitle: { margin: '0 0 10px 0', color: '#1A237E', fontSize: '20px', fontWeight: 'bold' },
  modalSubText: { color: '#78909C', fontSize: '14px', margin: '0 0 25px 0', fontWeight: '500' },
  pinInput: {
    width: '160px', height: '50px', fontSize: '26px', textAlign: 'center',
    letterSpacing: '8px', borderRadius: '15px', border: '2px solid #CFD8DC',
    backgroundColor: '#F8FBFF', color: '#1A237E', fontWeight: 'bold',
    outline: 'none', marginBottom: '25px', transition: '0.2s'
  },
  btnRow: { display: 'flex', gap: '15px', justifyContent: 'center' },
  btn: {
    flex: 1, height: '45px', border: 'none', borderRadius: '12px',
    fontWeight: 'bold', fontSize: '14px', cursor: 'pointer'
  }
};

export default RoleSelection;