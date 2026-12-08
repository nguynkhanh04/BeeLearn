import React, { useState, Component, useEffect, useCallback, useRef } from 'react';

import {

  FiArrowLeft, FiChevronDown, FiChevronUp, FiPlayCircle, FiLock, FiBookOpen, FiCheck, FiAlertTriangle, FiSend, FiEdit3,

  FiBell, FiRefreshCw

} from 'react-icons/fi';

import { GRADE_CONFIG } from './configs/GradeData';

import { GRADE_2_LESSONS } from './configs/Grade2Detail';

import Profile from './Profile';

import GameCenter from './GameCenter';

import ParentDashboard from './ParentDashboard';

import Sidebar from './components/Sidebar';

import Footer from './components/Footer';

import Vocabulary from './components/Vocabulary';

import axiosOriginal from 'axios';

import confetti from 'canvas-confetti';

import { io } from "socket.io-client";



const socket = io("http://localhost:5000");



class ChartErrorBoundary extends Component {

  constructor(props) {

    super(props);

    this.state = { hasError: false };

  }



  static getDerivedStateFromError(error) { return { hasError: true }; }

  render() {

    if (this.state.hasError) {

      return (

        <div style={{ padding: '30px', textAlign: 'center', backgroundColor: '#FFF3E0', borderRadius: '20px', margin: '20px' }}>

          <FiAlertTriangle size={40} color="#FF9800" />

          <h3 style={{ color: '#E65100', marginTop: '10px' }}>Không thể hiển thị biểu đồ phân tích</h3>

          <p style={{ color: '#5D4037', fontSize: '14px' }}>Thư viện đồ thị nội bộ đang gặp xung đột </p>

        </div>

      );

    }

    return this.props.children;

  }

}





