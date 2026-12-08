import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FiArrowLeft, FiVolume2, FiLock } from 'react-icons/fi';
import confetti from 'canvas-confetti';
import { GAME_DATA_CONFIG } from './configs/GameData';



// --- 1. MEMORY GAME (Giữ nguyên logic 3x2) ---
const MemoryGame = ({ data, onLogSave }) => {
  const [page, setPage] = useState(0); 
  
  // LOGIC MỚI: Nếu tổng từ <= 10, chỉ có 1 trang. Nếu > 10, chia làm 2 nửa.
  const chunkSize = data.length > 10 ? Math.ceil(data.length / 2) : data.length;
  const totalPages = Math.ceil(data.length / chunkSize);

  const paginatedData = useMemo(() => {
    return data.slice(page * chunkSize, (page + 1) * chunkSize);
  }, [data, page]);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [startTime, setStartTime] = useState(0);
  
  useEffect(() => {
    if (!paginatedData || paginatedData.length === 0) return;
    
    // Tạo mảng bài từ dữ liệu đã chia trang
    const deck = [];
    paginatedData.forEach((item, index) => {
  deck.push({
    id: item.id,
    word: item.text,
    val: item.img,
    uid: `img-${index}`
  });

  deck.push({
    id: item.id,
    word: item.text,
    val: item.text,
    uid: `txt-${index}`
  });
});
    
    setCards(deck.sort(() => Math.random() - 0.5));
    setMatchedIds([]);
    setFlipped([]);
    setStartTime(Date.now());
  }, [paginatedData]);

  const flip = (card) => {
    if (flipped.length >= 2 || matchedIds.includes(card.id)) return;
    const newFlipped = [...flipped, card];
    setFlipped(newFlipped);
    if (newFlipped.length === 2) {
      if (newFlipped[0].id === newFlipped[1].id) {
        setMatchedIds(prev => [...prev, card.id]);
        setFlipped([]);
        confetti({ particleCount: 100 });
        const latency = Date.now() - startTime;

onLogSave({
  activity_type: 'Game_Memory',
  category: 'Game',
  target_word: newFlipped[0].word,
  is_correct: true,
  latency_ms: latency
});
setStartTime(Date.now());
      } else { 
        const latency = Date.now() - startTime;
  onLogSave({
    activity_type: 'Game_Memory',
    category: 'Game',
    target_word: newFlipped[0].word,
    is_correct: false,
    latency_ms: Date.now() - startTime
});
setStartTime(Date.now());
        setTimeout(() => setFlipped([]), 800); }
    }
  };

  return (
  <div style={{
    display: 'grid',
    // Logic: Nếu số lượng thẻ ít thì chia 3 cột, nhiều hơn thì tự giãn ra
    gridTemplateColumns: cards.length > 6 ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)',
    gridAutoRows: '100px', // Đảm bảo các hàng luôn cao 100px
    gap: '15px',
    justifyContent: 'center',
    padding: '20px',
    maxWidth: '500px',
    margin: '0 auto'
  }}>
    {cards.map(c => (
      <div 
        key={c.uid} 
        onClick={() => flip(c)} 
        style={{
          ...gameStyles.card, 
          backgroundColor: (flipped.find(f=>f.uid===c.uid) || matchedIds.includes(c.id)) ? '#FFF' : '#2196F3',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)' // Thêm bóng cho thẻ đẹp hơn
        }}
      >
        {flipped.find(f=>f.uid===c.uid) || matchedIds.includes(c.id) ? c.val : '❓'}
      </div>
    ))}
  </div>
);
};

