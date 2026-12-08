import React, { useState } from 'react';

import LogIn from './LogIn';

import RoleSelection from './role';

import StudentHome from './StudentHome';

import ParentDashboard from './ParentDashboard';



function App() {

  // Các step: 'auth' -> 'roles' -> 'student-home' hoặc 'parent-dashboard'

  const [step, setStep] = useState('auth');

  const [user, setUser] = useState(null);

  const [isExpanded, setIsExpanded] = useState(true);
  const [alert, setAlert] = useState(null);
  const showAlert = (title, message, type = 'info') => {
    setCustomAlert({ show: true, title, message, type });
  };
  const [customAlert, setCustomAlert] = useState({ show: false, title: '', message: '', type: 'info' });

  // Xử lý khi đăng nhập thành công từ LogIn.js

  const handleLoginSuccess = (userData) => {

    setUser(userData);

    setStep('roles');

  };



  return (

    <div className="App">

      {customAlert.show && (
        <div style={styles.overlay}>
          <div style={styles.alertBox}>
            <div style={styles.icon}>🍯</div>
            <h2 style={styles.title}>{customAlert.title}</h2>
            <p style={styles.message}>{customAlert.message}</p>
            <button 
              onClick={() => setCustomAlert({ ...customAlert, show: false })} 
              style={styles.confirmBtn}
            >
              ĐỒNG Ý
            </button>
          </div>
        </div>
      )}

      {/* 1. Màn hình Đăng nhập/Đăng ký */}

      {step === 'auth' && (

        <LogIn onLoginSuccess={handleLoginSuccess} showAlert={showAlert} />

      )} 



      {/* 2. Màn hình lựa chọn Vai trò (Học sinh/Phụ huynh) */}

      {step === 'roles' && (

        <RoleSelection

          user={user}

          setStep={setStep}

        />

      )}



      {/* 3. Màn hình Học tập của bé */}

      {step === 'student-home' && (

        <StudentHome

          user={user}
          setStep={setStep}

        />

      )}



      {/* 4. Màn hình Báo cáo cho Phụ huynh */}

      {step === 'parent-dashboard' && (

        <ParentDashboard

          user={user}

          onBack={() => setStep('student-home')}

          showAlert={(message) => {
            setAlert(message);
            setTimeout(() => setAlert(null), 3000);
          }}

        />

      )}

    </div>

  );

}

const styles = {
 overlay: { 
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
    backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 
  },
  alertBox: { 
    backgroundColor: 'white', padding: '40px', borderRadius: '35px', 
    textAlign: 'center', width: '350px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
    border: '4px solid #E3F2FD'
  },
  icon: { fontSize: '50px', marginBottom: '10px' },
  title: { color: '#1A237E', fontSize: '24px', margin: '10px 0' },
  message: { color: '#546E7A', fontSize: '16px', marginBottom: '30px' },
  confirmBtn: { 
    padding: '15px 40px', backgroundColor: '#42A5F5', color: 'white', 
    border: 'none', borderRadius: '20px', fontWeight: 'bold', 
    cursor: 'pointer', fontSize: '16px', transition: '0.3s' 
  }
};

export default App;