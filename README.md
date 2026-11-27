# SparkMatch — Dating Web App (MERN Stack)

Ứng dụng web hẹn hò và kết nối trực tuyến xây dựng theo kiến trúc **MERN Stack** (MongoDB, Express.js, React, Node.js), hỗ trợ quẹt thẻ hồ sơ, ghép đôi tự động, nhắn tin thời gian gần thực, phân quyền gói tài khoản **Standard / Premium VIP** và trang quản trị **Admin Dashboard**.

- **GitHub Repository:** https://github.com/LamLemLinh/dating-app-mern

---

## Tính năng nổi bật

### Người dùng Standard (Miễn phí)
- Đăng ký / Đăng nhập bảo mật bằng **JWT** & mã hóa mật khẩu **bcryptjs**.
- Cập nhật hồ sơ cá nhân (tên, tuổi, giới tính, thành phố, tiểu sử, sở thích) và upload nhiều ảnh đại diện từ máy tính.
- Quẹt thẻ **Khám phá (Discover)** với nút **Like** / **Pass** và bộ lọc theo **Giới tính**, **Độ tuổi**.
- Ghép đôi tự động (**It's a Match!**) khi cả hai người cùng thích nhau.
- Nhắn tin với các cặp đã Match (tự động cập nhật tin nhắn mới mỗi 3 giây).
- Gửi **Báo cáo vi phạm** trực tiếp từ thẻ hồ sơ.

### Thành viên Premium VIP
- Toàn bộ quyền lợi của tài khoản Standard.
- **Rewind (Hoàn tác)**: khôi phục lượt `Pass` gần nhất.
- **Super Like**: nổi bật trước đối phương.
- **Bộ lọc nâng cao**: lọc thêm theo **Thành phố** và **Sở thích**.
- **Ai đã thích bạn**: xem danh sách những người đã Like/Super Like mình và ghép đôi ngay lập tức.

### Quản trị viên (Admin Dashboard)
- Thống kê tổng quan hệ thống (tổng người dùng, thành viên VIP, tài khoản bị khóa, báo cáo chờ xử lý).
- **Quản lý người dùng**: tìm kiếm, Khóa / Mở khóa tài khoản (`isActive`), Nâng cấp / Hạ cấp gói **VIP Premium**.
- **Quản lý báo cáo vi phạm**: theo dõi báo cáo từ người dùng và đánh dấu **Đã xử lý (`resolved`)**.

---

## Công nghệ sử dụng

| Tầng | Công nghệ |
| :--- | :--- |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `cors`, `dotenv` |
| **Frontend** | React 18, Vite, React Router DOM v6, Axios, Tailwind CSS v4, Lucide React |
| **Database** | MongoDB (hỗ trợ cả MongoDB local cài đặt sẵn và script `npm run mongo` tích hợp qua `mongodb-memory-server`) |

---

## Cấu trúc thư mục

```text
dating-app-mern/
├── .gitignore
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js                  # Kết nối MongoDB
│   ├── controllers/               # Xử lý nghiệp vụ theo từng module
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── matchController.js
│   │   ├── messageController.js
│   │   ├── swipeController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # Xác thực JWT & kiểm tra isActive
│   │   ├── errorMiddleware.js     # Xử lý lỗi tập trung { message, stack }
│   │   ├── roleMiddleware.js      # Phân quyền authorizeRoles(...roles)
│   │   └── uploadMiddleware.js    # Cấu hình Multer lưu ảnh vào uploads/
│   ├── models/
│   │   ├── Match.js
│   │   ├── Message.js
│   │   ├── Report.js
│   │   ├── Swipe.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── matchRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── swipeRoutes.js
│   │   └── userRoutes.js
│   ├── uploads/                   # Lưu ảnh upload của người dùng
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                    # Script nạp 7 tài khoản mẫu
│   ├── server.js                  # Entry point Express server
│   └── start-mongo.js             # Script chạy MongoDB cục bộ trên cổng 27017
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── Discover.jsx
    │   │   ├── Login.jsx
    │   │   ├── MatchesChat.jsx
    │   │   ├── Profile.jsx
    │   │   └── Register.jsx
    │   ├── services/
    │   │   └── api.js             # Cấu hình Axios + Bearer token interceptor
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Tài khoản test mẫu

Sau khi chạy `npm run seed` trong `backend/`, hệ thống có sẵn **7 tài khoản mẫu** (mật khẩu chung: `123456`):

| Vai trò | Email | Mật khẩu | Hồ sơ mẫu |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | `123456` | Admin Dating App · 30 · Hà Nội |
| **Premium VIP** | `vip1@gmail.com` | `123456` | Nguyễn Minh Anh · 25 · Nữ · Hồ Chí Minh |
| **Premium VIP** | `vip2@gmail.com` | `123456` | Trần Quốc Bảo · 28 · Nam · Hà Nội |
| **Standard** | `user1@gmail.com` | `123456` | Lê Thảo Vy · 23 · Nữ · Hồ Chí Minh |
| **Standard** | `user2@gmail.com` | `123456` | Phạm Hoàng Nam · 26 · Nam · Đà Nẵng |
| **Standard** | `user3@gmail.com` | `123456` | Vũ Khánh Linh · 24 · Nữ · Hà Nội |
| **Standard** | `user4@gmail.com` | `123456` | Đặng Tuấn Kiệt · 27 · Nam · Hồ Chí Minh |

> Trang **Đăng nhập** cũng tích hợp sẵn các nút điền nhanh tài khoản mẫu để demo thuận tiện.

---

## API Endpoints chính

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `GET /me`
- **Users (`/api/users`)**: `PUT /profile`, `GET /discover`, `POST /report`
- **Swipes (`/api/swipes`)**: `POST /`, `GET /who-liked-me` *(VIP/Admin)*, `DELETE /rewind` *(VIP/Admin)*
- **Matches (`/api/matches`)**: `GET /`
- **Messages (`/api/messages`)**: `GET /:matchId`, `POST /:matchId`
- **Admin (`/api/admin`)**: `GET /users`, `PATCH /users/:id/status`, `PATCH /users/:id/role`, `GET /reports`, `PATCH /reports/:id`

---

## Hướng dẫn cài đặt & khởi chạy

### Yêu cầu môi trường
- **Node.js** >= 18 (khuyến nghị Node 20+)
- **MongoDB** chạy ở `127.0.0.1:27017` *(hoặc dùng script `npm run mongo` có sẵn trong `backend/` nếu máy chưa cài MongoDB)*

### Bước 1: Clone dự án & Cài đặt thư viện

```bash
git clone https://github.com/LamLemLinh/dating-app-mern.git
cd dating-app-mern

# Cài đặt Backend
cd backend
npm install

# Cài đặt Frontend
cd ../frontend
npm install
```

### Bước 2: Cấu hình biến môi trường

Sao chép file mẫu nếu chưa có `.env`:

- `backend/.env` (tham khảo `backend/.env.example`):
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/dating_app
  JWT_SECRET=supersecretkey123
  NODE_ENV=development
  ```
- `frontend/.env` (tham khảo `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5000
  ```

### Bước 3: Khởi động MongoDB

- **Cách A:** Nếu máy đã cài MongoDB Community Server, hãy đảm bảo dịch vụ MongoDB đang chạy ở cổng `27017`.
- **Cách B:** Nếu máy chưa cài MongoDB, mở 1 terminal riêng trong `backend/` và chạy:
  ```bash
  cd backend
  npm run mongo
  ```

### Bước 4: Nạp dữ liệu mẫu (Seed Database)

```bash
cd backend
npm run seed
```

### Bước 5: Chạy Backend & Frontend

**Terminal 1 — Backend (http://localhost:5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (http://localhost:5173):**
```bash
cd frontend
npm run dev
```

Mở trình duyệt tại **http://localhost:5173** để sử dụng ứng dụng.
