require('dotenv').config();

const express = require('express');

const mysql = require('mysql2');

const cors = require('cors');

const cron = require('node-cron');



const http = require('http');

const { Server } = require('socket.io');

const app = express();

const server = http.createServer(app);

app.use(express.json());

app.use(cors());





// --- KẾT NỐI MYSQL ---

const db = mysql.createPool({

  host: process.env.DB_HOST || 'localhost',

  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,

  user: process.env.DB_USER || 'root',

  password: process.env.DB_PASSWORD || '009440',

  database: process.env.DB_NAME || 'bee_learn_db',

  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,

  waitForConnections: true,

  connectionLimit: 10,

  queueLimit: 0

}).promise();



const io = new Server(server, {

  cors: {

    origin: "*",

    methods: ["GET", "POST"]

  }

});



// lưu user online

const userSocketMap = new Map();



io.on("connection", (socket) => {

  console.log("⚡ Socket connected:", socket.id);



  socket.on("join", (userId) => {

    userSocketMap.set(userId, socket.id);

    socket.join(userId);

    console.log(`User ${userId} joined room`);

  });



  socket.on("disconnect", () => {

    for (let [userId, sockId] of userSocketMap.entries()) {

      if (sockId === socket.id) {

        userSocketMap.delete(userId);

        break;

      }

    }

  });

});



// --- API ĐĂNG KÝ (Giữ nguyên) ---

app.post('/api/register', async (req, res) => {

    const { student_name, phone, password, parent_pin } = req.body;

    const sql = "INSERT INTO users (student_name, phone, password, parent_pin) VALUES (?, ?, ?, ?)";

    try {

        await db.query(sql, [student_name, phone, password, parent_pin]);

        res.json({ message: "Đăng ký thành công!" });

    } catch (err) {

        res.status(500).json({ message: "Số điện thoại này đã được đăng ký hoặc lỗi hệ thống!" });

    }

});



// --- API ĐĂNG NHẬP (Giữ nguyên) ---

app.post('/api/login', async (req, res) => {

    const { phone, password } = req.body;

    const sql = "SELECT id, student_name, phone, parent_pin, avatar_url FROM users WHERE phone = ? AND password = ?";

    try {

        const [data] = await db.query(sql, [phone, password]);

        if (data.length > 0) res.json({ user: data[0] });

        else res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu!" });

    } catch (err) {

        res.status(500).json({ error: err.message });

    }

});



// --- QUẢN LÝ TIẾN ĐỘ TÍCH XANH MÀN HÌNH CHÍNH (Giữ nguyên) ---

app.get('/api/user-progress/:userId', async (req, res) => {

    const userId = req.params.userId;

    const sql = "SELECT completedActivityKeys, completedUnitIds FROM user_progress WHERE user_id = ?";

    try {

        const [results] = await db.query(sql, [userId]);

        if (results.length > 0) {

            const completedActivityKeys = results[0].completedActivityKeys ? JSON.parse(results[0].completedActivityKeys) : [];

            const completedUnitIds = results[0].completedUnitIds ? JSON.parse(results[0].completedUnitIds) : [];

            return res.json({ completedActivityKeys, completedUnitIds });

        } else {

            return res.json({ completedActivityKeys: [], completedUnitIds: [] });

        }

    } catch (err) {

        console.error("Lỗi lấy dữ liệu tiến độ:", err);

        res.status(500).json({ error: "Lỗi hệ thống khi tải tiến độ" });

    }

});



app.post('/api/user-progress/save', async (req, res) => {

    const { user_id, completedActivityKeys, completedUnitIds } = req.body;

    const activitiesStr = JSON.stringify(completedActivityKeys || []);

    const unitsStr = JSON.stringify(completedUnitIds || []);

    const sqlCheck = "SELECT id FROM user_progress WHERE user_id = ?";

    try {

        const [results] = await db.query(sqlCheck, [user_id]);

        if (results.length > 0) {

            const sqlUpdate = "UPDATE user_progress SET completedActivityKeys = ?, completedUnitIds = ? WHERE user_id = ?";

            await db.query(sqlUpdate, [activitiesStr, unitsStr, user_id]);

            res.json({ message: "Đã cập nhật tiến độ thành công! " });

        } else {

            const sqlInsert = "INSERT INTO user_progress (user_id, completedActivityKeys, completedUnitIds) VALUES (?, ?, ?)";

            await db.query(sqlInsert, [user_id, activitiesStr, unitsStr]);

            res.json({ message: "Đã khởi tạo và lưu tiến độ mới thành công! " });

        }

    } catch (err) {

        console.error("Lỗi đồng bộ lưu tiến độ:", err);

        res.status(500).json({ error: err.message });

    }

});



