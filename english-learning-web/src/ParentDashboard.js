import React, { useState, useEffect } from 'react';

import {
  FiArrowLeft, FiAlertCircle, FiClock, FiTrendingUp,
  FiZap, FiHome, FiTarget, FiStar, FiActivity, FiCheckSquare, FiSmile,
  FiChevronDown, FiChevronUp, FiCheckCircle, FiBell, FiList, FiSend
} from 'react-icons/fi';

import axios from 'axios';

import { GRADE_CONFIG } from './configs/GradeData';



const SkillBar = ({ label, count, max, color, insight }) => (
  <div style={{ padding: '15px', backgroundColor: '#F8F9FA', borderRadius: '12px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
      <span style={{ fontWeight: 'bold' }}>{label}</span>
      <span style={{ color: color, fontWeight: 'bold' }}>{Math.min(count * 5, 100)}/100</span>
    </div>
    <div style={{ height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(count * 5, 100)}%`, height: '100%', background: color }} />
    </div>
    <p style={{ marginTop: '10px', fontSize: '13px', color: '#607D8B' }}>{insight}</p>
  </div>
);
/// ================= SIDEBAR PHỤ HUYNH =================

const ParentSidebar = ({ activeTab, setActiveTab, user }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Tổng quan tiến độ SGK', icon: <FiHome /> },
    { id: 'progress', label: 'Năng lực qua Trò chơi', icon: <FiTrendingUp /> },
    { id: 'assignment', label: 'Giao việc & Lộ trình học', icon: <FiList /> },
  ];
  return (
    <div style={s.sidebar}>
      <div style={s.logoSection}>
        <div style={s.logoIcon}>🐝</div>
        <div>
          <h3 style={s.logoText}>BEE LEARN</h3>
          <p style={s.logoSub}>Phụ huynh</p>
        </div>
      </div>
      <nav style={s.nav}>
        {menuItems.map(item => (
          <div
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              ...s.navItem,
              backgroundColor: activeTab === item.id ? '#E3F2FD' : 'transparent',
              color: activeTab === item.id ? '#1976D2' : '#607D8B'
            }}
          >
            {item.icon}
            <span style={{ marginLeft: 12 }}>{item.label}</span>
          </div>
        ))}
      </nav>
      <div style={s.userCard}>
        <div style={s.avatar}>{user?.student_name?.[0] || 'P'}</div>
        <div>
          <p style={s.userName}>{user?.student_name || 'Học sinh'}</p>
          <p style={s.userRole}>Tài khoản Phụ huynh</p>
        </div>
      </div>
    </div>
  );
};
// ================= MAIN DASHBOARD PHỤ HUYNH CHUẨN EDTECH =================



const ParentDashboard = ({ user, onBack, gradeId, showAlert }) => {
  const currentGradeConfig = GRADE_CONFIG[gradeId || '2'];
  const lessonsData = currentGradeConfig?.units || [];
  const currentBook = currentGradeConfig?.books?.[0] || { name: 'Chưa có sách', pdfPath: '#' };
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [expandedUnitId, setExpandedUnitId] = useState(null);
  const [analytics, setAnalytics] = useState({
    achievement: { streak_count: 0, badge_name: '' },
    textbookProgress: null,
    gameAnalytics: {
      hasPlayed: false,
      totalGameTurns: 0,
      avgReflectionSeconds: 0,
      topDifficultWords: [],
      skillAnalysis: { memoryCount: 0, scrambleCount: 0, hiddenCount: 0 }
    },
    learningHistory: []
  });
  // State lưu trữ danh sách tiến độ thực tế bốc từ Database về để đối chiếu tích xanh
  const [dbCompletedActivities, setDbCompletedActivities] = useState([]);
  const [dbCompletedUnits, setDbCompletedUnits] = useState([]);
  // KHỐI STATE PHỤC VỤ TRANG GIAO VIỆC RIÊNG BIỆT
  const [selectedUnitKey, setSelectedUnitKey] = useState('unit_1');
  const [customMsg, setCustomMsg] = useState('');
  const [isSendingJob, setIsSendingJob] = useState(false);
  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/analytics/${user.id}?t=${Date.now()}`);
        console.log("Dữ liệu nhận được từ Server:", res.data);
        console.log(
  "completedActivityKeys =",
  res.data.textbookProgress?.completedActivityKeys
);



console.log(
  "completedUnitIds =",
  res.data.textbookProgress?.completedUnitIds
);



console.log(
  "GRADE_CONFIG units =",
  lessonsData.map(x => ({
    id: x.id,
    title: x.title
  }))
);
        if (res.data) {
  setAnalytics({
    achievement: res.data.achievement || { streak_count: 0, badge_name: '' },
    textbookProgress: res.data.textbookProgress || null,
    gameAnalytics: res.data.gameAnalytics || { hasPlayed: false, totalGameTurns: 0, avgReflectionSeconds: 0, topDifficultWords: [] },
    skill: res.data.skill || { memoryCount: 0, scrambleCount: 0, hiddenCount: 0 },
    skillEvaluation: res.data.skillEvaluation || {  
    memory: { totalAttempts: 0, correctCount: 0, avgLatency: 0 },
    scramble: { totalAttempts: 0, correctCount: 0, avgLatency: 0 },
    hidden: { totalAttempts: 0, correctCount: 0, avgLatency: 0 }
  },
    unitSkillEvaluation: res.data.unitSkillEvaluation || {},
    learningHistory: res.data.learningHistory || [],
  });
          if (res.data.textbookProgress) {
            const historyActs = res.data.textbookProgress.completedActivityKeys || [];
            const historyUnits = res.data.textbookProgress.completedUnitIds || [];
            setDbCompletedActivities(historyActs.map(String));
            setDbCompletedUnits(historyUnits.map(String));
          }
        }
      } catch (err) {
        console.error('Lỗi tải dữ liệu phân tích cho phụ huynh:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [user?.id]);
  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center', fontWeight: 'bold', color: '#1976D2' }}> Đang lấy dữ liệu hành vi thực tế từ hệ thống...</div>;
  }
  const game = analytics.gameAnalytics;



const skill = analytics.skill || {
  memoryCount: 0,
  scrambleCount: 0,
  hiddenCount: 0
};



const skillEvaluation = analytics?.skillEvaluation ?? {
  memory: { totalAttempts: 0, correctCount: 0, avgLatency: 0 },
  scramble: { totalAttempts: 0, correctCount: 0, avgLatency: 0 },
  hidden: { totalAttempts: 0, correctCount: 0, avgLatency: 0 }
};



const unitSkillEvaluation =
  analytics?.unitSkillEvaluation ?? {};



const calculateSkillScore = (data) => {
  if (!data.totalAttempts) return 0;
  const accuracy =
    data.correctCount /
    data.totalAttempts;
  const speedScore =
    Math.max(
      0,
      1 - data.avgLatency / 10000
    );
  return Math.round(
    accuracy * 70 +
    speedScore * 30
  );
};



const getAccuracy = (data) => {
  if (!data?.totalAttempts) return null;
  return Math.round(
    (data.correctCount / data.totalAttempts) * 100
  );
};
  const difficultWords = game?.topDifficultWords || [];
  // --- THUẬT TOÁN ĐẾM TIẾN ĐỘ CHẠY BẰNG DATA THỰC TẾ TỪ BACKEND ---
  const calculateDynamicProgress = (unitKey, config) => {
    const requiredKeys = [];
    if (config.type === "funtime") {
      config.activities?.forEach(act => requiredKeys.push(String(act.lessonKey)));
    } else {
      config.lessons?.forEach(lesson => {
        lesson.activities?.forEach(act => requiredKeys.push(String(act.lessonKey)));
      });
    }
    const total = requiredKeys.length;
    const completed = requiredKeys.filter(key => dbCompletedActivities.includes(key)).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const isDone = dbCompletedUnits.includes(String(config.id)) || percentage === 100;
    return { completed, total, percentage, isDone };
  };



const calculateTotalVocabLearned = () => {
  const learnedWords = new Set();
  lessonsData.forEach(unit => {
    // 1. Chỉ lấy những từ thuộc mảng vocab của unit này
    const allowedVocab = unit.vocab?.map(v => v.word.toLowerCase()) || [];
    // 2. Duyệt qua các bài học và hoạt động để tìm từ đã học
    unit.lessons?.forEach(lesson => {
      lesson.activities?.forEach(act => {
        // Chỉ đếm từ nếu activity này đã hoàn thành
        if (dbCompletedActivities.includes(String(act.lessonKey))) {
          // Lấy audioItems của activity
          const audioItems = act.contentData?.audioItems || act.audioItems || [];
          audioItems.forEach(item => {
            const word = item.word ? item.word.toLowerCase() : "";
            // 3. ĐIỀU KIỆN QUAN TRỌNG:
            // Chỉ thêm vào nếu từ đó có nằm trong mảng vocab chính thức của Unit
            if (allowedVocab.includes(word)) {
              learnedWords.add(word);
            }
          });
        }
      });
    });
  });
  console.log("Tổng số từ vựng khớp với mảng vocab đã học:", learnedWords.size);
  return learnedWords.size;
};
  // Xác định chặng hiện tại dựa trên dữ liệu thật
  const currentLearningUnit = Object.entries(lessonsData).find(([key, config]) => {
     const stats = calculateDynamicProgress(key, config);
     return !stats.isDone;
  }) || Object.entries(lessonsData)[0];
  const currentUnitConfig = currentLearningUnit[1];
  const currentStats = calculateDynamicProgress(currentLearningUnit[0], currentUnitConfig);
  const handleSendCustomAssignment = async () => {
    const targetConfig = lessonsData[selectedUnitKey];
    if (!targetConfig) return;
    try {
      setIsSendingJob(true);
      await axios.post('http://localhost:5000/api/parent/assign-reminder', {
        user_id: user.id,
        unit_id: targetConfig.id,
        title: `Phụ huynh nhắc nhở ôn tập lại: ${targetConfig.title}`,
        custom_message: customMsg.trim() || "Bấm 'Làm lại bài tập' để luyện tập thêm phiên mới!"
      });
      // ⚡ DÙNG POP-UP TỰ CHẾ THAY CHO ALERT
      if (showAlert) {
            showAlert(
                "🎉 Gửi thành công",
                `Lời dặn đã được gửi đến học sinh: [${targetConfig.title}]!`,
                "success"
            );
        }
      setCustomMsg('');
    } catch (err) {
      console.error("Lỗi sập API giao bài chuyên biệt:", err);
      showAlert("Lỗi", "Không thể truyền lệnh thông báo!", "error");
    } finally {
      setIsSendingJob(false);
    }
  };



const generateLearningDiagnosis = () => {
  const memory = skillEvaluation?.memory || {};
  const scramble = skillEvaluation?.scramble || {};
  const hidden = skillEvaluation?.hidden || {};
  const calcAccuracy = (s) =>
    s.totalAttempts > 0
      ? s.correctCount / s.totalAttempts
      : null;
  const memoryScore = calcAccuracy(memory);
  const scrambleScore = calcAccuracy(scramble);
  const hiddenScore = calcAccuracy(hidden);
  const skills = [
    {
      name: "Ghi nhớ từ vựng",
      score: memoryScore,
      insight:
        memoryScore === null
          ? "Chưa có dữ liệu đánh giá."
          : memoryScore < 0.6
          ? "Học sinh ghi nhớ chưa ổn định."
          : "Khả năng ghi nhớ tốt."
    },
    {
      name: "Chính tả từ",
      score: scrambleScore,
      insight:
        scrambleScore === null
          ? "Chưa có dữ liệu đánh giá."
          : scrambleScore < 0.6
          ? "Sai thứ tự chữ cái thường xuyên."
          : "Chính tả ổn định."
    },
    {
      name: "Nghe hiểu",
      score: hiddenScore,
      insight:
        hiddenScore === null
          ? "Chưa có dữ liệu đánh giá."
          : hiddenScore < 0.6
          ? "Khả năng nghe chưa ổn định."
          : "Nghe hiểu tốt."
    }
  ];
  const validSkills = skills.filter(
    skill => skill.score !== null
  );
  const weakest =
    validSkills.length > 0
      ? [...validSkills].sort(
          (a, b) => a.score - b.score
        )[0]
      : null;
  return {
    weakest,
    skills
  };
};
  const diagnosis = generateLearningDiagnosis();
  const totalVocabLearned = calculateTotalVocabLearned();
  const totalUnits = Object.keys(lessonsData).length;
  const completedCount = dbCompletedUnits.length;
  const progressRatio = totalUnits > 0 ? (completedCount / totalUnits) : 0;
  return (
    <div style={pStyles.container}>
      <ParentSidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
      <main style={{ ...pStyles.main, overflowY: 'auto', paddingBottom: '100px' }}>
        <header style={pStyles.header}>
          <div>
            <h1 style={styles.title}>
              {activeTab === 'dashboard' && 'Mục 1: Tổng quan tiến độ SGK'}
              {activeTab === 'progress' && 'Mục 2: Năng lực qua Trò chơi'}
              {activeTab === 'assignment' && 'Mục 3: Giao việc & Lộ trình học'}
            </h1>
            <p style={styles.subTitle}>Phân tích dữ liệu dựa trên lịch sử học tập của học sinh.</p>
          </div>
          <button onClick={onBack} style={styles.backBtn}>
            <FiArrowLeft /> Trang chủ Học sinh
          </button>
        </header>
        {/* TAB 1 */}
        {activeTab === 'dashboard' && (
          <div style={pStyles.dashboardGrid}>
            <div style={styles.col}>
              <div style={pStyles.streakCard}>
                <FiZap size={40} color="#FFC107" />
                <h2 style={styles.bigNumber}>{analytics.achievement?.streak_count || 0}</h2>
                <p style={styles.whiteText}>Learning Streak</p>
                <p style={styles.smallWhite}>Chuỗi lửa chuyên cần học tập của học sinh 🔥</p>
              </div>
              <div style={{ ...pStyles.card, display: 'flex', alignItems: 'center', gap: '20px', backgroundColor: '#FFF8E1' }}>
  <div style={{ fontSize: '40px' }}>🌟</div>
  <div>
    <h2 style={{ margin: 0, fontSize: '32px', color: '#FF8F00' }}>{dbCompletedUnits.length * 10}</h2>
    <p style={{ margin: 0, fontWeight: 'bold', color: '#5D4037' }}>Sao tích lũy</p>
  </div>
</div>
              <div style={pStyles.card}>
                <h3 style={styles.cardTitle}>
                  <FiCheckSquare color="#4CAF50" /> Trạng thái làm bài theo SGK
                </h3>
                <div style={{ padding: '15px', backgroundColor: '#F4FBF7', borderRadius: '18px', border: '1px solid #C8E6C9', marginBottom: '15px' }}>
                  <p style={{ margin: 0, fontWeight: 'bold', color: '#1B5E20', fontSize: '15px' }}>
                    📖 Giáo trình: {currentBook.name}
                  </p>
                  <p style={{ margin: '8px 0 0 0', fontWeight: 'bold', color: '#2E7D32', fontSize: '14px' }}>
                    🎯 Phân phối: {currentGradeConfig.name} — Bài học hiện tại: {currentUnitConfig.title}
                  </p>
                  <p style={{ margin: '12px 0 6px 0', fontSize: '14px', color: '#37474F', fontWeight: '600' }}>
                    ✅ Tiến độ hiện tại: <span style={{color: '#4CAF50', fontSize: '18px'}}>{currentStats.completed}</span> / {currentStats.total} hoạt động
                  </p>
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 'bold', color: '#2E7D32', marginBottom: '5px' }}>
                      <span>Tỷ lệ hoàn thành:</span>
                      <span>{currentStats.percentage}%</span>
                    </div>
                    <div style={{ width: '100%', height: '10px', backgroundColor: '#E8F5E9', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${currentStats.percentage}%`, height: '100%', backgroundColor: currentUnitConfig.type === 'funtime' ? '#FF9800' : '#4CAF50', transition: 'width 0.5s' }}></div>
                    </div>
                  </div>
                </div>
                <div style={{ borderTop: '1px dashed #CFD8DC', paddingTop: '15px' }}>
                  <p style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold', color: '#546E7A' }}>📋 Lịch sử tiến trình học tập:</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {Object.entries(lessonsData).map(([key, config]) => {
                      const uStats = calculateDynamicProgress(key, config);
                      const isExpanded = expandedUnitId === config.id;
                      return (
                        <div key={config.id} style={{ border: '1px solid #ECEFF1', borderRadius: '16px', backgroundColor: '#FCFCFC', overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.01)' }}>
                          <div
                            onClick={() => setExpandedUnitId(isExpanded ? null : config.id)}
                            style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: isExpanded ? '#F5F7FA' : '#FCFCFC' }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: '600', color: '#37474F' }}>
                              {uStats.isDone ? <FiCheckCircle color="#4CAF50" size={18} /> : <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#29B6F6' }} />}
                              {config.title}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#78909C', fontWeight: 'bold' }}>
                              <span style={{ color: uStats.isDone ? '#2E7D32' : '#0288D1', backgroundColor: uStats.isDone ? '#E8F5E9' : '#E1F5FE', padding: '4px 10px', borderRadius: '10px' }}>
                                {uStats.completed}/{uStats.total} Bài làm ({uStats.percentage}%)
                              </span>
                              {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                            </div>
                          </div>
                          {isExpanded && (
                            <div style={{ padding: '15px 20px', backgroundColor: '#F8F9FA', borderTop: '1px solid #ECEFF1', fontSize: '13px', color: '#455A64' }}>
                              {config.type === "funtime" ? (
                                config.activities?.map(act => {
                                  const isActDone = dbCompletedActivities.includes(String(act.lessonKey));
                                  return (
                                    <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px dashed #E0E0E0' }}>
                                      <span style={{ color: isActDone ? '#2E7D32' : '#90A4AE', fontWeight: 'bold' }}>{isActDone ? "✓ Hoàn thành" : "○ Chưa làm"}</span>
                                      <span style={{ fontWeight: isActDone ? '500' : 'normal', flex: 1, marginLeft: '15px', textAlign: 'left' }}>{act.title}</span>
                                    </div>
                                  );
                                })
                              ) : (
                                config.lessons?.map(lesson => (
                                  <div key={lesson.id} style={{ marginBottom: '12px' }}>
                                    <span style={{ fontWeight: 'bold', color: '#0288D1', display: 'block', marginBottom: '4px' }}>Lesson {lesson.id}</span>
                                    {lesson.activities?.map(act => {
                                      const isActDone = dbCompletedActivities.includes(String(act.lessonKey));
                                      return (
                                        <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0 6px 15px', borderBottom: '1px dashed #E5E9EC' }}>
                                          <span style={{ color: isActDone ? '#2E7D32' : '#90A4AE', fontWeight: 'bold' }}>{isActDone ? "✓ Hoàn thành" : "○ Chưa làm"}</span>
                                          <span style={{ flex: 1, marginLeft: '15px', textAlign: 'left' }}>{act.title}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
            <div style={styles.col}>
              <div style={{ ...pStyles.card, backgroundColor: '#FFFDE7', border: '1px solid #FFF59D' }}>
                <h3 style={styles.cardTitle}><FiTarget color="#F57F17" /> Nhắc nhở dành cho Phụ huynh</h3>
                <p style={{ margin: 0, color: '#5D4037', fontWeight: '500', fontSize: '14px', lineHeight: '1.6' }}>
  {progressRatio >= 0.9
    ? `🎉 Tuyệt vời! Bạn ${user?.student_name || 'Học sinh'} đã xuất sắc hoàn thành gần như toàn bộ lộ trình học tập. Phụ huynh có thể sang Tab giao việc để dặn dò học sinh ôn tập nhé! 🏆`
    : `${user?.student_name || 'Học sinh'} đang miệt mài chinh phục kiến thức. Phụ huynh hãy đồng hành và nhắc con hoàn thành nốt các chặng chưa đạt tích xanh nhé! ✨`}
</p>
              </div>
            </div>
          </div>
        )}
        {/* TAB 2: ĐỒ THỊ TRÒ CHƠI PHỤ HUYNH */}
        {activeTab === 'progress' && (
  <div style={styles.progressWrap}>
    {!game || !game.hasPlayed ? (
      <div style={{ padding: '40px', textAlign: 'center', backgroundColor: 'white', borderRadius: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <div style={{fontSize: '60px', marginBottom: '15px'}}>🎮</div>
        <h3 style={{color: '#1A237E', margin: '0 0 10px 0'}}>Học sinh đang trong hành trình khám phá!</h3>
        <p style={{color: '#78909C', maxWidth: '550px', margin: '0 auto', fontSize: '14px', lineHeight: '1.6'}}>
          Hiện tại học sinh chưa thực hiện hoạt động trò chơi nào, phụ huynh hãy nhắc nhớ học sinh để củng cố kiến thức nhé!
        </p>
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 25 }}>
        <div style={styles.twoCol}>
          <div style={pStyles.card}>
            <h3 style={styles.cardTitle}><FiClock color="#1976D2" /> Tốc độ phản xạ tư duy</h3>
            <h1 style={{ fontSize: '54px', color: '#1976D2', margin: '10px 0', fontWeight: 'bold' }}>
              {game.avgReflectionSeconds > 0 ? game.avgReflectionSeconds : "..."}
              <span style={{fontSize: '20px'}}> giây / câu</span>
            </h1>
          </div>
          <div style={pStyles.card}>
  <h3 style={styles.cardTitle}>
    <FiStar color="#FF9800" /> Từ vựng hoàn thành
  </h3>
  <h1
    style={{
      fontSize: '54px',
      color: '#FF9800',
      margin: '10px 0',
      fontWeight: 'bold'
    }}
  >
    {totalVocabLearned}
    <span style={{ fontSize: '20px' }}> từ</span>
  </h1>
</div>
        </div>
                <div style={pStyles.card}>
                  <h3 style={styles.cardTitle}><FiActivity color="#4CAF50" /> Tần suất rèn luyện qua trò chơi</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                    <div>
                      <div style={styles.skillLabelRow}><span>🃏 Thẻ bài ghi nhớ (Memory Card)</span><span>{skill.memoryCount} lượt</span></div>
                      <div style={styles.skillBarBg}><div style={{ ...styles.skillBarFill, width: `${Math.min(skill.memoryCount * 10, 100)}%`, backgroundColor: '#FF9800' }}></div></div>
                    </div>
                    <div>
                      <div style={styles.skillLabelRow}><span>🧩 Sắp xếp chữ cái (Word Scramble)</span><span>{skill.scrambleCount} lượt</span></div>
                      <div style={styles.skillBarBg}><div style={{ ...styles.skillBarFill, width: `${Math.min(skill.scrambleCount * 10, 100)}%`, backgroundColor: '#2196F3' }}></div></div>
                    </div>
                    <div>
                      <div style={styles.skillLabelRow}><span>🔊 Nghe & chọn (Hidden Sounds)</span><span>{skill.hiddenCount} lượt</span></div>
                      <div style={styles.skillBarBg}><div style={{ ...styles.skillBarFill, width: `${Math.min(skill.hiddenCount * 10, 100)}%`, backgroundColor: '#4CAF50' }}></div></div>
                    </div>
                  </div>
                </div>
                <div style={pStyles.card}>
                  <h3 style={styles.cardTitle}><FiAlertCircle color="#F44336" /> Từ vựng học sinh thường nhầm</h3>
                  {difficultWords.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {difficultWords.map((item, index) => (
                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 15px', backgroundColor: '#FFEBEE', borderRadius: '12px' }}>
                          <span style={{ fontWeight: 'bold', color: '#C62828' }}>{item.target_word}</span>
                          <span style={{ color: '#D32F2F', fontSize: '12px', fontWeight: '600' }}>Nhầm {item.fail_count} lần</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={styles.emptyText}>Học sinh phản xạ game chuẩn xác, rất ít khi làm sai! 🎉</p>
                  )}
                </div>
<div style={pStyles.card}>
  <h3 style={styles.cardTitle}>
    Kết quả chơi Game theo từng Unit
  </h3>
  {Object.entries(unitSkillEvaluation).length === 0 ? (
    <p style={styles.emptyText}>
      Chưa có dữ liệu đánh giá theo Unit.
    </p>
  ) : (
    Object.entries(unitSkillEvaluation).map(
      ([unitKey, unitData]) => {
        const memory =
          getAccuracy(unitData.memory);
        const scramble =
          getAccuracy(unitData.scramble);
        const hidden =
          getAccuracy(unitData.hidden);
        return (
          <div
            key={unitKey}
            style={{
              marginBottom: '15px',
              padding: '15px',
              borderRadius: '12px',
              backgroundColor: '#F8F9FA'
            }}
          >
            <h4
              style={{
                margin: '0 0 10px 0',
                color: '#1A237E'
              }}
            >
              {unitKey.replace("_", " ").toUpperCase()}
            </h4>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div>
                🃏 Memory:
                <b> {memory ?? "--"}%</b>
              </div>
              <div>
                🧩 Scramble:
                <b> {scramble ?? "--"}%</b>
              </div>
              <div>
                🔊 Hidden:
                <b> {hidden ?? "--"}%</b>
              </div>
            </div>
          </div>
        );
      }
    )
  )}
</div>
             {diagnosis && (
  <div style={{ ...pStyles.card, backgroundColor: '#E8F5E9', border: '1px solid #A5D6A7' }}>
    <h3 style={{ ...styles.cardTitle, color: '#2E7D32' }}>
      ĐÁNH GIÁ CHUNG SAU CÁC LƯỢT CHƠI GAME:
    </h3>
    {/* Weakest skill highlight */}
    <div style={{
      padding: '12px',
      borderRadius: '12px',
      backgroundColor: '#FFEBEE',
      marginBottom: '15px'
    }}>
      <div style={{ fontWeight: 'bold', color: '#C62828' }}>
        Kỹ năng còn kém:
{
  diagnosis.weakest
    ? diagnosis.weakest.name
    : "Chưa đủ dữ liệu"
}
      </div>
      <div style={{ fontSize: '13px', marginTop: '6px' }}>
        {
  diagnosis.weakest
    ? diagnosis.weakest.insight
    : "Học sinh chưa tham gia trò chơi nào để hệ thống đánh giá."
}
      </div>
    </div>
    {/* All skills */}
    {diagnosis.skills.map((s, idx) => (
      <div
        key={idx}
        style={{
          marginBottom: '10px',
          padding: '10px',
          borderRadius: '10px',
          backgroundColor: '#F8F9FA'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <b>{s.name}</b>
          <span>
  {s.score === null
    ? "--"
    : `${Math.round(s.score * 100)}%`}
</span>
        </div>
        <div style={{ fontSize: '12px', color: '#607D8B', marginTop: '5px' }}>
          {s.insight}
        </div>
        {/* bar */}
        <div style={{
          height: '6px',
          background: '#E0E0E0',
          borderRadius: '4px',
          marginTop: '6px'
        }}>
          <div
            style={{
              width: `${(s.score ?? 0) * 100}%`,
              height: '100%',
              backgroundColor:
                s.score > 0.7 ? '#4CAF50'
                : s.score > 0.4 ? '#FF9800'
                : '#F44336'
            }}
          />
        </div>
      </div>
    ))}
    {/* EDTECH ACTION */}
    <div style={{
      marginTop: '15px',
      padding: '12px',
      borderRadius: '10px',
      backgroundColor: '#E3F2FD'
    }}>
     <b>LỜI KHUYẾN NGHỊ</b>
<div style={{ fontSize: '13px', marginTop: '6px' }}>
  {
    diagnosis.weakest ? (
      <>
        Hệ thống đề xuất tập trung vào:
        <b> {diagnosis.weakest.name}</b>
        {" "}trong 3–5 ngày tới.
      </>
    ) : (
      <>
        Chưa đủ dữ liệu trò chơi để đưa ra khuyến nghị.
      </>
    )
  }
</div>
    </div>
  </div>
)}
              </div>
            )}
          </div>
        )}
        {/* TAB 3: GIAO VIỆC CỦA PHỤ HUYNH */}
        {activeTab === 'assignment' && (
          <div style={{ ...pStyles.card, padding: '30px' }}>
            <div style={{ borderBottom: '2px solid #E3F2FD', paddingBottom: '15px', marginBottom: '25px' }}>
              <h2 style={{ color: '#1A237E', margin: 0, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FiBell color="#FF9800" /> Trung tâm điều phối và Cá nhân hóa lộ trình học tập
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px', color: '#37474F' }}>1. Chọn bài học học sinh cần làm lại:</label>
                <select value={selectedUnitKey} onChange={(e) => setSelectedUnitKey(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '2px solid #E0E0E0', fontWeight: '600', marginBottom: '20px', backgroundColor: '#FAFAFA' }}>
                  {Object.entries(lessonsData).map(([key, config]) => (
                    <option key={config.id} value={key}>{config.title}</option>
                  ))}
                </select>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px', color: '#37474F' }}>2. Nhập nội dung dặn dò chi tiết cho học sinh:</label>
                <textarea rows="4" value={customMsg} onChange={(e) => setCustomMsg(e.target.value)} placeholder="Nội dung..." style={{ width: '100%', padding: '15px', borderRadius: '15px', border: '2px solid #E0E0E0', fontSize: '14px', marginBottom: '20px', fontFamily: 'inherit', resize: 'none' }} />
                <button onClick={handleSendCustomAssignment} disabled={isSendingJob} style={{ width: '100%', padding: '14px', backgroundColor: '#1976D2', color: 'white', border: 'none', borderRadius: '15px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <FiSend /> {isSendingJob ? 'Đang truyền tải nội dung...' : 'GỬI'}
                </button>
              </div>
              <div style={{ backgroundColor: '#F8FBFF', borderRadius: '20px', padding: '20px', border: '1px solid #E3F2FD' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#0D47A1', fontSize: '14px', fontWeight: 'bold' }}>📍 Lộ trình học tập của học sinh:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {Object.entries(lessonsData).map(([key, config], idx) => {
                    const status = calculateDynamicProgress(key, config);
                    return (
                      <div key={config.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white', padding: '12px', borderRadius: '12px', border: '1px solid #ECEFF1' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: status.isDone ? '#4CAF50' : '#29B6F6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>{idx + 1}</div>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', color: '#37474F' }}>{config.title}</span>
                          <span style={{ fontSize: '11px', color: status.isDone ? '#2E7D32' : '#0288D1', fontWeight: 'bold' }}>
                            {status.isDone ? "✓ Đã hoàn thành" : "⚡ Chưa hoàn thành"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};





const s = {
  sidebar: {
    width: 260,
    minWidth: 260,
    height: '100vh',
    backgroundColor: 'white',
    borderRight: '1px solid #ECEFF1',
    display: 'flex',
    flexDirection: 'column',
    padding: '25px',
    boxSizing: 'border-box',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 9999
  },
  main: {
    flex: 1,
    padding: '40px',
    boxSizing: 'border-box',
  },
  logoSection: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 },
  logoIcon: { fontSize: 32 },
  logoText: { margin: 0, fontSize: 19, color: '#1A237E', fontWeight: 'bold' },
  logoSub: { margin: 0, fontSize: 12, color: '#90A4AE' },
  nav: { flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', padding: '14px 20px', borderRadius: 15, marginBottom: 10, cursor: 'pointer', fontWeight: 600, transition: '0.2s' },
  userCard: { display: 'flex', alignItems: 'center', gap: 12, padding: 15, backgroundColor: '#F8F9FA', borderRadius: 15 },
  avatar: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#1976D2', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
  userName: { margin: 0, fontSize: 14, fontWeight: 'bold' },
  userRole: { margin: 0, fontSize: 12, color: '#90A4AE' }
};



const pStyles = {
  main: {
    flex: 1,
    padding: '40px',
    boxSizing: 'border-box',
    marginLeft: '260px'
  },
  dashboardGrid: { display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 25 },
  container: { display: 'flex', backgroundColor: '#F4F7FA', minHeight: '100vh', width: '100vw' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 35 },
  card: { backgroundColor: 'white', padding: 25, borderRadius: 24, boxShadow: '0 6px 15px rgba(0,0,0,0.02)' },

streakCard: {
    background: 'linear-gradient(135deg, #FF7043, #FF5252)',
    padding: 35,
    borderRadius: 24,
    color: 'white',
    textAlign: 'center',
    boxShadow: '0 10px 20px rgba(255,82,82,0.2)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  }
};



const styles = {
  title: { color: '#1A237E', margin: 0, fontSize: 26, fontWeight: 'bold' },
  subTitle: { color: '#78909C', marginTop: 5, fontSize: 14 },
  backBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '12px 22px', borderRadius: 15, border: '1px solid #CFD8DC', backgroundColor: 'white', cursor: 'pointer', fontWeight: '600', color: '#455A64', transition: '0.2s' },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, color: '#1A237E', marginBottom: 18, fontWeight: 'bold', margin: 0 },
  bigNumber: { fontSize: 54, margin: '5px 0', fontWeight: 'bold' },
  whiteText: { fontSize: 16, fontWeight: 'bold', margin: 0 },
  smallWhite: { fontSize: 12, opacity: 0.85, margin: '4px 0 0 0' },
  col: { display: 'flex', flexDirection: 'column', gap: 25 },
  emptyText: { fontSize: 14, color: '#90A4AE', textAlign: 'center', padding: 20, margin: 0 },
  progressWrap: { display: 'flex', flexDirection: 'column', gap: 25 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 25 },
  skillLabelRow: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', color: '#37474F', marginBottom: '6px' },
  skillBarBg: { width: '100%', height: '8px', backgroundColor: '#ECEFF1', borderRadius: '5px', overflow: 'hidden' },
  skillBarFill: { height: '100%', borderRadius: '5px', transition: 'width 0.5s' }
};



export default ParentDashboard;