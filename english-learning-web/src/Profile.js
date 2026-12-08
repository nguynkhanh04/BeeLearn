import React, { useState, useRef, useEffect } from 'react';
import { FiArrowLeft, FiStar, FiZap, FiLogOut, FiCamera } from 'react-icons/fi';
import { FiCheck } from 'react-icons/fi'; 
import { GRADE_CONFIG } from './configs/GradeData'; 

// ⚡ ĐÃ TRUYỀN THÊM PROPS "showAlert" TỪ FILE MẸ STUDENTHOME XUỐNG
const Profile = ({ user, completedUnitIds, streakCount, onBack, onLogout, showAlert }) => {
  const exp = (Array.isArray(completedUnitIds) ? completedUnitIds.length : 0) * 100;
  const [avatar, setAvatar] = useState(user?.avatar_url ? `http://localhost:5000${user.avatar_url}` : null);
  const fileInputRef = useRef(null);
  useEffect(() => {
  if (user?.avatar_url) {
    // Chỉ cập nhật nếu URL trong DB khác với URL hiện tại đang hiển thị
    const newAvatarUrl = `http://localhost:5000${user.avatar_url}?t=${Date.now()}`;
    if (avatar !== newAvatarUrl) {
      setAvatar(newAvatarUrl);
    }
  }
}, [user]);
  console.log("Streak nhận được tại Profile:", streakCount);

  // Lấy danh sách đầy đủ tất cả các Unit của khối lớp hiện tại từ GradeConfig (Mặc định lớp 2 nếu chưa chọn)
  const currentGradeId = user?.selectedGradeId || '2'; 
  const fullUnitsList = GRADE_CONFIG[currentGradeId]?.units || [];

const handleImageChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('avatar', file); 

  try {
    // Đảm bảo user.id tồn tại
    const response = await fetch(`http://localhost:5000/api/upload-avatar/${user.id}`, {
      method: 'POST',
      body: formData,
    });
    
    const result = await response.json();
    if (result.success) {
      // Quan trọng: Thêm Date.now() để trình duyệt bỏ cache ảnh cũ
      setAvatar(`http://localhost:5000${result.url}?t=${Date.now()}`);
      showAlert("Thành công", "Đã cập nhật ảnh đại diện!", "success");
    } else {
      showAlert("Lỗi", result.error || "Không thể upload ảnh", "error");
    }
  } catch (err) {
    console.error("Lỗi upload:", err);
    showAlert("Lỗi", "Không thể kết nối tới máy chủ", "error");
  }
};

  // ⚡ SỬA HÀM ĐĂNG XUẤT: BỎ WINDOW.CONFIRM QUÊ MÙA, GỌI POP-UP PHẲNG TỰ CHẾ XỊN SÒ
  const handleLogout = () => {
    if (typeof showAlert === 'function') {
      showAlert(
        "Đăng xuất", 
        "Bạn có chắc chắn muốn đăng xuất tài khoản không?", 
        "warning", 
        () => onLogout(), // Hàm callback kích hoạt đăng xuất khi bấm Xác nhận
        true // Bật nút HỦY BỎ
      );
    } else {
      if (window.confirm("Bạn có muốn đăng xuất tài khoản không?")) {
        onLogout(); 
      }
    }
  };

  return (
    <div style={pStyles.container}>
      {/* Thanh điều hướng */}
      <div style={pStyles.headerRow}>
        <button onClick={onBack} style={pStyles.btnBase}><FiArrowLeft /> Quay lại học tập</button>
        <button onClick={handleLogout} style={pStyles.logoutBtn}><FiLogOut /> Đăng xuất</button>
      </div>

      {/* Thông tin cá nhân */}
      <div style={pStyles.headerCard}>
        <div style={pStyles.avatarWrapper}>
          <div style={pStyles.avatarCircle}>
            {avatar ? <img src={avatar} alt="Avatar" style={pStyles.avatarImg} /> : <span style={pStyles.avatarChar}>{user?.student_name?.charAt(0).toUpperCase()}</span>}
          </div>
          <div style={pStyles.cameraIcon} onClick={() => fileInputRef.current.click()}><FiCamera size={16} color="white" /></div>
          <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" style={{ display: 'none' }} />
        </div>
        <div style={pStyles.infoContent}>
          <h2 style={pStyles.nameText}>{user?.student_name || 'Học sinh'}</h2>
          <p style={pStyles.phoneText}>Số điện thoại: {user?.phone || '0123456789'}</p>
          <div style={pStyles.badgeRow}>
            <span style={pStyles.rankBadge}>Hạng Đồng</span>
            <span style={pStyles.expBadge}><FiStar /> {exp} EXP</span>
          </div>
        </div>
      </div>

      {/* Thành tích */}
      <h3 style={pStyles.sectionTitle}>Thành tích của bé</h3>
<div style={pStyles.statsGrid}> {/* Đảm bảo pStyles.statsGrid là display: grid */}
  
  <div style={pStyles.statBox}>
    <span style={pStyles.statNum}>{Array.isArray(completedUnitIds) ? completedUnitIds.length : 0}</span>
    <span style={pStyles.statLabel}>Unit hoàn thành</span>
  </div>

  <div style={pStyles.statBox}>
    <span style={{...pStyles.statNum, color: '#FF8F00'}}>
      {Array.isArray(completedUnitIds) ? completedUnitIds.length * 10 : 0}
    </span>
    <span style={pStyles.statLabel}>Sao tích lũy 🌟</span>
  </div>

  {/* Thẻ Streak đồng bộ */}
  <div style={{ 
    ...pStyles.statBox, 
    background: 'linear-gradient(135deg, #FF7043, #FF5252)', 
    color: 'white',
    // CHỈNH CÂN ĐỐI TẠI ĐÂY
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',    // Căn giữa ngang
    justifyContent: 'center' // Căn giữa dọc
}}>
        <FiZap size={32} color="#FFC107" style={{ marginBottom: '5px' }} />
    <span style={{ fontSize: '32px', fontWeight: 'bold', lineHeight: '1' }}>{streakCount || 0}</span>
    <span style={{ fontSize: '12px', opacity: 0.9 }}>Learning Streak 🔥</span>
</div>
</div>

      {/* Lộ trình học tập */}
      <h3 style={{...pStyles.sectionTitle, marginTop: '40px'}}>📍 Lộ trình chinh phục kiến thức</h3>
      <div style={pStyles.roadmapCard}>
        <div style={pStyles.roadmapScroll}>
          {fullUnitsList.map((unit, index) => {
            // Kiểm tra trạng thái hoàn thành dựa trên ID của mảng dữ liệu gốc
            const isCompleted = completedUnitIds.includes(String(unit.id));
            
            // Logic hình học: Bài thường hình tròn, Bài Funtime hình vuông bo góc
            const borderRadius = unit.type === 'funtime' ? '14px' : '50%'; 

            // Rút gọn tên hiển thị của bài Funtime thành "Fun + Số thứ tự"
            let displayName = `Unit ${unit.id}`;
            if (unit.type === 'funtime') {
              const matchNum = String(unit.id).match(/\d+/);
              const funNumber = matchNum ? matchNum[0] : (index + 1);
              displayName = `Fun ${funNumber}`;
            }

            return (
              <div key={unit.id} style={pStyles.roadmapNode}>
                <div style={{
                  ...pStyles.nodeCircle, 
                  backgroundColor: isCompleted ? '#4CAF50' : '#ECEFF1', 
                  color: isCompleted ? 'white' : '#90A4AE',              
                  borderRadius: borderRadius
                }}>
                  {isCompleted ? <FiCheck size={20} style={{ strokeWidth: 3 }} /> : (unit.type === 'funtime' ? '★' : unit.id)}
                </div>
                <span style={{ 
                  fontSize: '12px', 
                  fontWeight: 'bold', 
                  marginTop: '10px', 
                  color: isCompleted ? '#2E7D32' : '#546E7A',
                  textAlign: 'center',
                  whiteSpace: 'nowrap'
                }}>
                  {displayName}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const pStyles = {
  container: { padding: '20px', maxWidth: '1000px', margin: '0 auto' },
  headerRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '30px' },
  btnBase: { background: 'none', border: 'none', color: '#1976D2', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' },
  logoutBtn: { backgroundColor: '#FFEBEE', color: '#D32F2F', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  headerCard: { backgroundColor: 'white', borderRadius: '30px', padding: '40px', display: 'flex', alignItems: 'center', gap: '30px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', marginBottom: '40px' },
  avatarWrapper: { position: 'relative' },
  avatarCircle: { width: '100px', height: '100px', backgroundColor: '#FFC107', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '4px solid #FFF3E0' },
  avatarChar: { fontSize: '40px', fontWeight: 'bold', color: '#1976D2' },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  cameraIcon: { position: 'absolute', bottom: '0', right: '0', backgroundColor: '#1976D2', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid white', cursor: 'pointer' },
  infoContent: { display: 'flex', flexDirection: 'column', gap: '5px' },
  nameText: { fontSize: '28px', color: '#1A237E', margin: 0 },
  phoneText: { color: '#78909C', margin: 0, fontSize: '16px' },
  badgeRow: { display: 'flex', gap: '10px', marginTop: '10px' },
  rankBadge: { backgroundColor: '#E0F2F1', color: '#00897B', padding: '6px 15px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' },
  expBadge: { backgroundColor: '#FFF3E0', color: '#E65100', padding: '6px 15px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' },
  sectionTitle: { color: '#1A237E', fontSize: '20px', marginBottom: '20px' },
  statsGrid: { display: 'flex', gap: '20px' },
  statBox: { flex: 1, backgroundColor: 'white', padding: '25px', borderRadius: '25px', textAlign: 'center', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '5px' },
  statNum: { fontSize: '32px', fontWeight: 'bold', color: '#1976D2' },
  statLabel: { fontSize: '14px', color: '#90A4AE', fontWeight: '500' },
  roadmapCard: { backgroundColor: 'white', padding: '30px', borderRadius: '25px', boxShadow: '0 5px 15px rgba(0,0,0,0.02)', overflow: 'hidden' },
  roadmapScroll: { 
    display: 'flex', 
    gap: '35px', 
    overflowX: 'auto', 
    paddingBottom: '15px',
    WebkitOverflowScrolling: 'touch',
  },
  roadmapNode: { 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    flex: '0 0 100px', 
  },
  nodeCircle: { width: '55px', height: '55px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }
};

export default Profile;