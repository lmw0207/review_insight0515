const express = require('express');
const cors = require('cors');
const path = require('path');

// 절대 경로 설정
const ROOT_PATH = path.join(__dirname, '..');
const PUBLIC_PATH = path.join(ROOT_PATH, 'public');

require('dotenv').config({ path: path.join(ROOT_PATH, '.env') });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 정적 파일 서빙
app.use(express.static(PUBLIC_PATH));

// 루트 접속 시 index.html 명시적 서빙 (Cannot GET 방지)
app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_PATH, 'index.html'));
});

// API 라우트
const analyzeHandler = require('../api/analyze');
app.post('/api/analyze', async (req, res) => {
  try {
    await analyzeHandler(req, res);
  } catch (error) {
    console.error('API 에러:', error);
    res.status(500).json({ success: false, message: '서버 내부 오류' });
  }
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