// --- 2. SCRAMBLE GAME ---
const ScrambleGame = ({ data, onLogSave }) => {
  const [idx, setIdx] = useState(0);
  const [userChars, setUserChars] = useState([]); 
  const [shuffled, setShuffled] = useState([]);   
  const [gameStatus, setGameStatus] = useState('idle');
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    if (data && data[idx]) {
      setShuffled(data[idx].text.split('').sort(() => Math.random() - 0.5));
      setUserChars([]);
      setGameStatus('idle');
      setStartTime(Date.now());
    }
  }, [data, idx]);

  const clickChar = (char, i) => {
    if (gameStatus !== 'idle') return;
    setUserChars([...userChars, char]);
    setShuffled(shuffled.filter((_, index) => index !== i));
  };

  const undoChar = (char, i) => {
    if (gameStatus !== 'idle') return;
    setShuffled([...shuffled, char]); 
    setUserChars(userChars.filter((_, index) => index !== i)); 
  };

  useEffect(() => {
    if (userChars.length === data[idx]?.text.length) {
      if (userChars.join('') === data[idx].text) {
        setGameStatus('correct');
        const latency = Date.now() - startTime;
        onLogSave({ activity_type: 'Game_Scramble',
          category: 'Game', 
    target_word: data[idx].text, 
    is_correct: userChars.join('') === data[idx].text, 
    latency_ms: Date.now() - startTime, error_type: 'Spelling_Error' });
      } else {
        setGameStatus('wrong');
        onLogSave({ activity_type: 'Game_Scramble', 
          category: 'Game',
    target_word: data[idx].text, 
    is_correct: userChars.join('') === data[idx].text, 
    latency_ms: Date.now() - startTime, error_type: 'Spelling_Error' });
        setTimeout(() => { 
            setGameStatus('idle'); 
            setUserChars([]); 
            setShuffled(data[idx].text.split('').sort(() => Math.random() - 0.5)); 
        }, 800);
      }
    }
  }, [userChars, data, idx]);

  if (!data || !data[idx]) return <div>Đang tải bài học...</div>;
  
  return <div style={{textAlign:'center'}}>
    <div style={{fontSize:'80px', marginBottom:'20px'}}>{data[idx].img}</div>
    
    <div style={{...gameStyles.answerArea, borderColor: gameStatus === 'wrong' ? '#F44336' : '#1976D2'}}>
      {userChars.map((c, i) => (
        <span key={i} onClick={() => undoChar(c, i)} style={{cursor: 'pointer', margin: '0 5px'}}>
          {c}
        </span>
      ))}
    </div>

    <div style={{marginTop:'20px'}}>
      {shuffled.map((c, i) => (
        <button key={i} onClick={() => clickChar(c, i)} style={gameStyles.charBtn}>{c}</button>
      ))}
    </div>
    
    {gameStatus === 'correct' && <button onClick={() => { setIdx((idx + 1) % data.length); setGameStatus('idle'); setUserChars([]); }} style={gameStyles.nextBtn}>TIẾP TỤC</button>}
  </div>;
};