// --- API GHI NHẬN NHẬT KÝ HỌC TẬP ---

app.post('/api/learning-log', async (req, res) => {



const {

    user_id,

    unit_id,

    lesson_id,

    activity_type,

    target_word,

    category,

    is_correct,

    latency_ms

} = req.body;



if (category === 'Game') {

    return res.status(400).json({

        error: 'Game phải dùng API session'

    });

}

   

    try {

        // Lấy ngày hiện tại theo định dạng YYYY-MM-DD để ghi nhận lịch sử ngày

        const todayStr = new Date().toISOString().slice(0, 10);



        // =========================================================================

        // 1. Ghi log học tập vào bảng nhật ký tổng learning_logs

        // =========================================================================

        const sqlLog = `INSERT INTO learning_logs (user_id, unit_id, lesson_id, activity_type, target_word, category, is_correct, latency_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

        if (!unit_id) {

  return res.status(400).json({

    success: false,

    message: 'Missing unit_id'

  });

}



await db.query(sqlLog, [

  user_id,

  String(unit_id),

  lesson_id,

  activity_type,

  target_word,

  category,

  is_correct,

  latency_ms

]);

       

        // =========================================================================

        // 2. Cập nhật bảng kỹ năng trò chơi user_skill_analytics (Chỉ khi category là Game)

        // =========================================================================

        if (category === 'Game' && activity_type) {

            const sqlSkill = `INSERT INTO user_skill_analytics (user_id, memory_count, scramble_count, hidden_count)

                              VALUES (?, ?, ?, ?)

                              ON DUPLICATE KEY UPDATE

                              memory_count = memory_count + ?,

                              scramble_count = scramble_count + ?,

                              hidden_count = hidden_count + ?`;



            let m = activity_type.includes('Game_Memory') ? 1 : 0;

            let s = activity_type.includes('Game_Scramble') ? 1 : 0;

            let h = activity_type.includes('Game_Hidden') ? 1 : 0;

           

            if (m > 0 || s > 0 || h > 0) {

                await db.query(sqlSkill, [user_id, m, s, h, m, s, h]);

            }

        }



        // =========================================================================

        // 3. TỰ ĐỘNG ĐỔ DATA VÀO BẢNG progress_history (TIẾN ĐỘ NGÀY VẬT LÝ)

        // =========================================================================

        const [todayLogs] = await db.query(

            `SELECT is_correct, latency_ms FROM learning_logs WHERE user_id = ? AND DATE(created_at) = ?`,

            [user_id, todayStr]

        );

       

        if (todayLogs.length > 0) {

            const correctCount = todayLogs.filter(log => log.is_correct === 1).length;

            const scoreAvg = parseFloat(((correctCount / todayLogs.length) * 100).toFixed(2));

           

            const totalMs = todayLogs.reduce((sum, current) => sum + (current.latency_ms || 0), 0);

            const durationMin = Math.max(1, Math.round(totalMs / 1000 / 60));



            const sqlProgressHistory = `INSERT INTO progress_history (user_id, study_date, total_score_avg, total_duration_min)

                                        VALUES (?, ?, ?, ?)

                                        ON DUPLICATE KEY UPDATE total_score_avg = ?, total_duration_min = ?`;

            await db.query(sqlProgressHistory, [user_id, todayStr, scoreAvg, durationMin, scoreAvg, durationMin]);

        }



        // =========================================================================

        // 4. TỰ ĐỘNG ĐỔ DATA VÀO BẢNG achievements (STREAK CHUYÊN CẦN)

        // =========================================================================

// --- SỬA Ở ĐÂY TRONG SERVER.JS ---

const [logs] = await db.query(

    `

    SELECT DISTINCT DATE(created_at) as study_date

    FROM learning_logs

    WHERE user_id = ?

    AND (

        category = 'Game'

        OR category IN ('Speaking', 'Quiz', 'Writing')

    )

    ORDER BY study_date DESC

    `,

    [user_id]

);



let currentStreak = 0;

if (logs.length > 0) {

    const dates = logs.map(r => new Date(r.study_date).toDateString());

    const today = new Date().toDateString();

    const yesterday = new Date(Date.now() - 86400000).toDateString();

   

    if (dates[0] === today || dates[0] === yesterday) {

        currentStreak = 1;

        for (let i = 0; i < dates.length - 1; i++) {

            if ((new Date(dates[i]) - new Date(dates[i+1])) / 86400000 === 1) currentStreak++;

            else break;

        }

    }

}

const badgeName = currentStreak >= 5 ? 'Học tập bền bỉ 🏆' : 'Người mới bắt đầu';



await db.query(`DELETE FROM achievements WHERE user_id = ?`, [user_id]);

await db.query(`INSERT INTO achievements (user_id, badge_name, streak_count, last_study_date) VALUES (?, ?, ?, ?)`,

               [user_id, badgeName, currentStreak, todayStr]);



        // =========================================================================

        // 5. TỰ ĐỘNG ĐỔ DATA VÀO BẢNG custom_paths (LỘ TRÌNH TÙY CHỈNH)

        // =========================================================================

        const taskDesc = `Hoàn thành hoạt động thuộc Lesson: ${lesson_id || 'N/A'} - Unit: ${unit_id || 'N/A'}`;

        const sqlCustomPath = `INSERT INTO custom_paths (user_id, task_description, status) VALUES (?, ?, 'completed')`;

        await db.query(sqlCustomPath, [user_id, taskDesc]);



        // Trả kết quả về cho Frontend React hiển thị thông báo

        res.json({ success: true, message: "Nhật ký học tập đã được đồng bộ đa tầng thành công!" });

       

    } catch (err) {

        console.error("LỖI CƠ SỞ DỮ LIỆU:", err);

        res.status(500).json({ error: err.message });

    }

});



app.post('/api/learning/progress', async (req, res) => {

    console.log("Dữ liệu nhận được từ FE:", req.body);

    const { user_id, study_date, total_score_avg, total_duration_min } = req.body;

    const sql = `INSERT INTO progress_history

                 (user_id, study_date, total_score_avg, total_duration_min)

                 VALUES (?, ?, ?, ?)

                 ON DUPLICATE KEY UPDATE

                 total_score_avg = ?, total_duration_min = ?`;

    try {

        await db.query(sql, [user_id, study_date, total_score_avg, total_duration_min, total_score_avg, total_duration_min]);

        res.json({ message: "Đã cập nhật tiến độ ngày!" });

    } catch (err) {

        res.status(500).json({ error: err.message });

    }

});



// Ép phiên kết nạp MySQL nhận diện tiếng việt có dấu khi lưu vết lời dặn của phụ huynh

app.post('/api/parent/assign-reminder', async (req, res) => {

    const { user_id, unit_id, title, custom_message } = req.body;

    const sql = "INSERT INTO parent_reminders (user_id, unit_id, title, custom_message, is_read) VALUES (?, ?, ?, ?, 0)";

    io.to(user_id).emit("reminder:new", {

    id: Date.now(),

    title,

    message: custom_message,

    type: "parent"

});

    try {

        await db.query("SET NAMES utf8mb4");

        await db.query(sql, [user_id, unit_id, title, custom_message || null]);

        res.json({ success: true, message: "Đã phát lệnh yêu cầu con ôn tập bài!" });

    } catch (err) {

        console.error("Lỗi API phụ huynh giao bài tùy biến:", err);

        res.status(500).json({ error: "Lỗi máy chủ khi lưu lời nhắc" });

    }

});



// Đóng gói truyền trường text lời nhắn về cho học sinh hiển thị lên quả chuông không lo bị rỗng

app.get('/api/student/reminders/:userId', async (req, res) => {

    const userId = req.params.userId;

    try {

        const sql = `

            SELECT

                id,

                title COLLATE utf8mb4_unicode_ci AS title,

                message COLLATE utf8mb4_unicode_ci AS custom_message,

                'system' AS type,

                created_at

            FROM system_notifications

            WHERE user_id = ? AND is_read = 0

            UNION ALL

            SELECT

                id,

                title COLLATE utf8mb4_unicode_ci AS title,

                custom_message COLLATE utf8mb4_unicode_ci AS custom_message,

                'parent' AS type,

                created_at

            FROM parent_reminders

            WHERE user_id = ? AND is_read = 0

            ORDER BY created_at DESC

        `;

        const [rows] = await db.query(sql, [userId, userId]);

        res.json(rows || []);

    } catch (err) {

        console.error("LỖI SQL:", err);

        res.status(500).json({ error: err.message });

    }

});



app.post('/api/student/reminders/read', async (req, res) => {

    const { reminderId, type } = req.body; // Lưu ý: FE cần gửi thêm type 'system' hoặc 'parent'

    try {

        if (type === 'system') {

            await db.query("UPDATE system_notifications SET is_read = 1 WHERE id = ?", [reminderId]);

        } else {

            await db.query("UPDATE parent_reminders SET is_read = 1 WHERE id = ?", [reminderId]);

        }

        res.json({ success: true });

    } catch (err) {

        res.status(500).json({ error: err.message });

    }

});



// --- 📊 100% GIỮ VỮNG LUỒNG CÀO PHÂN TÍCH GAME ÔN TẬP PHẢN XẠ CHO PHỤ HUYNH ---

app.get('/api/analytics/:userId', async (req, res) => {

    const userId = req.params.userId;

    try {

        const [userRows] = await db.query(`SELECT id, student_name FROM users WHERE id = ?`, [userId]);

        if (userRows.length === 0) {

            return res.status(404).json({ error: "Không tìm thấy thông tin tài khoản người học này" });

        }



       // 1. Lấy tất cả ngày đã học, sắp xếp mới nhất lên đầu

      // Thay đoạn kiểm tra streak cũ bằng đoạn này
const [logs] = await db.query(
    `SELECT DISTINCT DATE_FORMAT(created_at, '%Y-%m-%d') as study_date 
     FROM learning_logs 
     WHERE user_id = ? 
     AND category IN ('Game', 'Speaking', 'Quiz', 'Writing') 
     ORDER BY study_date DESC`, [userId]
);

let streakCount = 0;
if (logs.length > 0) {
    const today = new Date();
    today.setHours(0,0,0,0);
    
    // So sánh với ngày học gần nhất
    const lastDate = new Date(logs[0].study_date);
    lastDate.setHours(0,0,0,0);
    
    // Nếu ngày gần nhất là hôm nay hoặc hôm qua
    const diffDays = (today - lastDate) / (1000 * 3600 * 24);
    
    if (diffDays <= 1) {
        streakCount = 1;
        for (let i = 0; i < logs.length - 1; i++) {
    const current = new Date(logs[i].study_date).getTime();
    const next = new Date(logs[i+1].study_date).getTime();
    
    // 86400000 ms = 1 ngày
    if ((current - next) === 86400000) { 
        streakCount++;
    } else {
        break; 
    }
}
    }
}



        const [latestStudyLog] = await db.query(`

            SELECT unit_id, activity_type, created_at as last_learned

            FROM learning_logs

            WHERE user_id = ? AND category IN ('Speaking', 'Quiz', 'Writing')

            ORDER BY created_at DESC LIMIT 1

        `, [userId]);



        let completedActivityKeys = [];

        let completedUnitIds = [];

        const [progressRows] = await db.query(`SELECT completedActivityKeys, completedUnitIds FROM user_progress WHERE user_id = ?`, [userId]);

       

        if (progressRows.length > 0) {

            completedActivityKeys = progressRows[0].completedActivityKeys ? JSON.parse(progressRows[0].completedActivityKeys) : [];

            completedUnitIds = progressRows[0].completedUnitIds ? JSON.parse(progressRows[0].completedUnitIds) : [];

        }



        let textbookProgress = {

            textbook: "Sách giáo khoa Tiếng Anh Global Success",

            grade: "2",

            unit_id: "1",

            last_learned: latestStudyLog.length > 0 ? latestStudyLog[0].last_learned : null,

            completedActivityKeys: completedActivityKeys.map(String),

            completedUnitIds: completedUnitIds.map(String)

        };



        if (latestStudyLog.length > 0) {

            const rawUnitId = String(latestStudyLog[0].unit_id);

            const rawActivityType = String(latestStudyLog[0].activity_type).toLowerCase();



            const unitMatch = rawUnitId.match(/unit_(\d+)/i);

            let unitNum = unitMatch ? unitMatch[1] : rawUnitId;

            textbookProgress.unit_id = unitNum;



            let gradeNum = "2";

            if (rawUnitId.includes("grade_")) {

                const match = rawUnitId.match(/grade_(\d+)/);

                if (match) gradeNum = match[1];

            } else if (rawActivityType.includes("grade_")) {

                const match = rawActivityType.match(/grade_(\d+)/);

                if (match) gradeNum = match[1];

            }

            textbookProgress.grade = gradeNum;

        }



        const [gameLogs] = await db.query(`

            SELECT activity_type, is_correct, latency_ms

            FROM learning_logs

            WHERE user_id = ? AND category = 'Game'

        `, [userId]);



        const [skillRows] = await db.query(`

SELECT

    activity_type,



    COUNT(*) AS totalAttempts,



    SUM(

        CASE

            WHEN is_correct = 1 THEN 1

            ELSE 0

        END

    ) AS correctCount,



    ROUND(AVG(latency_ms)) AS avgLatency



FROM learning_logs



WHERE user_id = ?

AND category = 'Game'



GROUP BY activity_type

`, [userId]);



const [unitSkillRows] = await db.query(`

SELECT

    unit_id,

    activity_type,



    COUNT(*) AS totalAttempts,



    SUM(

        CASE

            WHEN is_correct = 1 THEN 1

            ELSE 0

        END

    ) AS correctCount,



    ROUND(AVG(latency_ms)) AS avgLatency



FROM learning_logs



WHERE user_id = ?

AND category = 'Game'



GROUP BY unit_id, activity_type

`, [userId]);



        let gameAnalytics = {

            hasPlayed: false,

            totalGameTurns: 0,

            avgReflectionSeconds: 0,

            topDifficultWords: [],

            skillAnalysis: { memoryCount: 0, scrambleCount: 0, hiddenCount: 0 }

        };



        if (gameLogs.length > 0) {

            gameAnalytics.hasPlayed = true;

            gameAnalytics.totalGameTurns = gameLogs.length;



            const correctGameLogs = gameLogs.filter(log => log.is_correct === 1);

            if (correctGameLogs.length > 0) {

                const sumLatency = correctGameLogs.reduce((acc, curr) => acc + curr.latency_ms, 0);

                gameAnalytics.avgReflectionSeconds = parseFloat(((sumLatency / correctGameLogs.length) / 1000).toFixed(1));

            }



     const [gameDifficultWords] = await db.query(`

    SELECT target_word, COUNT(*) as fail_count

    FROM learning_logs

    WHERE user_id = ?

      AND is_correct = 0

      AND activity_type IN ('Game_Scramble', 'Game_Hidden')

    GROUP BY target_word

    ORDER BY fail_count DESC

    LIMIT 5

`, [userId]);



gameAnalytics.topDifficultWords = gameDifficultWords;

        }



const [sessionStats] = await db.query(`

    SELECT

        game_type,

        COUNT(*) AS total

    FROM game_sessions

    WHERE user_id = ?

    GROUP BY game_type

`, [userId]);



sessionStats.forEach(row => {

    if (row.game_type === 'Game_Memory') {

        gameAnalytics.skillAnalysis.memoryCount = row.total;

    }



    if (row.game_type === 'Game_Scramble') {

        gameAnalytics.skillAnalysis.scrambleCount = row.total;

    }



    if (row.game_type === 'Game_Hidden') {

        gameAnalytics.skillAnalysis.hiddenCount = row.total;

    }

});

       

        const [vocabCount] = await db.query(`

    SELECT COUNT(DISTINCT target_word) as total_learned

    FROM learning_logs

    WHERE user_id = ? AND is_correct = 1 AND category = 'Game'

`, [userId]);



const totalVocabLearned =

    vocabCount?.[0]?.total_learned || 0;



        let [history] = await db.query(`

            SELECT study_date, total_score_avg as score_percent, total_duration_min as duration_minutes

            FROM progress_history WHERE user_id = ? ORDER BY study_date DESC LIMIT 7

        `, [userId]);



        const learningHistory = history || [];



        if (history.length === 0) {

            const [calculatedHistory] = await db.query(`

                SELECT DATE(created_at) as study_date,

                       ROUND((SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as score_percent,

                       ROUND(SUM(latency_ms) / 1000 / 60, 1) as duration_minutes

                FROM learning_logs WHERE user_id = ? GROUP BY DATE(created_at) ORDER BY study_date DESC LIMIT 7

            `, [userId]);

            history = calculatedHistory;

        }



let skillEvaluation = {

    memory: {

        totalAttempts: 0,

        correctCount: 0,

        avgLatency: 0

    },



    scramble: {

        totalAttempts: 0,

        correctCount: 0,

        avgLatency: 0

    },



    hidden: {

        totalAttempts: 0,

        correctCount: 0,

        avgLatency: 0

    }

};



let unitSkillEvaluation = {};



skillRows.forEach(row => {



    if (row.activity_type === 'Game_Memory') {



        skillEvaluation.memory = {

            totalAttempts: row.totalAttempts,

            correctCount: row.correctCount,

            avgLatency: row.avgLatency || 0

        };

    }



    if (row.activity_type === 'Game_Scramble') {



        skillEvaluation.scramble = {

            totalAttempts: row.totalAttempts,

            correctCount: row.correctCount,

            avgLatency: row.avgLatency || 0

        };

    }



    if (row.activity_type === 'Game_Hidden') {



        skillEvaluation.hidden = {

            totalAttempts: row.totalAttempts,

            correctCount: row.correctCount,

            avgLatency: row.avgLatency || 0

        };

    }

});



unitSkillRows.forEach(row => {



    const unitKey = String(row.unit_id);



    if (!unitSkillEvaluation[unitKey]) {



        unitSkillEvaluation[unitKey] = {

            memory: {

                totalAttempts: 0,

                correctCount: 0,

                avgLatency: 0

            },



            scramble: {

                totalAttempts: 0,

                correctCount: 0,

                avgLatency: 0

            },



            hidden: {

                totalAttempts: 0,

                correctCount: 0,

                avgLatency: 0

            }

        };

    }



    if (row.activity_type === 'Game_Memory') {



        unitSkillEvaluation[unitKey].memory = {

            totalAttempts: row.totalAttempts,

            correctCount: row.correctCount,

            avgLatency: row.avgLatency || 0

        };

    }



    if (row.activity_type === 'Game_Scramble') {



        unitSkillEvaluation[unitKey].scramble = {

            totalAttempts: row.totalAttempts,

            correctCount: row.correctCount,

            avgLatency: row.avgLatency || 0

        };

    }



    if (row.activity_type === 'Game_Hidden') {



        unitSkillEvaluation[unitKey].hidden = {

            totalAttempts: row.totalAttempts,

            correctCount: row.correctCount,

            avgLatency: row.avgLatency || 0

        };

    }

});



        res.json({

    achievement: {

        streak_count: streakCount,

        badge_name: streakCount >= 5 ? 'Học tập bền bỉ 🏆' : 'Người mới bắt đầu'

    },

    textbookProgress,

    gameAnalytics,



    skill: gameAnalytics.skillAnalysis,



    skillEvaluation,



    unitSkillEvaluation,



    totalVocabLearned,

    learningHistory

});



    } catch (err) {

        console.error("Lỗi API phân tích giáo dục EdTech:", err);

        res.status(500).json({ error: "Lỗi máy chủ phân tích dữ liệu tổng thể" });

    }

});



const PORT = process.env.PORT || 5000;

const multer = require('multer');

const path = require('path');



// 1. Cho phép Express phục vụ file tĩnh từ thư mục uploads

app.use('/uploads', express.static('uploads'));



// 2. Cấu hình Multer

const storage = multer.diskStorage({

  destination: './uploads/',

  filename: (req, file, cb) => {

    // Lưu tên file theo userId, ví dụ: avatar_1.png

    cb(null, `avatar_${req.params.userId}${path.extname(file.originalname)}`);

  }

});

const upload = multer({ storage });



// 3. API Upload

app.post('/api/upload-avatar/:userId', upload.single('avatar'), async (req, res) => {

  if (!req.file) return res.status(400).json({ error: "Chưa có file ảnh" });

 

  const avatarUrl = `/uploads/${req.file.filename}`;

  try {

    await db.query('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, req.params.userId]);

    io.to(req.params.userId).emit("user:avatar_updated", {

    avatar: avatarUrl

});

    res.json({ success: true, url: avatarUrl });

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});



cron.schedule('0 8,20 * * *', async () => {

    console.log("Hệ thống đang quét nhắc nhở Streak...");

    const todayStr = new Date().toISOString().slice(0, 10);

    try {

        const [users] = await db.query('SELECT id, student_name FROM users');

        for (const user of users) {

            // 1. Kiểm tra xem hôm nay đã học chưa

            const [logs] = await db.query(

                'SELECT id FROM learning_logs WHERE user_id = ? AND DATE(created_at) = ?',

                [user.id, todayStr]

            );



            // 2. Kiểm tra xem hôm nay đã gửi thông báo nhắc Streak chưa để không spam

            const [notifications] = await db.query(

                'SELECT id FROM system_notifications WHERE user_id = ? AND title = ? AND DATE(created_at) = ?',

                [user.id, 'Nhắc nhở Streak', todayStr]

            );



            if (logs.length === 0 && notifications.length === 0) {

                const msg = `🔥 ${user.student_name} ơi, Streak sắp bay màu rồi! Học 5 phút giữ chuỗi ngay nào!`;

                await db.query(

                    'INSERT INTO system_notifications (user_id, title, message, is_read) VALUES (?, ?, ?, 0)',

                    [user.id, 'Nhắc nhở Streak', msg]

                );

                 io.to(user.id).emit("reminder:new", {

        id: Date.now(),

        title: 'Nhắc nhở Streak',

        message: msg,

        type: "system"

    });

            }

        }

    } catch (err) { console.error("Lỗi Cron Job:", err); }

});





app.post('/api/learning-log-session', async (req, res) => {

console.log("BODY RECEIVED =", req.body);

const {

    user_id,

    unit_id,

    session_data

} = req.body;





try {



    const [sessionResult] = await db.query(

        `INSERT INTO game_sessions

        (

            user_id,

            game_type,

            unit_id,

            started_at,

            ended_at,

            duration_s,

            total_questions,

            correct_count,

            wrong_count,

            avg_latency_ms

        )

        VALUES (?, ?, ?, FROM_UNIXTIME(?/1000), FROM_UNIXTIME(?/1000), ?, ?, ?, ?, ?)`,

        [

            user_id,

            session_data.game_type,

            unit_id,



            session_data.started_at,

            session_data.ended_at,



            session_data.duration_s,

            session_data.total_questions,



            session_data.correct_count,

            session_data.wrong_count,



            session_data.avg_latency_ms

        ]

    );



    const sessionId = sessionResult.insertId;



    for (const log of session_data.logs) {



        await db.query(

            `

            INSERT INTO learning_logs

            (

                session_id,

                user_id,

                unit_id,

                lesson_id,

                activity_type,

                target_word,

                category,

                is_correct,

                latency_ms

            )

            VALUES

            (?, ?, ?, ?, ?, ?, ?, ?, ?)

            `,

            [

                sessionId,

                user_id,

                unit_id,

                null,



                log.activity_type,

                log.target_word,



                'Game',



                log.is_correct ? 1 : 0,

                log.latency_ms

            ]

        );

    }



    res.json({

        success: true,

        session_id: sessionId

    });

    } catch (err) {

    console.error(err);



    res.status(500).json({

        error: err.message

    });

}

});



server.listen(PORT, () => {

    console.log(`=============================================`);

    console.log(`BEE LEARN BACKEND EDTECH ĐANG CHẠY`);

    console.log(`Địa chỉ: http://localhost:${PORT}`);

    console.log(`=============================================`);

});