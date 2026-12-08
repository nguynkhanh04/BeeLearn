import React from 'react';
import { FiHome, FiTrendingUp, FiChevronLeft, FiChevronRight, FiLogOut } from 'react-icons/fi';

const ParentSidebar = ({ isExpanded, setIsExpanded, activeTab, setActiveTab, user, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Bảng điều khiển', icon: <FiHome size={22} /> },
    { id: 'progress', label: 'Tiến độ học tập', icon: <FiTrendingUp size={22} /> },
  ];

  return (
    <div style={{ ...s.sidebar, width: isExpanded ? '260px' : '90px' }}>
      <div style={s.logoSection}>
        <div style={s.logoIcon}>🐝</div>
        {isExpanded && (
          <div>
            <h3 style={s.logoText}>Bee Learning</h3>
            <p style={s.logoSub}>Phụ huynh</p>
          </div>
        )}
      </div>

      <nav style={s.nav}>
        {menuItems.map(item => (
          <div
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              ...s.navItem,
              backgroundColor: activeTab === item.id ? '#E3F2FD' : 'transparent',
              color: activeTab === item.id ? '#1976D2' : '#607D8B',
              justifyContent: isExpanded ? 'flex-start' : 'center'
            }}
          >
            {item.icon}
            {isExpanded && <span style={{marginLeft: '12px', fontWeight: '600'}}>{item.label}</span>}
          </div>
        ))}
      </nav>

      {/* Nút đăng xuất của phụ huynh */}
      <div style={{ padding: '10px 0' }}>
        <div onClick={onLogout} style={{...s.navItem, color: '#D32F2F', justifyContent: isExpanded ? 'flex-start' : 'center'}}>
          <FiLogOut size={22} />
          {isExpanded && <span style={{marginLeft: '12px', fontWeight: '600'}}>Đăng xuất</span>}
        </div>
      </div>

      {/* Nút co giãn */}
      <button onClick={() => setIsExpanded(!isExpanded)} style={s.toggleBtn}>
        {isExpanded ? <FiChevronLeft /> : <FiChevronRight />}
      </button>

      {/* User Card */}
      {isExpanded && (
        <div style={s.userCard}>
          <div style={s.avatar}>{user?.student_name?.[0] || 'P'}</div>
          <div>
            <p style={s.userName}>{user?.student_name || 'Phụ huynh'}</p>
            <p style={s.userRole}>Bee Learning</p>
          </div>
        </div>
      )}
    </div>
  );
};


const s = {
  sidebar: { 
    // Xóathuộc tính width cứng ở đây vì chúng ta đã inline style width theo state
    height: '100vh', 
    backgroundColor: 'white', 
    borderRight: '1px solid #ECEFF1', 
    display: 'flex', 
    flexDirection: 'column', 
    padding: '20px 10px', 
    
    // CỐ ĐỊNH VỊ TRÍ
    position: 'fixed', 
    top: 0,
    left: 0,
    zIndex: 9999,
    
    // Giúp co giãn mượt mà
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxSizing: 'border-box' // CỰC QUAN TRỌNG: để padding không làm sai lệch kích thước width
  },

  logoSection: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', padding: '0 10px', height: '50px' },
  logoIcon: { fontSize: '30px' },
  logoText: { margin: 0, fontSize: '18px', color: '#1A237E' },
  logoSub: { margin: 0, fontSize: '12px', color: '#90A4AE' },
  nav: { flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', padding: '12px 15px', borderRadius: '12px', marginBottom: '8px', cursor: 'pointer', transition: '0.3s' },
  userCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '15px', backgroundColor: '#F8F9FA', borderRadius: '15px', marginTop: '20px' },
  avatar: { width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#1976D2', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
  userName: { margin: 0, fontSize: '14px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { margin: 0, fontSize: '12px', color: '#90A4AE' },
  toggleBtn: { position: 'absolute', right: '-15px', top: '25px', width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#1976D2', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }
};

export default ParentSidebar; 