// --- 3. HIDDEN GAME ---
const HiddenGame = ({ data, onLogSave }) => {
  const [target, setTarget] = useState(null);
  const [displayOrder, setDisplayOrder] = useState([]); 
  const [selectedId, setSelectedId] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const successAudios = ['wow_great.mp3', 'excellent.mp3', 'amazing_job.mp3'];
  const [startTime, setStartTime] = useState(0); 
  const audioRef = useRef(null); 

  const uniqueData = useMemo(() => {
    const seen = new Set();
    return data.filter(item => {
      const duplicate = seen.has(item.img);
      seen.add(item.img);
      return !duplicate;
    });
  }, [data]);

  const nextQuestion = () => {
    if (uniqueData.length === 0) return;
    const nextTarget = uniqueData[Math.floor(Math.random() * uniqueData.length)];
    setTarget(nextTarget);
    const shuffled = [...uniqueData].sort(() => Math.random() - 0.5);
    setDisplayOrder(shuffled);
    setStartTime(Date.now());
    setSelectedId(null);
    setIsCorrect(null);
  };

  useEffect(() => {
    nextQuestion();
  }, [uniqueData]);

  const playAudio = (fileName) => {
    new Audio(`/assets/audio/${fileName}`).play().catch(e => console.error(e));
  };

  const handleSelect = (d) => {
    if (isCorrect || !target) return;
    const latency = Date.now() - startTime;
    setSelectedId(d.id);
    
    if (d.id === target.id) {
      setIsCorrect('correct');
      confetti({ particleCount: 50 });
      onLogSave({ activity_type: 'Game_Hidden', 
    target_word: target.text, 
    is_correct: d.id === target.id, 
    latency_ms: Date.now() - startTime,
    category: 'Game' });
      const randomVoice = successAudios[Math.floor(Math.random() * successAudios.length)];
      playAudio(randomVoice);
      setTimeout(nextQuestion, 1500); 
    } else {
      setIsCorrect('wrong');
      onLogSave({ activity_type: 'Game_Hidden', target_word: target.text, is_correct: false, latency_ms: Date.now() - startTime, category: 'Game' });
      setTimeout(nextQuestion, 2000);
    }
  };

  if (!target) return <div>Đang tải...</div>;

  return (
  <div style={{ textAlign: 'center', marginTop: '20px', padding: '10px' }}>
    <FiVolume2 size={60} onClick={() => playAudio(target.audio)} style={gameStyles.speakerBtn} />
    
    <div style={{
      display: 'grid',
      // Grid này tự tính: 3 cột hoặc 4 cột tùy vào số từ, không bao giờ tràn hàng ngang
      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
      gap: '15px',
      marginTop: '20px',
      maxWidth: '600px', // Giới hạn vùng chứa để thẻ không bị kéo quá to
      margin: '20px auto'
    }}>
      {displayOrder.map(d => { 
        const isTarget = d.id === target.id;
        const isSelected = selectedId === d.id;
        
        let borderColor = '#ddd';
        if (isCorrect === 'correct' && isTarget) borderColor = '#4CAF50';
        if (isCorrect === 'wrong') {
          if (isSelected) borderColor = '#F44336';
          if (isTarget) borderColor = '#4CAF50';
        }

        return (
          <div key={d.id} onClick={() => handleSelect(d)} 
               style={{
                 ...gameStyles.hiddenCard, 
                 border: `4px solid ${borderColor}`,
                 opacity: (isCorrect && !isTarget) ? 0.3 : 1,
                 cursor: isCorrect ? 'default' : 'pointer',
                 fontSize: '40px', // Điều chỉnh size icon/chữ cho vừa ô
                 padding: '15px'
               }}>
            {d.img}
          </div>
        );
      })}
    </div>
  </div>
);
};