const StudentHome = ({ user, setStep }) => {

  const [isExpanded, setIsExpanded] = useState(true);

  const [selectedGradeId, setSelectedGradeId] = useState(null);

  const [selectedBook, setSelectedBook] = useState(null);

  const [selectedUnit, setSelectedUnit] = useState(null);  

  const [selectedActivity, setSelectedActivity] = useState(null);

  const [activeTab, setActiveTab] = useState(null);

  const [expandedLesson, setExpandedLesson] = useState(null);

  const [completedUnitIds, setCompletedUnitIds] = useState([]);

  const [userAnswers, setUserAnswers] = useState({});

  const [analytics, setAnalytics] = useState({

  achievement: { streak_count: 0, badge_name: '' },

  gameAnalytics: { hasPlayed: false }

});



  // --- QUẢN LÝ LUYỆN NÓI & ÂM THANH ---



  const [wordRecordings, setWordRecordings] = useState({});

  const [isRecordingWord, setIsRecordingWord] = useState(null);

  const [currentPlayingAudio, setCurrentPlayingAudio] = useState(null);





  // --- BỘ NHỚ TẠM CHO PHIÊN HỌC & ĐÁNH DẤU HOÀN THÀNH ---



  const [currentSessionLogs, setCurrentSessionLogs] = useState([]);

  const [isSubmitted, setIsSubmitted] = useState(false);

  const [completedActivityKeys, setCompletedActivityKeys] = useState([]);





  // --- QUẢN LÝ TRẠNG THÁI CUỘN BÀI TẬP RIÊNG CHO CHẾ ĐỘ FUN TIME ---



  const [currentFunTimeIndex, setCurrentFunTimeIndex] = useState(0);

  const [pendingActivity, setPendingActivity] = useState(null);



  // --- STATE QUẢN LÝ POP-UP THÔNG BÁO TỰ CHẾ (CUSTOM DIALOG) ---



  const [customAlert, setCustomAlert] = useState({ show: false, title: '', message: '', type: 'info', onConfirm: null, showCancel: false });



  // Hàm gọi hiển thị thông báo thay thế alert/confirm



  const showAlert = (title, message, type = 'info', onConfirm = null, showCancel = false) => {

    setCustomAlert({ show: true, title, message, type, onConfirm, showCancel });

  };



  // Trạng thái tiếp nhận danh sách thông báo nhắc nhở lời nhắn phụ huynh dặn dò con



  const [notifications, setNotifications] = useState([]);

  const [showNotiDropdown, setShowNotiDropdown] = useState(false);

  const [isBellHovered, setIsBellHovered] = useState(false);

  const notiContainerRef = useRef(null);

  useEffect(() => {
    if (!showNotiDropdown) return;
    const handleClickOutside = (event) => {
      if (notiContainerRef.current && !notiContainerRef.current.contains(event.target)) {
        setShowNotiDropdown(false);
        setIsBellHovered(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotiDropdown]);

  const currentGrade = selectedGradeId ? GRADE_CONFIG[selectedGradeId] : null;



  const currentPdfPath = (selectedBook && currentGrade?.books)

    ? currentGrade.books.find(b => b.id === selectedBook)?.pdfPath

    : null;



  // ĐỒNG BỘ TIẾN ĐỘ TỪ DATABASE KHI KHỞI CHẠY



 useEffect(() => {

    const loadData = async () => {

        if (!user?.id) return;

        try {

            // Gọi đồng thời API tiến độ, thông báo gộp, và phân tích

            const [prog, rem, ana] = await Promise.all([

                axiosOriginal.get(`http://localhost:5000/api/user-progress/${user.id}`),

                axiosOriginal.get(`http://localhost:5000/api/student/reminders/${user.id}`), // API gộp 2 bảng

                axiosOriginal.get(`http://localhost:5000/api/analytics/${user.id}`)

            ]);



            setCompletedActivityKeys(prog.data?.completedActivityKeys || []);

            setCompletedUnitIds(prog.data?.completedUnitIds || []);



            // CẬP NHẬT NOTIFICATIONS TẠI ĐÂY



            setNotifications(rem.data || []);

            setAnalytics(ana.data);

        } catch (e) { console.error("Lỗi load dữ liệu:", e); }

    };

    loadData();

}, [user?.id]);





useEffect(() => {

  if (!user?.id) return;

  if (!socket) return;



  socket.emit("join", user.id);



  return () => {

    socket.emit("leave", user.id); // nếu server có hỗ trợ

  };

}, [user?.id]);



  const saveProgressToDatabase = async (updatedActivities, updatedUnits) => {

    if (!user?.id) return;

    const finalActivities = updatedActivities || completedActivityKeys;

    const finalUnits = updatedUnits || completedUnitIds;

    try {

      await axiosOriginal.post('http://localhost:5000/api/user-progress/save', {

        user_id: user.id,

        completedActivityKeys: finalActivities.map(String),

        completedUnitIds: finalUnits.map(String)

      });

    } catch (err) {

      console.error("Lỗi lưu tiến độ:", err);

    }

  };



  // Học sinh điền đáp án



  const handleInputChange = (questionId, value) => {

    setUserAnswers(prev => ({ ...prev, [questionId]: value }));

  };







  // ⭐ ĐÃ TIÊU CHUẨN HÓA HÀM LƯU LOG GAME



const handleGameLogSave = useCallback(async (sessionData) => {

  console.log(

  "STUDENTHOME RECEIVE =>",

  JSON.stringify(sessionData, null, 2)

);

    if (!user?.id || !sessionData) return;



    try {

        await axiosOriginal.post(

            'http://localhost:5000/api/learning-log-session',

            {

                user_id: user.id,

                unit_id: sessionData.unit_id,

                session_data: sessionData

            }

        );



        console.log(

            "Đã đồng bộ phiên game:",

            sessionData.unit_id

        );

    } catch (err) {

        console.error(

            "Lỗi gửi log phiên game:",

            err

        );

    }

}, [user?.id]);



  const handleRedoActivity = () => {

    setUserAnswers({}); setWordRecordings({}); setCurrentSessionLogs([]); setIsSubmitted(false);

    showAlert("Làm lại", "Đã làm mới bài tập này!", "success");

  };



  const handleActivityClick = (act, lesson) => {

    if (!selectedUnit) return;

    const targetData = act.contentData ? act.contentData : act;

    if (targetData) {

      setSelectedActivity({ ...targetData, title: act.title, key: act.lessonKey, id: act.id });

      if (lesson) setExpandedLesson(lesson.id);

      setUserAnswers({});

      setWordRecordings({});

      setCurrentSessionLogs([]);

      setIsSubmitted(completedActivityKeys.includes(String(act.lessonKey)));

      if (currentPlayingAudio) {

        currentPlayingAudio.pause();

        setCurrentPlayingAudio(null);

      }

    } else {

      showAlert("Thông báo hệ thống", `Nội dung tương tác của bài này đang được cập nhật: ${act.lessonKey}`, "warning");

    }

  };



  const handleSelectOption = (questionId, optionId) => {

    if (isSubmitted) { showAlert("Nhắc nhở", "Bài học này đã được nộp hoàn thành!", "info"); return; }

    const startTime = Date.now();

    setUserAnswers(prev => ({ ...prev, [questionId]: optionId }));

    const question = selectedActivity.questions.find(

      q => q.id === questionId

    );



    const isCorrect =

    (question.correctOptionId || question.correct) === optionId;



if (

    selectedActivity?.questions &&

    selectedActivity?.type !== "quiz_and_say" &&

    selectedActivity?.type !== "reflex_game"

) {



    const correctId =

        question.correctOptionId || question.correct;

    const correctOption =

        question.options?.find(

            opt => opt.id === correctId

        );



    showAlert(

        isCorrect ? "Chính xác" : "Chưa chính xác",

        isCorrect

            ? "Bạn đã chọn đúng đáp án."

            : `Đáp án đúng là: ${correctOption?.label || correctId}`,

        isCorrect ? "success" : "warning"

    );

}



    const latency = Date.now() - startTime;

    const logItem = { type: 'Quiz', target_word: question.text || `Question_${questionId}`, is_correct: isCorrect, latency_ms: latency };

    setCurrentSessionLogs(prev => [...prev.filter(item => item.target_word !== logItem.target_word), logItem]);

  };





  const handleSpreadSpeechLog = (word) => {

    const logItem = { type: 'Speaking', target_word: String(word).trim(), is_correct: true, latency_ms: 0 };

    setCurrentSessionLogs(prev => [...prev.filter(item => String(item.target_word).trim() !== String(word).trim()), logItem]);

  };



 const handleSubmitActivity = async () => {



  // ===== QUIZ =====



  if (selectedActivity.questions) {

    const totalQuestions = selectedActivity.questions.length;

    const answeredQuestions = Object.keys(userAnswers).length;



    if (answeredQuestions < totalQuestions) {

      showAlert(

        "Chưa hoàn thành",

        `Bạn mới làm ${answeredQuestions}/${totalQuestions} câu. Hãy hoàn thành tất cả câu hỏi trước khi nộp bài!`,

        "warning"

      );

      return;

    }

  }



  // ===== RECORD / SPEAKING =====



  if (selectedActivity.audioItems) {

    const totalWords = selectedActivity.audioItems.length;

    const spokenWords = currentSessionLogs.filter(

      log => log.type === "Speaking"

    ).length;



    if (spokenWords < totalWords) {

      showAlert(

        "Chưa hoàn thành",

        `Bạn mới luyện nói ${spokenWords}/${totalWords} từ. Hãy hoàn thành tất cả trước khi nộp bài!`,

        "warning"

      );

      return;

    }

  }



    const currentGradePrefix = selectedGradeId ? `${selectedGradeId}_` : "";



    let cleanUnitId = "1";

    if (selectedUnit) {

      const rawUnitIdStr = String(selectedUnit.id || selectedUnit);

      const matchNum = rawUnitIdStr.match(/\d+/);

      cleanUnitId = matchNum ? matchNum[0] : rawUnitIdStr;

    }



    try {

      const logsToSave = currentSessionLogs.length > 0

        ? currentSessionLogs.map(log => ({

            ...log,

            target_word: String(log.target_word || 'Unknown'),

            is_correct: log.is_correct ? 1 : 0,

            latency_ms: log.latency_ms && parseInt(log.latency_ms) > 0 ? parseInt(log.latency_ms) : 3000

          }))

        : [{

            type: 'Writing',

            target_word: String(selectedActivity.traceText || 'Write Lesson'),

            is_correct: 1,

            latency_ms: 5000

          }];



      await Promise.all(logsToSave.map(log =>

        axiosOriginal.post('http://localhost:5000/api/learning-log', {

          user_id: user.id,

          unit_id: cleanUnitId,

          lesson_id: String(expandedLesson || "FunTime"),

          activity_type: log.type === 'Quiz' ? `${currentGradePrefix}Quiz_Practice` :

                         log.type === 'Speaking' ? `${currentGradePrefix}Speaking_Practice` :

                         `${currentGradePrefix}Writing_Practice`,

          target_word: log.target_word,

          category: log.type || 'Writing',

          is_correct: log.is_correct,

          latency_ms: log.latency_ms

        })

      ));



      let updatedActivities = [...completedActivityKeys];

      const currentActKey = String(selectedActivity.key);

      if (!updatedActivities.includes(currentActKey)) {

        updatedActivities.push(currentActKey);

        setCompletedActivityKeys(updatedActivities);

      }



      setIsSubmitted(true);

      await saveProgressToDatabase(updatedActivities, completedUnitIds);

      showAlert("🎉 Chúc mừng bạn", "Bài làm đã được nộp và ghi nhận thành công!", "success");

    } catch (err) {

      showAlert("Thất bại", "Có lỗi hệ thống xảy ra khi nộp bài, hãy thử lại!", "error");

    }

  };





// ✅ CODE MỚI — đảm bảo nhảy thẳng vào danh sách lesson của đúng unit

const handleSelectNotification = async (noti) => {
    try {
        setShowNotiDropdown(false);
        setActiveTab(null);
        setSelectedGradeId('2');
        setSelectedBook('SGK');

        await axiosOriginal.post('http://localhost:5000/api/student/reminders/read', {
            reminderId: noti.id,
            type: noti.type
        });
        setNotifications(prev => prev.filter(n => n.id !== noti.id));

        const targetUnitId = String(noti.unit_id);
        const targetLessonKey = noti.lesson_key;

        const foundUnitData = GRADE_2_LESSONS[`unit_${targetUnitId}`] || 
                              Object.values(GRADE_2_LESSONS).find(u => String(u.id) === targetUnitId);

        // --- BƯỚC SỬA: KHÔNG RETURN LỖI NỮA, MÀ VẪN HIỆN THÔNG BÁO ---
        if (foundUnitData) {
            setSelectedUnit({ ...foundUnitData, id: targetUnitId });
            
            if (targetLessonKey) {
                let foundAct = null;
                if (foundUnitData.lessons) {
                    foundUnitData.lessons.forEach(l => {
                        const act = l.activities?.find(a => a.lessonKey === targetLessonKey);
                        if (act) {
                            foundAct = act;
                            setExpandedLesson(l.id); 
                        }
                    });
                }
                if (foundAct) {
                    setPendingActivity(targetLessonKey); 
                }
            }
        } else {
            console.warn("Không tìm thấy Unit:", targetUnitId);
        }

        // --- HIỂN THỊ NỘI DUNG DẶN DÒ CỦA PHỤ HUYNH ---
        // Dòng này sẽ chạy bất kể có tìm thấy bài học hay không
        showAlert(
            noti.type === 'parent' ? "📌 Lời nhắn từ Phụ huynh" : "🔔 Thông báo từ hệ thống",
            noti.custom_message || noti.message || 'Hãy vào làm bài nhé!', 
            "info"
        );

    } catch (err) {
        console.error("Lỗi:", err);
    }
};



const handleCompleteUnit = async (unitId) => {

  const unitConfig = GRADE_2_LESSONS[`unit_${unitId}`];





  // 1. Tách biệt logic lấy danh sách activities để code gọn hơn



  const getRequiredKeys = (config) => {

    if (config?.type === "funtime") {

      return config.activities?.map(a => String(a.lessonKey)) || [];

    }

    return config?.lessons?.flatMap(l => l.activities?.map(a => String(a.lessonKey))) || [];

  };



  const requiredKeys = getRequiredKeys(unitConfig);



  // 2. Kiểm tra điều kiện hoàn thành



  const isAllCompleted = requiredKeys.every(key => completedActivityKeys.includes(key));

  if (!isAllCompleted) {

    showAlert("Chưa hoàn thành", "Bạn chưa hoàn thành tất cả các hoạt động nhỏ trong Unit này!", "warning");

    return;

  }



  // 3. Xử lý logic hoàn thành



  confetti({ particleCount: 200, spread: 70, origin: { y: 0.6 } });



  showAlert(

    "🎉 Hoàn thành Unit",

    "Chúc mừng bạn đã chinh phục toàn bộ Unit này! Nhận ngay 10 sao vàng! 🌟",

    "success",

    async () => {



      // Dùng Set để đảm bảo unitId là duy nhất, tránh trùng lặp trong mảng



      const updatedUnits = Array.from(new Set([...completedUnitIds, String(unitId)]));

      setCompletedUnitIds(updatedUnits);

      await saveProgressToDatabase(completedActivityKeys, updatedUnits);

      setSelectedUnit(null);

      setSelectedActivity(null);

    },

    true

  );

};



  const stopAllAudioOnBack = () => {

    if (currentPlayingAudio) { currentPlayingAudio.pause(); currentPlayingAudio.currentTime = 0; setCurrentPlayingAudio(null); }

    if (window.currentMediaRecorder && window.currentMediaRecorder.state === "recording") {

      window.currentMediaRecorder.stop(); if (window.currentRecognition) window.currentRecognition.stop();

    }

  };



  const handleLogoutAction = async () => {

    stopAllAudioOnBack();

    setCompletedActivityKeys([]); setCompletedUnitIds([]); setSelectedGradeId(null); setSelectedBook(null); setSelectedUnit(null); setSelectedActivity(null); setActiveTab(null); setExpandedLesson(null); setUserAnswers({}); setWordRecordings({}); setCurrentSessionLogs([]); setIsSubmitted(false);

    setStep('auth');

  };



  const resetToHome = () => { stopAllAudioOnBack(); setSelectedGradeId(null); setSelectedBook(null); setSelectedUnit(null); setSelectedActivity(null); setActiveTab(null); };

  const playWordAudio = (url) => { if (currentPlayingAudio) { currentPlayingAudio.pause(); currentPlayingAudio.currentTime = 0; } const audio = new Audio(url); setCurrentPlayingAudio(audio); audio.play().catch(e=>console.log(e)); audio.onended = () => setCurrentPlayingAudio(null); };





  const handleSpeech = (word) => {

    if (isSubmitted) { showAlert("Thông báo", "Bài luyện tập này đã được nộp!", "info"); return; }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) { showAlert("Lỗi thiết bị", "Trình duyệt hiện tại không hỗ trợ Micro thu âm!", "error"); return; }

    if (isRecordingWord === word) {

        if (window.currentMediaRecorder && window.currentMediaRecorder.state === "recording") { window.currentMediaRecorder.stop(); if (window.currentRecognition) window.currentRecognition.stop(); return; }

    }



    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {

      const recognition = new SpeechRecognition(); recognition.lang = 'en-US';

      const mediaRecorder = new MediaRecorder(stream);

      window.currentMediaRecorder = mediaRecorder; window.currentRecognition = recognition;

      const audioChunks = []; setIsRecordingWord(word);

      mediaRecorder.ondataavailable = (e) => audioChunks.push(e.data);

      mediaRecorder.onstop = () => {

        setWordRecordings(prev => ({ ...prev, [word]: URL.createObjectURL(new Blob(audioChunks, { type: 'audio/wav' })) }));

        setIsRecordingWord(null); stream.getTracks().forEach(track => track.stop());

        handleSpreadSpeechLog(word);

      };

      recognition.start(); mediaRecorder.start();

    }).catch(err => showAlert("Quyền truy cập", "Bạn hãy bấm cho phép trình duyệt truy cập thiết bị Micro nhé!", "warning"));

  };



  const handleFunTimeInit = (unitObj) => {

    setSelectedUnit(unitObj);

    const data = GRADE_2_LESSONS[`unit_${unitObj.id}`];

    if (data?.activities?.length > 0) {

       setSelectedActivity({ ...data.activities[0], title: data.activities[0].title, key: data.activities[0].lessonKey, id: data.activities[0].id });

       setIsSubmitted(completedActivityKeys.includes(String(data.activities[0].lessonKey)));

    }

  };





  const calculatePageNumber = () => {

    const unit = currentGrade?.units?.find(u => String(u.id) === String(selectedUnit.id));

    if (unit?.type === "funtime") {

      const basePage = GRADE_2_LESSONS[`unit_${selectedUnit.id}`]?.pageNumber || 0;

      return basePage + Math.floor(currentFunTimeIndex / 2) + 1;

    } else {

      return (selectedActivity?.page || selectedActivity?.pageNumber || 0) + 1;

    }

  };



  const calculateUnitProgress = (unitId) => {

    const unitConfig = GRADE_2_LESSONS[`unit_${unitId}`];

    if (!unitConfig) return { percent: 0, completed: 0, total: 0 };



    // Đếm tổng số activity



    let total = 0;

    if (unitConfig.type === "funtime") {

        total = unitConfig.activities?.length || 0;

    } else {

        unitConfig.lessons?.forEach(l => total += l.activities?.length || 0);

    }



    // Đếm số đã làm



    const completed = completedActivityKeys.filter(key => key.includes(`U${unitId}_`)).length;

    return { percent: Math.round((completed / total) * 100), completed, total };

};





  return (

    <div style={styles.mainLayout}>

      {activeTab !== 'parent' && (

        <Sidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} user={user} activeTab={activeTab} selectedGradeId={selectedGradeId} onTabChange={(tab) => { stopAllAudioOnBack(); setActiveTab(tab); setSelectedUnit(null); setSelectedActivity(null); }} resetToHome={resetToHome} setStep={setStep} showAlert={showAlert}/>



      )}







      {/* KHỐI HIỂN THỊ CHUÔNG THÔNG BÁO */}



      {activeTab !== 'parent' && (

        <div
          ref={notiContainerRef}
          style={{ position: 'fixed', top: '20px', right: '30px', zIndex: 999 }}
          onMouseLeave={() => {
            setShowNotiDropdown(false);
            setIsBellHovered(false);
          }}
        >

          <div

            style={{

              display: 'flex',

              alignItems: 'center',

              height: '45px',

              padding: '0 12px',

              borderRadius: (isBellHovered || showNotiDropdown) ? '25px' : '50px',

              backgroundColor: '#FFF3E0',

              cursor: 'pointer',

              boxShadow: '0 4px 10px rgba(0,0,0,0.1)',

              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',

              overflow: 'hidden',

              width: (isBellHovered || showNotiDropdown) ? '240px' : '25px'

            }}

            onClick={() => setShowNotiDropdown(prev => !prev)}

            onMouseEnter={() => setIsBellHovered(true)}

          >

            <FiBell size={22} color="#E65100" style={{ minWidth: '22px' }} />

            <span style={{ marginLeft: '12px', fontWeight: 'bold', color: '#E65100', whiteSpace: 'nowrap', fontSize: '14px', transition: 'opacity 0.2s' }}>

              Thông báo

            </span>

            {notifications.length > 0 && (

              <span style={{ backgroundColor: '#F44336', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '12px', marginLeft: 'auto' }}>

                {notifications.length}

              </span>

            )}

          </div>

          {/* Dropdown thông báo (kèm vùng đệm 15px để di chuột từ chuông xuống không bị hụt) */}
          <div
            style={{
              position: 'absolute',
              top: '45px',
              right: 0,
              paddingTop: '15px',
              pointerEvents: showNotiDropdown ? 'auto' : 'none'
            }}
          >
            <div style={{
                width: '320px',
                backgroundColor: 'white', 
                borderRadius: '15px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)', 
                padding: showNotiDropdown ? '15px' : '0 15px',
                border: showNotiDropdown ? '1px solid #ECEFF1' : '0px solid transparent',
                height: showNotiDropdown ? '350px' : '0px', 
                opacity: showNotiDropdown ? 1 : 0,
                visibility: showNotiDropdown ? 'visible' : 'hidden',
                overflow: 'hidden',
                transition: 'height 0.3s ease, opacity 0.3s ease, padding 0.3s ease, visibility 0.3s ease'
            }}>

    <h4 style={{ margin: '0 0 10px 0', color: '#37474F', fontSize: '14px' }}>📌 Thông báo:</h4>
    
    {/* BỔ SUNG DIV WRAPPER VỚI SCROLL */}
    <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '8px',
        height: '290px',      // Cố định chiều cao phần nội dung
        overflowY: 'auto',    // Kích hoạt cuộn dọc
        paddingRight: '5px'
    }}>
        {notifications.map(noti => (
            <div
                key={noti.id}
                onClick={() => handleSelectNotification(noti)}
                style={{
                    padding: '10px',
                    backgroundColor: noti.type === 'system' ? '#FFF3E0' : '#E3F2FD',
                    borderRadius: '8px', 
                    cursor: 'pointer', 
                    fontSize: '13px'
                }}
            >
                <div style={{ fontWeight: 'bold' }}>{noti.type === 'system' ? '🔥 Hệ thống' : '🔒 Phụ huynh'}</div>
                <div>{noti.title}</div>
            </div>
        ))}
    </div>
            </div>
          </div>

        </div>

      )}





      <div style={{ ...styles.contentContainer, width: activeTab === 'parent' ? '100vw' : 'auto' }}>

        <div style={styles.scrollableContent}>

          {activeTab === 'profile' && (

  <ChartErrorBoundary>

    <Profile

    user={user}

    completedUnitIds={completedUnitIds}

    streakCount={analytics.achievement?.streak_count}

    onBack={() => { stopAllAudioOnBack(); setActiveTab(null); }}

    onLogout={handleLogoutAction}

    styles={styles}

    showAlert={showAlert}



/>



  </ChartErrorBoundary>

)}



          {activeTab === 'tu-moi' && <Vocabulary />}

          {activeTab === 'parent' && (

            <ParentDashboard

              user={user}

              analytics={analytics}

              onBack={() => { stopAllAudioOnBack(); setActiveTab(null); }}

              gradeId={selectedGradeId}

              showAlert={showAlert}

            />

          )}



          {activeTab === 'game' && (

            <GameCenter

              onBack={() => { stopAllAudioOnBack(); setActiveTab(null); }}

              onLogSave={handleGameLogSave}

              styles={styles}

              allLessonsData={GRADE_2_LESSONS}

              completedUnitIds={completedUnitIds}

              currentGrade={currentGrade}

              showAlert={showAlert}

            />

          )}



          {activeTab === null && (

            <>

              {!selectedGradeId && (

                <div style={styles.gridContainer}>

                  {Object.entries(GRADE_CONFIG).map(([id, data]) => (

                    <div key={id} style={{ ...styles.gradeCard, backgroundColor: data.color }} onClick={() => setSelectedGradeId(id)}>

                      <div style={{ ...styles.iconCircle, backgroundColor: data.iconBg }}>{data.icon}</div>

                      <h3 style={styles.gradeText}>{data.name}</h3>

                    </div>



                  ))}



                </div>



              )}





              {selectedGradeId && !selectedBook && (

                <div style={styles.choiceWrapper}>

                  <button onClick={() => { stopAllAudioOnBack(); setSelectedGradeId(null); }} style={styles.backBtn}><FiArrowLeft /> Chọn lớp</button>

                  <div style={styles.bookFlex}>

                    {currentGrade?.books?.map((book) => (

                      <div key={book.id} style={styles.bigChoiceCard} onClick={() => setSelectedBook(book.id)}>

                        <div style={styles.bigIconCircle}>

                          {book.cover ? (

                            <img src={book.cover} style={styles.bookCoverImg} alt="Bìa sách" />

                          ) : (

                            <FiBookOpen size={40} color={book.color}/>

                          )}

                        </div>



                        <h2 style={styles.choiceTitle}>{book.name}</h2>

                        <button style={{...styles.actionBtn, backgroundColor: book.color}} onClick={() => setSelectedBook(book.id)}>HỌC NGAY</button>

                      </div>

                    ))}

                  </div>

                </div>

              )}



              {selectedBook && !selectedUnit && (

                <div style={styles.mapArea}>

                   <button onClick={() => { stopAllAudioOnBack(); setSelectedBook(null); }} style={styles.backBtn}><FiArrowLeft /> Chọn sách</button>

                   <div style={styles.mapContainer}>

                      <div style={styles.unitsGridWrapper}>

                          {currentGrade?.units?.map((u, index) => {

                            const previousUnitId = index > 0 ? String(currentGrade.units[index - 1].id) : null;

                            const isLocked = index > 0 && !completedUnitIds.includes(previousUnitId);

                            let nodeBgColor = '#29B6F6';

                            let nodeRadius = '50%';

                            if (u.type === 'funtime') { nodeBgColor = '#FF9800'; nodeRadius = '20px'; }

                            else if (u.type === 'review') { nodeBgColor = '#66BB6A'; nodeRadius = '15px'; }

                            return (



                              <div key={u.id} style={styles.unitNodeWrapper} onClick={() => {

                                if (!isLocked) {

                                  setSelectedUnit(u);

                                  if (u.type === 'funtime') handleFunTimeInit(u);

                                }

                              }}>

                                {isLocked && <div style={styles.lockBadge}><FiLock size={14} color="white" /></div>}

                                <div style={{

                                    ...styles.unitNodeCircle,

                                    backgroundColor: isLocked ? '#B0BEC5' : nodeBgColor,

                                    borderRadius: nodeRadius,

                                    opacity: isLocked ? 0.7 : 1,

                                    cursor: isLocked ? 'not-allowed' : 'pointer'

                                }}>



                                    <div style={styles.nodeText}>

                                      {u.type === 'unit' || !u.type ? (

                                        <>

                                            <span style={styles.nodeLabel}>Unit</span>

                                            <span style={styles.nodeNum}>{u.id}</span>

                                        </>

                                      ) : (

                                        <span style={{...styles.nodeLabel, fontSize: '13px'}}>{u.title}</span>

                                      )}

                                    </div>

                                </div>

                              </div>

                            )

                          })}

                      </div>

                   </div>

                </div>

              )}



              {/* KHỐI DANH SÁCH LESSON*/}



              {selectedUnit && !selectedActivity && currentGrade?.units?.find(u => String(u.id) === String(selectedUnit.id))?.type !== "funtime" && (

                 <div style={styles.lessonContainer}>

                    <button onClick={() => { stopAllAudioOnBack(); setSelectedUnit(null); }} style={styles.backBtn}><FiArrowLeft /> Quay lại bản đồ</button>

                    <h1 style={styles.title}>{selectedUnit.title}</h1>

                    <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '15px', marginBottom: '20px', border: '1px solid #E3F2FD' }}>

    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>

        <span style={{ fontWeight: 'bold', color: '#1A237E' }}>

            Tiến độ: {calculateUnitProgress(selectedUnit.id).completed} / {calculateUnitProgress(selectedUnit.id).total} hoạt động

        </span>



        <span style={{ fontWeight: 'bold', color: '#FF8F00' }}>🌟 {completedUnitIds.includes(String(selectedUnit.id)) ? 10 : 0} Sao</span>

    </div>



    <div style={{ width: '100%', height: '10px', background: '#E0E0E0', borderRadius: '5px', overflow: 'hidden' }}>

        <div style={{

            width: `${calculateUnitProgress(selectedUnit.id).percent}%`,

            height: '100%',

            background: '#4CAF50',

            transition: 'width 0.5s ease'

        }} />

    </div>

</div>



                    {currentGrade?.units?.find(u => String(u.id) === String(selectedUnit.id))?.lessons?.map(lesson => (

                      <div key={lesson.id} style={styles.lessonCard}>

                        <div style={styles.lessonHeader} onClick={() => setExpandedLesson(expandedLesson === lesson.id ? null : lesson.id)}>

                          <span>Lesson {lesson.id}</span>

                          {expandedLesson === lesson.id ? <FiChevronUp /> : <FiChevronDown />}

                        </div>



                        {expandedLesson === lesson.id && (

                          <div style={styles.activityList}>

                            {lesson.activities?.map(act => {

                              const isActivityDone = completedActivityKeys.includes(String(act.lessonKey));

                              return (

                                <div key={act.id} style={styles.activityItem} onClick={() => handleActivityClick(act, lesson)}>

                                  {isActivityDone ? (

                                    <FiCheck color="#4CAF50" style={{ strokeWidth: 3, marginRight: '3px' }} size={18} />

                                  ) : (

                                    <FiPlayCircle color="#29B6F6" />

                                  )}

                                  <span style={{ color: isActivityDone ? '#78909C' : '#263238', fontWeight: isActivityDone ? 'normal' : '600' }}>

                                    {act.title}

                                  </span>

                                </div>

                              );

                            })}

                          </div>

                        )}

                      </div>

                    ))}



                    <button onClick={() => handleCompleteUnit(selectedUnit.id)} style={styles.completeBtn}> Đánh dấu là hoàn thành </button>



                 </div>



              )}



              {selectedActivity && (

                <div style={styles.activityLayout}>

                   <div style={styles.pdfColumn}>

                      <div style={styles.activityHeaderRow}>

                        <button onClick={() => {

                          stopAllAudioOnBack();

                          if (currentGrade?.units?.find(u => String(u.id) === String(selectedUnit.id))?.type === "funtime") {

                            setSelectedUnit(null);

                            setSelectedActivity(null);

                          } else {

                            setSelectedActivity(null);

                          }

                        }} style={styles.backBtn}><FiArrowLeft /> Quay lại</button>



               

                        <span style={styles.pageLabel}>

                          Trang {currentGrade?.units?.find(u => String(u.id) === String(selectedUnit.id))?.type === "funtime"

                            ? (GRADE_2_LESSONS[`unit_${selectedUnit.id}`]?.pageNumber + Math.floor(currentFunTimeIndex / 2))

                            : (selectedActivity.page || selectedActivity.pageNumber)

                          }

                        </span>

                      </div>



                      {currentPdfPath && (

                        <iframe key={selectedActivity.key} src={`${currentPdfPath}#page=${calculatePageNumber()}`} width="100%" height="100%" style={{ border: 'none', borderRadius: '15px' }} title="Reader" />

                      )}

                   </div>



                   <div style={styles.sidebarColumn}>

                      <h3 style={styles.sidebarTitle}>{selectedActivity.title}</h3>

                      {currentGrade?.units?.find(u => String(u.id) === String(selectedUnit.id))?.type === "funtime" && (

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', gap: '10px' }}>

                          <button

                            disabled={currentFunTimeIndex === 0}

                            onClick={() => {

                              stopAllAudioOnBack();

                              const prevIdx = currentFunTimeIndex - 1;

                              setCurrentFunTimeIndex(prevIdx);

                              const act = GRADE_2_LESSONS[`unit_${selectedUnit.id}`].activities[prevIdx];

                              setSelectedActivity({ ...act, title: act.title, key: act.lessonKey, id: act.id });

                              setIsSubmitted(completedActivityKeys.includes(String(act.lessonKey)));

                            }}

                            style={{ ...styles.playBtn, backgroundColor: currentFunTimeIndex === 0 ? '#90A4AE' : '#1976D2', fontSize: '13px' }}

                          >



                          Bài trước



                          </button>

                          <span style={{ alignSelf: 'center', fontWeight: 'bold', fontSize: '13px', color: '#01579B' }}>

                            {currentFunTimeIndex + 1} / {GRADE_2_LESSONS[`unit_${selectedUnit.id}`].activities.length}

                          </span>

                          <button

                            disabled={currentFunTimeIndex === GRADE_2_LESSONS[`unit_${selectedUnit.id}`].activities.length - 1}

                            onClick={() => {

                              stopAllAudioOnBack();

                              const nextIdx = currentFunTimeIndex + 1;

                              setCurrentFunTimeIndex(nextIdx);

                              const act = GRADE_2_LESSONS[`unit_${selectedUnit.id}`].activities[nextIdx];

                              setSelectedActivity({ ...act, title: act.title, key: act.lessonKey, id: act.id });

                              setIsSubmitted(completedActivityKeys.includes(String(act.lessonKey)));

                            }}

                            style={{ ...styles.playBtn, backgroundColor: currentFunTimeIndex === GRADE_2_LESSONS[`unit_${selectedUnit.id}`].activities.length - 1 ? '#90A4AE' : '#1976D2', fontSize: '13px' }}

                          >

                            Bài sau

                          </button>

                        </div>

                      )}



                      <div style={styles.sidebarContentScroll}>

                        {selectedActivity.instruction && (

                          <p style={{ ...styles.quizHint, fontSize: '13px', color: '#E65100', backgroundColor: '#FFF3E0', padding: '10px', borderRadius: '8px' }}>

                            {selectedActivity.instruction}

                          </p>

                        )}



                        {selectedActivity.type === "quiz_and_say" && (

                          <div>

                            <div style={styles.quizWrapper}>

                              {selectedActivity.questions.map((q) => (

                                <div key={q.id} style={styles.questionBlock}>

                                  <p style={styles.questionText}>{q.text}</p>

                                  <div style={styles.optionsRow}>

                                    {q.options.map((opt, oIdx) => (

                                      <div key={opt.id} onClick={() => handleSelectOption(q.id, opt.id)}

                                        style={{ ...styles.optionCircle, width: 'auto', padding: '0 20px', borderRadius: '15px', backgroundColor: userAnswers[q.id] === opt.id ? '#4CAF50' : 'white', borderColor: '#CFD8DC' }}>

                                        <span style={{ color: userAnswers[q.id] === opt.id ? 'white' : '#263238' }}>

                                          {String.fromCharCode(65 + oIdx)}. {opt.label}

                                        </span>

                                      </div>

                                    ))}

                                  </div>

                                </div>

                              ))}

                            </div>



                            <div style={{ marginTop: '20px', borderTop: '2px dashed #CFD8DC', paddingTop: '15px' }}>

                              <p style={styles.quizHint}>Hãy ấn mic và đọc to câu trả lời:</p>

                              {selectedActivity.audioItems.map(item => {

                                const hasRecording = wordRecordings[item.word];

                                const isRecording = isRecordingWord === item.word;

                                const isPlayingSelf = currentPlayingAudio?.src === hasRecording;



                                return (

                                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', backgroundColor: '#F8FBFF', padding: '10px', borderRadius: '10px' }}>

                                    <span style={{ fontWeight: 'bold', flex: 1, color: '#1565C0' }}>{item.word}</span>

                                    <button disabled={isSubmitted} onClick={() => handleSpeech(item.word)}

                                      style={{ ...styles.recordBtn, padding: '6px 12px', fontSize: '13px', backgroundColor: isRecording ? '#F44336' : (hasRecording ? '#90A4AE' : '#FF8F00') }}>

                                      {isRecording ? 'Dừng' : (hasRecording ? 'Nói lại' : 'Nói')}

                                    </button>



                                    {hasRecording && (

                                      <button style={{ ...styles.listenSelfBtn, padding: '6px 12px', fontSize: '13px', backgroundColor: isPlayingSelf ? '#E91E63' : '#4CAF50' }}

                                        onClick={() => isPlayingSelf ? stopAllAudioOnBack() : playWordAudio(hasRecording)}>

                                        {isPlayingSelf ? 'Dừng' : 'Nghe'}

                                      </button>

                                    )}



                                  </div>

                                );

                              })}

                            </div>

                          </div>

                        )}



                        {selectedActivity.type === "reflex_game" && (

                          <div style={styles.quizWrapper}>

                            {selectedActivity.questions.map((q) => (

                              <div key={q.id} style={{ ...styles.questionBlock, backgroundColor: '#FAFAFA', padding: '15px', borderRadius: '15px' }}>

                                <p style={styles.questionText}>{q.text}</p>

                                <button style={{ ...styles.playBtn, width: '100%', marginBottom: '15px', padding: '10px' }} onClick={() => playWordAudio(`/assets/audio/${q.audio}`)}>

                                  Nghe Audio

                                </button>



                                <div style={styles.optionsRow}>

                                  {q.options.map((opt, oIdx) => (

                                    <div key={opt.id} onClick={() => handleSelectOption(q.id, opt.id)}

                                      style={{ ...styles.optionCircle, flex: 1, height: '50px', borderRadius: '15px', backgroundColor: userAnswers[q.id] === opt.id ? '#FF9800' : 'white', borderColor: '#FF9800' }}>

                                      <span style={{ color: userAnswers[q.id] === opt.id ? 'white' : '#FF9800' }}>

                                        {String.fromCharCode(65 + oIdx)}. {opt.label}

                                      </span>

                                    </div>

                                  ))}

                                </div>

                              </div>

                            ))}

                          </div>

                        )}





                        {(selectedActivity.type === "quiz" || selectedActivity.questions) && selectedActivity.type !== "quiz_and_say" && selectedActivity.type !== "reflex_game" && (

                          <div style={styles.quizWrapper}>

                            {(selectedActivity.mainAudio || selectedActivity.audio) && (

                              <button

                                style={{ ...styles.playBtn, width: '100%', padding: '15px', marginBottom: '20px', backgroundColor: '#4CAF50', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}

                                onClick={() => playWordAudio(`/assets/audio/${selectedActivity.mainAudio || selectedActivity.audio}`)}

                              >

                                NGHE AUDIO

                              </button>

                            )}



                            {selectedActivity.questions.map((q) => (

                              <div key={q.id} style={styles.questionBlock}>

                                <p style={styles.questionText}>{q.text || `Câu ${q.id}:`}</p>

                                <div style={styles.optionsRow}>

                                  {q.options.map((opt, oIdx) => (

                                    <div key={opt.id} onClick={() => handleSelectOption(q.id, opt.id)}

                                      style={{ ...styles.optionCircle, width: 'auto', padding: '0 25px', borderRadius: '15px', backgroundColor: userAnswers[q.id] === opt.id ? '#4CAF50' : 'white', borderColor: '#CFD8DC' }}>

                                      <span style={{ color: userAnswers[q.id] === opt.id ? 'white' : '#263238' }}>

                                        {String.fromCharCode(65 + oIdx)}. {opt.label}

                                      </span>

                                    </div>

                                  ))}

                                </div>

                              </div>

                            ))}

                          </div>

                        )}



                        {selectedActivity.type === "record" && selectedActivity.audioItems && (

                          <div style={styles.audioList}>

                            {selectedActivity.audioItems.map(item => {

                              const hasRecording = wordRecordings[item.word];

                              const isRecording = isRecordingWord === item.word;

                              const isPlayingSelf = currentPlayingAudio?.src === hasRecording;



                              return (

                                <div key={item.id} style={styles.audioCard}>

                                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px'}}>

                                    <span style={styles.wordMain}>{item.word}</span>

                                    {item.label && <span style={{ fontSize: '13px', color: '#546E7A', fontWeight: '500' }}>({item.label})</span>}

                                    {isRecording && <span style={styles.recordingBadge}>Đang thu...</span>}

                                  </div>



                                  <div style={styles.cardActions}>

                                    {!selectedActivity.hideListenButton && (

                                      <button style={styles.playBtn} onClick={() => playWordAudio(`/assets/audio/${item.audio}`)}>Nghe</button>

                                    )}



                                    <button

                                      disabled={isSubmitted}

                                      style={{...styles.recordBtn, backgroundColor: isSubmitted ? '#B0BEC5' : (isRecording ? '#F44336' : (hasRecording ? '#90A4AE' : '#FF8F00')), cursor: isSubmitted ? 'not-allowed' : 'pointer'}}

                                      onClick={() => handleSpeech(item.word)}

                                    >



                                      {isRecording ? 'Dừng' : (hasRecording ? 'Nói lại' : 'Luyện nói')}

                                    </button>



                                    {hasRecording && (

                                      <button

                                        style={{...styles.listenSelfBtn, backgroundColor: isPlayingSelf ? '#E91E63' : '#4CAF50'}}

                                        onClick={() => isPlayingSelf ? stopAllAudioOnBack() : playWordAudio(hasRecording)}

                                      >



                                        {isPlayingSelf ? 'Dừng' : 'Nghe'}

                                      </button>

                                    )}

                                  </div>

                                </div>

                              )

                            })}

                          </div>

                        )}







                        {selectedActivity.type === "write" && (

                          <div style={{ padding: '20px', backgroundColor: '#F1F8E9', borderRadius: '15px', border: '1px solid #C8E6C9', textAlign: 'center' }}>

                            <FiEdit3 size={36} color="#4CAF50" style={{ marginBottom: '10px' }} />

                            <h4 style={{ color: '#2E7D32', margin: '0 0 10px 0', fontSize: '16px' }}>BÀI TẬP LUYỆN CHỮ: {selectedActivity.traceText}</h4>

                            <p style={{ color: '#455A64', fontSize: '14px', lineHeight: '1.6', margin: 0, fontWeight: '500' }}>

                              {selectedActivity.instruction || "Học sinh hãy luyện viết chữ theo mẫu trong sách vào vở thật đẹp nhé!"}

                            </p>

                          </div>

                        )}

                      </div>



                      <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '2px solid #ECEFF1', display: 'flex', flexDirection: 'column', gap: '10px' }}>

                        <button

                          disabled={isSubmitted}

                          onClick={handleSubmitActivity}

                          style={{

                            ...styles.completeBtn,

                            width: '100%',

                            marginTop: 0,

                            backgroundColor: isSubmitted ? '#757575' : '#4CAF50',

                            cursor: isSubmitted ? 'not-allowed' : 'pointer',

                            display: 'flex',

                            alignItems: 'center',

                            justifyContent: 'center',

                            gap: '10px'

                          }}

                        >

                          <FiSend /> {isSubmitted ? "ĐÃ NỘP BÀI HOÀN THÀNH" : "NỘP BÀI"}

                        </button>



                        <button

                          onClick={handleRedoActivity}

                          style={{

                            ...styles.completeBtn,

                            width: '100%',

                            marginTop: 0,

                            backgroundColor: '#FF9800',

                            display: 'flex',

                            alignItems: 'center',

                            justifyContent: 'center',

                            gap: '10px'

                          }}



                        >

                          <FiRefreshCw /> LÀM LẠI BÀI TẬP NÀY

                        </button>



                 

                        {GRADE_CONFIG[selectedGradeId]?.units?.find(u => String(u.id) === String(selectedUnit.id))?.type === "funtime" && (

                          <button onClick={() => handleCompleteUnit(selectedUnit.id)} style={{ ...styles.completeBtn, width: '100%', marginTop: 0, backgroundColor: '#FF8F00' }}>

                            HOÀN THÀNH

                          </button>

                        )}

                      </div>

                   </div>

                </div>

              )}

            </>

          )}

        </div>

        {activeTab !== 'parent' && <Footer />}

      </div>



      {/* ⚡ HỘP THOẠI POP-UP THÔNG BÁO TỰ CHẾ ĐỒNG BỘ THẨM MỸ (CUSTOM DIALOG MODAL) */}



      {customAlert.show && (

        <div style={modalStyles.overlay}>

          <div style={modalStyles.modalBox}>

            <div style={{ fontSize: '40px', marginBottom: '15px' }}>

              {customAlert.type === 'success' ? '🎉' : customAlert.type === 'warning' ? '⚠️' : customAlert.type === 'error' ? '❌' : '💡'}

            </div>

            <h3 style={modalStyles.modalTitle}>{customAlert.title}</h3>

            <p style={modalStyles.modalSubText}>{customAlert.message}</p>

            <div style={modalStyles.btnRow}>

              {customAlert.showCancel && (

                <button

                  onClick={() => setCustomAlert(prev => ({ ...prev, show: false }))}

                  style={{ ...modalStyles.btn, backgroundColor: '#ECEFF1', color: '#546E7A' }}

                >



                  HỦY BỎ



                </button>



              )}



              <button



                onClick={() => {

                  setCustomAlert(prev => ({ ...prev, show: false }));

                  if (customAlert.onConfirm) customAlert.onConfirm();

                }}

                style={{ ...modalStyles.btn, backgroundColor: customAlert.type === 'error' ? '#EF5350' : '#4CAF50', color: 'white' }}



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







// --- BỘ STYLE CSS MỚI CHO POP-UP DIALOG (BO GÓC 24PX, BLUR NỀN PHẲNG) ---



const modalStyles = {

  overlay: {

    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,

    backgroundColor: 'rgba(38, 50, 56, 0.4)',

    display: 'flex', justifyContent: 'center', alignItems: 'center',

    zIndex: 99999,

    backdropFilter: 'blur(5px)'

  },

  modalBox: {

    backgroundColor: 'white', padding: '35px 30px', borderRadius: '24px',

    width: '380px', textAlign: 'center',

    boxShadow: '0 20px 50px rgba(0,0,0,0.15)',

  },

  modalTitle: { margin: '0 0 10px 0', color: '#1A237E', fontSize: '20px', fontWeight: 'bold' },

  modalSubText: { color: '#546E7A', fontSize: '14px', margin: '0 0 25px 0', fontWeight: '500', lineHeight: '1.5' },

  btnRow: { display: 'flex', gap: '15px', justifyContent: 'center' },

  btn: {

    flex: 1, height: '45px', border: 'none', borderRadius: '12px',

    fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s'

  }

};



const styles = {

  mainLayout: { display: 'flex', height: '100vh', backgroundColor: '#F8FBFF', overflow: 'hidden' },

  contentContainer: { flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' },

  scrollableContent: { flex: 1, padding: '20px 30px', overflowY: 'auto' },

  choiceWrapper: { width: '100%' },

  bookFlex: { display: 'flex', gap: '30px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '20px' },

  bigChoiceCard: { flex: '0 1 280px', borderRadius: '35px', padding: '25px 20px', textAlign: 'center', cursor: 'pointer', backgroundColor: 'white', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' },

  bigIconCircle: { width: '100%', height: '220px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow:'hidden', borderRadius:'15px' },

  bookCoverImg: { width: '100%', height: '100%', objectFit: 'contain' },

  choiceTitle: { fontSize: '18px', color: '#1A237E', fontWeight: 'bold', marginBottom:'15px' },

  actionBtn: { width: '100%', padding: '12px', borderRadius: '15px', border: 'none', color: 'white', fontWeight: 'bold', cursor: 'pointer' },

  mapArea: { width: '100%' },

  mapContainer: { backgroundColor: 'white', borderRadius: '40px', padding: '60px 40px 40px 40px', position: 'relative', border: '8px solid #E1F5FE', minHeight: '400px' },

  semesterTag: { position: 'absolute', top: '-25px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#FF5252', color: 'white', padding: '12px 50px', borderRadius: '30px', fontWeight: 'bold', fontSize: '18px' },

  unitsGridWrapper: { display: 'flex', flexWrap: 'wrap', gap: '30px', justifyContent: 'center' },

  unitNodeWrapper: { position: 'relative' },

  unitNodeCircle: { width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '5px solid white', color: 'white', boxShadow: '0 6px 15px rgba(0,0,0,0.15)' },

  nodeText: { textAlign: 'center', display: 'flex', flexDirection: 'column' },

  nodeLabel: { fontSize: '12px', fontWeight: 'bold' },

  nodeNum: { fontSize: '32px', fontWeight: 'bold' },

  lockBadge: { position: 'absolute', top: '-5px', right: '-5px', backgroundColor: '#FFA000', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white', zIndex: 2 },

  lessonContainer: { maxWidth: '800px', margin: '0 auto' },

  lessonCard: { backgroundColor: 'white', borderRadius: '15px', marginBottom: '15px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },

  lessonHeader: { padding: '15px 25px', display: 'flex', justifyContent: 'space-between', backgroundColor: '#E1F5FE', cursor: 'pointer', fontWeight: 'bold', color: '#01579B' },

  activityList: { padding: '5px 0' },

  activityItem: { padding: '12px 25px', display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', borderBottom: '1px solid #f9f9f9' },

  activityLayout: { display: 'flex', gap: '20px', height: '82vh' },

  pdfColumn: { flex: 2, display: 'flex', flexDirection: 'column', backgroundColor: 'white', borderRadius: '20px', padding: '15px' },

  sidebarColumn: { flex: 1, backgroundColor: 'white', borderRadius: '20px', padding: '20px', display: 'flex', flexDirection: 'column' },

  sidebarTitle: { color: '#1A237E', borderBottom: '2px solid #E3F2FD', paddingBottom: '10px', marginBottom: '20px' },

  sidebarContentScroll: { flex: 1, overflowY: 'auto' },

  audioList: { display: 'flex', flexDirection: 'column', gap: '15px' },

  audioCard: { backgroundColor: '#F8FBFF', borderRadius: '15px', padding: '15px', border: '1px solid #E3F2FD' },

  wordMain: { fontSize: '20px', fontWeight: 'bold', color: '#1565C0', display: 'block', marginBottom: '10px' },

  cardActions: { display: 'flex', gap: '10px' },

  playBtn: { flex: 1, padding: '8px', backgroundColor: '#1976D2', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },

  recordBtn: { flex: 1, padding: '8px', backgroundColor: '#FF8F00', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },

  listenSelfBtn: { flex: 1, padding: '8px', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },

  recordingBadge: { fontSize: '12px', color: '#F44336', fontWeight: 'bold' },

  gridContainer: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '30px' },

  gradeCard: { padding: '40px 20px', borderRadius: '24px', textAlign: 'center', cursor: 'pointer' },

  gradeText: { marginTop: '15px', color: '#1A237E', fontWeight: 'bold' },

  iconCircle: { width: '70px', height: '70px', borderRadius: '50%', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' },

  title: { color: '#1A237E', fontSize: '28px', fontWeight: 'bold', marginBottom: '20px' },

  backBtn: { border: 'none', background: 'none', color: '#1976D2', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '15px' },

  completeBtn: { marginTop: '20px', padding: '12px 30px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer' },

  pageLabel: { backgroundColor: '#E1F5FE', color: '#0288D1', padding: '4px 12px', borderRadius: '15px', fontWeight: 'bold', fontSize: '14px' },

  activityHeaderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },

  quizWrapper: { padding: '5px' },

  quizHint: { fontSize: '14px', color: '#546E7A', marginBottom: '15px', fontStyle: 'italic' },

  questionBlock: { marginBottom: '25px', paddingBottom: '15px', borderBottom: '1px solid #ECEFF1' },

  questionText: { fontWeight: 'bold', marginBottom: '12px', color: '#455A64' },

  optionsRow: { display: 'flex', gap: '15px' },

  optionCircle: { width: '45px', height: '45px', borderRadius: '50%', border: '2px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' },

};



export default StudentHome;