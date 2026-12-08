# BeeLearn — Nền tảng Học Tiếng Anh Tương tác cho Học sinh Tiểu học

**BeeLearn** là ứng dụng web EdTech hỗ trợ học sinh tiểu học (trọng tâm chương trình Tiếng Anh Lớp 2 *Global Success*) học tập trực quan thông qua bài giảng SGK/SBT tương tác, kho từ vựng có phát âm, trò chơi luyện tập và hệ thống theo dõi – nhắc nhở theo thời gian thực dành cho phụ huynh.

---

## Tính năng chính

### Dành cho Học sinh (`StudentHome`)
- **Học theo lộ trình SGK / SBT**: Danh sách Unit, Lesson, Activity trực quan (*Listen and repeat, Point and say, Listen and chant, Listen and tick/circle, Look and write, Let's talk, Let's sing*) kèm âm thanh phát âm và sách giáo khoa PDF.
- **Từ vựng (`Vocabulary`)**: Tra cứu và ôn tập từ vựng theo chủ đề.
- **Trung tâm Trò chơi (`GameCenter`)**:
  - **Memory Game**: Ghép cặp hình ảnh và từ vựng.
  - **Scramble Game**: Sắp xếp chữ cái tạo thành từ đúng.
  - **Hidden Game**: Luyện phản xạ nhận diện từ vựng.
- **Hồ sơ & Thành tích (`Profile`)**: Theo dõi chuỗi ngày học (`streak`), huy hiệu, thống kê tiến độ và cập nhật ảnh đại diện.
- **Thông báo thời gian thực**: Nhận lời nhắn giao bài từ phụ huynh và nhắc nhở hệ thống qua **Socket.IO**.

### Dành cho Phụ huynh (`ParentDashboard`)
- **Tổng quan tiến độ SGK**: Theo dõi mức độ hoàn thành các Unit và bài học của học sinh.
- **Phân tích năng lực qua Trò chơi**: Thống kê số lượt chơi, tỷ lệ chính xác và thời gian phản xạ trung bình theo từng kỹ năng/Unit.
- **Giao việc & Cá nhân hóa lộ trình**: Chọn bài học cần ôn tập và gửi lời dặn dò trực tiếp tới giao diện học sinh theo thời gian thực.

---

## Công nghệ sử dụng

| Thành phần | Công nghệ |
| --- | --- |
| **Frontend** | React 19, React Router DOM 7, Axios, React Icons, Recharts, Canvas Confetti, Socket.IO Client |
| **Backend** | Node.js, Express 5, Socket.IO 4, Multer, Node-Cron, dotenv |
| **Cơ sở dữ liệu** | MySQL 8 (`mysql2`) |
| **Lưu trữ tài liệu lớn** | Git LFS (quản lý các tệp PDF sách giáo khoa/bài tập dung lượng lớn) |

---

## Cấu trúc thư mục

```text
BeeLearn/
├── bee-learn-backend/          # Backend REST API & Socket.IO server
│   ├── uploads/                # Ảnh đại diện người dùng tải lên
│   ├── .env.example            # Mẫu biến môi trường kết nối MySQL
│   ├── package.json
│   └── server.js               # Điểm khởi chạy server Express + Socket.IO + Cron
├── english-learning-web/       # Frontend React (Create React App)
│   ├── public/
│   │   └── assets/             # Audio, hình ảnh và PDF sách giáo khoa (Git LFS)
│   ├── src/
│   │   ├── components/         # Sidebar, ParentSidebar, Vocabulary, Footer, NavItem
│   │   ├── configs/            # Dữ liệu bài học, từ vựng và trò chơi
│   │   ├── App.js              # Điều phối luồng Auth -> Role -> Student/Parent
│   │   ├── LogIn.js            # Đăng nhập / Đăng ký
│   │   ├── role.js             # Chọn vai trò Học sinh / Phụ huynh (PIN)
│   │   ├── StudentHome.js      # Không gian học tập của học sinh
│   │   ├── GameCenter.js       # Các trò chơi tương tác
│   │   ├── Profile.js          # Hồ sơ và thành tích học tập
│   │   └── ParentDashboard.js  # Bảng điều khiển và giao việc cho phụ huynh
│   └── package.json
├── .gitattributes              # Cấu hình Git LFS cho *.pdf
├── .gitignore
└── README.md
```

---

## Hướng dẫn cài đặt và chạy cục bộ

### Yêu cầu hệ thống
- **Node.js** (khuyến nghị v18+)
- **MySQL** (MySQL 8.0 trở lên, cơ sở dữ liệu `bee_learn_db`)
- **Git LFS** (để tải đầy đủ các tệp PDF sách giáo khoa trong `english-learning-web/public/assets/pdfs/`)

### 1. Clone repository
```bash
git clone https://github.com/nguynkhanh04/BeeLearn.git
cd BeeLearn
git lfs pull
```

### 2. Cấu hình & chạy Backend
```bash
cd bee-learn-backend
npm install
```

Tạo tệp `.env` từ tệp mẫu `.env.example` và điền thông tin MySQL của bạn:
```bash
cp .env.example .env
```

Khởi chạy backend (mặc định chạy tại `http://localhost:5000`):
```bash
npm start
# hoặc chạy chế độ tự reload khi phát triển:
npm run dev
```

### 3. Cấu hình & chạy Frontend
Mở terminal mới tại thư mục gốc:
```bash
npm install
cd english-learning-web
npm install
npm start
```

Ứng dụng sẽ khởi chạy tại `http://localhost:3000`.

---

## Một số API chính (Backend)
- `POST /api/register` & `POST /api/login` — Đăng ký, đăng nhập tài khoản học sinh/phụ huynh
- `GET /api/user-progress/:userId` & `POST /api/user-progress/save` — Lấy và lưu tiến độ bài học
- `POST /api/learning-log` & `POST /api/learning-log-session` — Ghi nhận lịch sử học tập và phiên chơi game
- `GET /api/analytics/:userId` — Tổng hợp dữ liệu phân tích năng lực và chuỗi ngày học
- `POST /api/parent/assign-reminder`, `GET /api/student/reminders/:userId`, `POST /api/student/reminders/read` — Giao việc và đồng bộ thông báo thời gian thực
- `POST /api/upload-avatar/:userId` — Tải lên ảnh đại diện