// --- MAIN GAME CENTER ---
// ⚡ THÊM CHỮ "showAlert" VÀO PROPS ĐẦU VÀO ĐỂ NHẬN HÀM TỪ FILE MẸ
const GameCenter = ({ onLogSave, styles, onBack, currentGrade, completedUnitIds, showAlert }) => {
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [currentGame, setCurrentGame] = useState(null);
  const sessionLogs = useRef([]);
  const gameSessionRef = useRef(null);//log lượt chơi

  // Reset logs mỗi khi đổi game
  useEffect(() => {
    sessionLogs.current = [];
  }, [currentGame]);

  const buildSessionData = () => {
  const logs = sessionLogs.current;

  if (
    !gameSessionRef.current ||
    logs.length === 0
  ) {
    return null;
  }

  const correctCount =
    logs.filter(l => l.is_correct).length;

  const wrongCount =
    logs.filter(l => !l.is_correct).length;

  const avgLatency =
    Math.round(
      logs.reduce(
        (sum, l) => sum + (l.latency_ms || 0),
        0
      ) / logs.length
    );

    console.log("SELECTED UNIT =", selectedUnit);
    console.log("SELECTED UNIT FULL =", JSON.stringify(selectedUnit, null, 2));
  return {
    game_type: gameSessionRef.current.game_type,
    unit_id: selectedUnit?.id,
    started_at:
      gameSessionRef.current.started_at,
    ended_at: Date.now(),
    duration_s: Math.floor(
      (Date.now() -
        gameSessionRef.current.started_at) /
        1000
    ),

    total_questions: logs.length,

    correct_count: correctCount,

    wrong_count: wrongCount,

    avg_latency_ms: avgLatency,

    logs
  };
};

  // Thêm vào GameCenter.js
useEffect(() => {
    const handleBeforeUnload = () => {

    const sessionData =
      buildSessionData();

    if (sessionData) {
        onLogSave(sessionData);
    }
};
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
}, [onLogSave]);

  // ⚡ CHẶN THÔNG MINH: Nếu học sinh chưa chọn cấp lớp, hiện Pop-up tự chế và tự đá ra màn hình chính
  useEffect(() => {
    if (!currentGrade && typeof showAlert === 'function') {
      showAlert("Nhắc nhở bé", "Vui lòng lựa chọn cấp lớp học ở màn hình Trang chủ trước khi chơi game nhé!", "info");
      onBack(); // Đẩy lùi về trang chủ để chọn lớp
    }
  }, [currentGrade, showAlert, onBack]);

  const gameData = useMemo(() => {
    if (!selectedUnit) return [];
    const gradeData = GAME_DATA_CONFIG['2']; 
    const vocabList = gradeData ? gradeData[selectedUnit.id] : [];
    return vocabList || [];
  }, [selectedUnit]);

  // Bảo vệ chặn render nếu thiếu dữ liệu khối lớp
  if (!currentGrade) return null;

  if (!selectedUnit) return (
    <div style={gameStyles.menuContainer}>
      <div style={{ width: '100%', textAlign: 'left' }}>
        <button onClick={onBack} style={styles.backBtn}><FiArrowLeft /> Quay lại</button>
      </div>
      <div style={gameStyles.mapGrid}>
        {currentGrade?.units
          ?.filter(u => u.type !== 'funtime') 
          ?.map(u => {
            const isLocked = !completedUnitIds.includes(String(u.id));
            return (
              <div key={u.id} style={{...gameStyles.unitCard, backgroundColor: isLocked ? '#CFD8DC' : '#29B6F6'}} onClick={() => !isLocked && setSelectedUnit(u)}>
                <span style={{fontSize:'12px'}}>{u.type.toUpperCase()}</span>
                <span style={{fontSize:'20px', fontWeight:'bold'}}>{u.id}</span>
                {isLocked && <FiLock />}
              </div>
            );
        })}
      </div>
    </div>
  );

  if (!currentGame) return (
    <div style={gameStyles.menuContainer}>
        <div style={{ width: '100%', textAlign: 'left' }}>
          <button onClick={() => setSelectedUnit(null)} style={styles.backBtn}><FiArrowLeft /> Đổi Unit</button>
        </div>
        <div style={gameStyles.menuGrid}>
            <div 
              style={gameStyles.menuCard} 
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)';
              }}
              onClick={() => {

  gameSessionRef.current = {
    game_type: 'Game_Memory',
    started_at: Date.now()
  };

  setCurrentGame('memory');
}}
            >
              <span style={{ fontSize: '50px' }}>🃏</span>
              <span>Memory Card</span>
            </div>

            <div 
              style={gameStyles.menuCard} 
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)';
              }}
              onClick={() => {

  gameSessionRef.current = {
    game_type: 'Game_Scramble',
    started_at: Date.now()
  };

  setCurrentGame('scramble');
}}
            >
              <span style={{ fontSize: '50px' }}>🧩</span>
              <span>Word Scramble</span>
            </div>

            <div 
              style={gameStyles.menuCard} 
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)';
              }}
              onClick={() => {

  gameSessionRef.current = {
    game_type: 'Game_Hidden',
    started_at: Date.now()
  };

  setCurrentGame('hidden');
}}
            >
              <span style={{ fontSize: '50px' }}>🔊</span>
              <span>Hidden Sounds</span>
            </div>
        </div>
    </div>
  );

  return (
    <div style={gameStyles.wrapper}>
<button
  onClick={() => {
    const sessionData =
    buildSessionData();
    if (sessionData) {
      console.log(
  "GAMECENTER SEND =>",
  JSON.stringify(sessionData, null, 2)
);
    onLogSave(sessionData);
    }

    sessionLogs.current = [];
    gameSessionRef.current = null;
    setCurrentGame(null);
  }} style={styles.backBtn}><FiArrowLeft /> Đổi trò chơi</button>

  <p style={{ 
          fontStyle: 'italic', 
          color: '#546E7A', 
          fontSize: '14px', 
          textAlign: 'center', 
          marginBottom: '20px' 
      }}>
        {currentGame === 'memory' && "Hướng dẫn: Lật 2 thẻ bài giống nhau để ghép cặp hoàn thành thử thách!"}
        {currentGame === 'scramble' && "Hướng dẫn: Nhấp vào các chữ cái để tạo thành từ đúng với hình ảnh minh họa!"}
        {currentGame === 'hidden' && "Hướng dẫn: Nghe âm thanh từ loa và chọn hình ảnh đúng tương ứng!"}
      </p>

      <div key={currentGame + selectedUnit.id}>
        {currentGame === 'memory' && <MemoryGame data={gameData} onLogSave={(log) => sessionLogs.current.push(log)} />}
        {currentGame === 'scramble' && <ScrambleGame data={gameData} onLogSave={(log) => sessionLogs.current.push(log)} />}
        {currentGame === 'hidden' && <HiddenGame data={gameData} onLogSave={(log) => sessionLogs.current.push(log)} />}
      </div>
    </div>
  );
};

