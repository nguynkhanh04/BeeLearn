import React, { useState } from 'react';
import { FiHome, FiUser, FiChevronLeft, FiChevronRight, FiLock, FiLogOut } from 'react-icons/fi';
import { MdOutlineLocalLibrary, MdOutlineVideogameAsset } from 'react-icons/md';
import NavItem from './NavItem';
import beeLogo from '../assets/beelearnlogo.png';

const Sidebar = ({ isExpanded, setIsExpanded, user, activeTab, selectedGradeId, onTabChange, resetToHome, setStep, showAlert }) => {
  // ⚡ CÁC STATE QUẢN LÝ POP-UP MÃ PIN TỰ CHẾ NGAY TRÊN SIDEBAR
  const [showSidebarPinModal, setShowSidebarPinModal] = useState(false);
  const [sidebarPinInput, setSidebarPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // ⚡ SỬA TẠI ĐÂY: Hàm kích hoạt mở Modal PIN phẳng, xóa bỏ hoàn toàn window.prompt cũ
  const handleParentAccess = () => {
    setSidebarPinInput('');
    setErrorMsg(''); // Xóa thông báo lỗi của lần nhập sai trước đó (nếu có)
    setShowSidebarPinModal(true);
  };

  const handleVerifySidebarPin = () => {
    if (user && String(sidebarPinInput) === String(user.parent_pin)) {
      setShowSidebarPinModal(false);
      setErrorMsg('');
      onTabChange('parent'); 
    } else {
      // 💥 THAY ALERT BẰNG VIỆC SET CHỮ BÁO LỖI MÀU ĐỎ
      setErrorMsg("Mã PIN chưa chính xác, ba mẹ kiểm tra lại nhé!");
      setSidebarPinInput(''); // Reset lại ô input cho ba mẹ nhập lại
    }
  };

  return (
    <div style={{ ...sidebarStyles.sidebar, width: isExpanded ? '260px' : '90px' }}>
      <div style={sidebarStyles.logoSection}>
        <img src={beeLogo} alt="Logo" style={sidebarStyles.logoImg} />
        {isExpanded && <span style={sidebarStyles.logoText}>BEE LEARN</span>}
      </div>

      {/* KHỐI USER CHO HỌC SINH */}
      {isExpanded && (
  <div style={sidebarStyles.sidebarUserInfo}>
    <div style={sidebarStyles.userAvatar}>
      {/* ⚡ ĐỔI TỪ TEXT SANG ẢNH NẾU CÓ */}
      {user?.avatar_url ? (
        <img 
          src={`http://localhost:5000${user.avatar_url}?t=${Date.now()}`} 
          alt="Avatar" 
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} 
        />
      ) : (
        <span style={sidebarStyles.avatarChar}>
          {user?.student_name?.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
    <div style={sidebarStyles.userTextContent}>
      <p style={sidebarStyles.helloText}>Xin chào,</p>
      <p style={sidebarStyles.usernameText}>{user?.student_name || ''}</p>
    </div>
  </div>
)}

      <div style={sidebarStyles.navIcons}>
        <NavItem 
          icon={<FiHome size={22}/>} 
          label="Trang chủ" 
          active={!activeTab && !selectedGradeId} 
          isExpanded={isExpanded} 
          onClick={resetToHome} 
        />
        
        <NavItem 
          icon={<MdOutlineVideogameAsset size={24}/>} 
          label="Trò chơi" 
          active={activeTab === 'game'} 
          isExpanded={isExpanded} 
          onClick={() => {
            if (selectedGradeId) {
              onTabChange('game');
            } else {
              showAlert(
                "Nhắc nhở", 
                "Bạn vui lòng lựa chọn cấp lớp học ở màn hình Trang chủ trước khi tham gia trò chơi nhé!", 
                "warning"
              );
            }
          }} 
        />

        <NavItem 
          icon={<MdOutlineLocalLibrary size={22}/>} 
          label="Từ mới" isExpanded={isExpanded}
          active={activeTab === 'tu-moi'}      
          onClick={() => onTabChange('tu-moi')} 
        />
        
        <NavItem 
          icon={<FiUser size={22}/>} 
          label="Hồ sơ" 
          active={activeTab === 'profile'} 
          isExpanded={isExpanded} 
          onClick={() => onTabChange('profile')} 
        />

        {/* MỤC XEM BÁO CÁO PHỤ HUYNH */}
        <NavItem 
          icon={<FiLock size={22}/>} 
          label="Phụ huynh" 
          active={activeTab === 'parent'}
          isExpanded={isExpanded} 
          onClick={handleParentAccess}
          style={{ color: '#FFC107' }} 
        />
      </div>

      {/* NÚT ĐĂNG XUẤT HỆ THỐNG */}
      <div style={{ padding: '0 10px', marginBottom: '10px' }}>
        <NavItem 
          icon={<FiLogOut size={20} color="#FFCDD2" />} 
          label="Đăng xuất" 
          isExpanded={isExpanded} 
          onClick={() => {
            showAlert(
              "Đăng xuất", 
              "Bạn có chắc chắn muốn đăng xuất khỏi hệ thống không?", 
              "warning", 
              () => setStep('auth'), 
              true 
            );
          }} 
          style={{ color: '#FFCDD2' }}
        />
      </div>

      <button onClick={() => setIsExpanded(!isExpanded)} style={sidebarStyles.toggleBtn}>
        {isExpanded ? <FiChevronLeft /> : <FiChevronRight />}
      </button>

      {/* ⚡ HỘP THOẠI POP-UP NHẬP MÃ PIN PHỤ HUYNH TỰ CHẾ TRÊN SIDEBAR */}
      {showSidebarPinModal && (
        <div style={sidebarModalStyles.overlay}>
          <div style={sidebarModalStyles.modalBox}>
            <h3 style={sidebarModalStyles.modalTitle}>🔒 Xác thực quyền phụ huynh</h3>
            <p style={sidebarModalStyles.modalSubText}>Vui lòng nhập mã PIN để mở xem báo cáo:</p>
            
            <input 
              type="password" 
              maxLength={4} 
              placeholder="••••"
              value={sidebarPinInput}
              onChange={(e) => setSidebarPinInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVerifySidebarPin()} 
              style={sidebarModalStyles.pinInput}
              autoFocus
            />

            {errorMsg && (
              <p style={{ color: '#E53935', fontSize: '13px', fontWeight: 'bold', margin: '-15px 0 20px 0' }}>
                {errorMsg}
              </p>
            )}

            <div style={sidebarModalStyles.btnRow}>
              <button 
                onClick={() => setShowSidebarPinModal(false)} 
                style={{ ...sidebarModalStyles.btn, backgroundColor: '#ECEFF1', color: '#546E7A' }}
              >
                HỦY BỎ
              </button>
              <button 
                onClick={handleVerifySidebarPin} 
                style={{ ...sidebarModalStyles.btn, backgroundColor: '#4CAF50', color: 'white' }}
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

// --- BỘ STYLE CSS CHO DIALOG PIN TRÊN SIDEBAR ---
const sidebarModalStyles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(38, 50, 56, 0.5)',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    zIndex: 99999, 
    backdropFilter: 'blur(5px)'
  },
  modalBox: {
    backgroundColor: 'white', padding: '35px 30px', borderRadius: '24px',
    width: '360px', textAlign: 'center',
    boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
  },
  modalTitle: { margin: '0 0 10px 0', color: '#1A237E', fontSize: '20px', fontWeight: 'bold' },
  modalSubText: { color: '#78909C', fontSize: '14px', margin: '0 0 25px 0', fontWeight: '500' },
  pinInput: {
    width: '160px', height: '50px', fontSize: '26px', textAlign: 'center',
    letterSpacing: '8px', borderRadius: '15px', border: '2px solid #CFD8DC',
    backgroundColor: '#F8FBFF', color: '#1A237E', fontWeight: 'bold',
    outline: 'none', marginBottom: '25px'
  },
  btnRow: { display: 'flex', gap: '15px', justifyContent: 'center' },
  btn: {
    flex: 1, height: '45px', border: 'none', borderRadius: '12px',
    fontWeight: 'bold', fontSize: '14px', cursor: 'pointer'
  }
};

const sidebarStyles = {
  sidebar: { backgroundColor: '#1976D2', display: 'flex', flexDirection: 'column', padding: '20px 0', position: 'relative', zIndex: 10, transition: 'width 0.3s', height: '100vh', boxSizing: 'border-box' },
  logoSection: { display: 'flex', alignItems: 'center', padding: '0 20px', marginBottom: '20px', gap: '15px' },
  logoImg: { width: '45px', height: '45px' },
  logoText: { color: 'white', fontWeight: 'bold', fontSize: '18px' },
  sidebarUserInfo: { margin: '0 15px 25px 15px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' },
  userAvatar: { width: '35px', height: '35px', backgroundColor: '#FFC107', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#1976D2', fontSize: '18px' },
  userTextContent: { display: 'flex', flexDirection: 'column' },
  helloText: { color: '#BBDEFB', fontSize: '11px', margin: 0 },
  usernameText: { color: 'white', fontSize: '14px', fontWeight: 'bold', margin: 0, maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis' },
  navIcons: { flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' },
  toggleBtn: { position: 'absolute', right: '-15px', top: '15px', width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#1976D2', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

export default Sidebar;