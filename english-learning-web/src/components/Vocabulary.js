import React, { useState } from 'react';
import { ALL_VOCAB } from '../configs/AllVocab';

const Vocabulary = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('A');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const filteredWords = ALL_VOCAB.filter(item => {
    if (searchTerm.trim() !== '') {
      const search = searchTerm.toLowerCase();
      return item.word.toLowerCase().includes(search) || 
             item.meaning.toLowerCase().includes(search);
    }
    return item.word[0].toUpperCase() === selectedLetter;
  });

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>TỪ ĐIỂN</h2>
      
      {/* Ô tìm kiếm */}
      <div style={styles.searchContainer}>
        <input 
          type="text" 
          placeholder="🔍 Tìm kiếm..." 
          style={styles.searchBar}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Thanh chọn chữ cái (Chỉ hiện khi KHÔNG tìm kiếm) */}
      {searchTerm === '' && (
        <div style={styles.alphabetBar}>
          {alphabet.map(letter => (
            <button 
              key={letter} 
              onClick={() => setSelectedLetter(letter)}
              style={{ 
                ...styles.letterBtn,
                backgroundColor: selectedLetter === letter ? '#1976D2' : '#E3F2FD',
                color: selectedLetter === letter ? 'white' : '#1976D2'
              }}
            >
              {letter}
            </button>
          ))}
        </div>
      )}

      {/* Danh sách kết quả */}
      <div style={styles.grid}>
        {filteredWords.length > 0 ? (
          filteredWords.map((item, index) => (
            <div key={index} style={styles.card}>
              <div style={styles.icon}>{item.icon}</div>
              <div style={styles.textGroup}>
                <p style={styles.word}>{item.word}</p>
                <p style={styles.meaning}>{item.meaning}</p>
              </div>
            </div>
          ))
        ) : (
          <p style={styles.noData}>Không có dữ liệu</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '20px', maxWidth: '900px', margin: 'auto', fontFamily: 'Arial, sans-serif' },
  title: { color: '#1976D2', textAlign: 'center', marginBottom: '20px' },
  searchContainer: { marginBottom: '20px' },
  searchBar: { width: '100%', padding: '15px', borderRadius: '25px', border: '2px solid #1976D2', fontSize: '16px', outline: 'none', boxSizing: 'border-box' },
  alphabetBar: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px', justifyContent: 'center' },
  letterBtn: { padding: '8px 12px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px' },
  card: { backgroundColor: '#fff', padding: '15px', borderRadius: '15px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', border: '1px solid #E3F2FD' },
  icon: { fontSize: '40px' },
  textGroup: { overflow: 'hidden' },
  word: { fontWeight: 'bold', fontSize: '18px', margin: 0, color: '#1A237E' },
  meaning: { fontSize: '14px', color: '#666', margin: 0 },
  noData: { textAlign: 'center', fontSize: '16px', color: '#90A4AE', marginTop: '40px' }
};

export default Vocabulary;