const gameStyles = {
    wrapper: { padding: '20px', maxWidth: '600px', margin: 'auto' },
    menuContainer: { 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        minHeight: '70vh',
        padding: '20px'
    },
    menuGrid: {
    display: 'flex',
    flexWrap: 'wrap',          // QUAN TRỌNG: Tự động xuống dòng khi hết chỗ
    justifyContent: 'center',  // Căn giữa các ô
    gap: '15px',               // Khoảng cách giữa các ô
    padding: '20px',
    maxWidth: '800px',         // Giới hạn độ rộng để không bị dàn quá dài
    margin: '0 auto'           // Căn giữa toàn bộ vùng chứa
},
    menuCard: { 
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff', 
        width: '240px',            
        height: '340px',           
        borderRadius: '25px', 
        cursor: 'pointer', 
        boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#1A237E',
        border: '1px solid #E3F2FD',
        gap: '20px',               
        transition: 'transform 0.2s ease, box-shadow 0.2s ease' 
    },
    memoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 100px)', gap: '15px', justifyContent: 'center' },
    card: { width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '15px', cursor: 'pointer', fontSize: '24px' },
    hiddenGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '30px' },
    hiddenCard: { fontSize: '60px', padding: '30px', background: '#fff', borderRadius: '25px', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' },
    answerArea: { fontSize: '40px', borderBottom: '5px dashed', padding: '10px 40px', width: '200px', margin: 'auto' },
    charBtn: { width: '60px', height: '60px', backgroundColor: '#FFC107', borderRadius: '15px', border: 'none', fontSize: '28px', margin: '5px', cursor: 'pointer' },
    nextBtn: { padding: '15px 50px', backgroundColor: '#4CAF50', color: '#fff', borderRadius: '30px', border: 'none', marginTop: '30px', fontSize: '20px', cursor: 'pointer' },
    speakerBtn: { cursor: 'pointer', color: '#0288D1', marginBottom: '30px' },
    mainTitle: { color: '#1A237E', marginBottom: '30px' },
    mapGrid: { display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '20px', padding: '20px' },
    unitCard: { width: '80px', height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative', color: 'white', borderRadius: '15px' }
};

export default GameCenter;