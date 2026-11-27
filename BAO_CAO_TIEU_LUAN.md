# BÁO CÁO TIỂU LUẬN

## ĐỀ TÀI: XÂY DỰNG ỨNG DỤNG WEB HẸN HÒ (DATING WEB APP — SPARKMATCH) THEO KIẾN TRÚC MERN STACK

---

### THÔNG TIN CHUNG

- **Tên ứng dụng:** SparkMatch — Dating Web App
- **Kiến trúc & Công nghệ:** MERN Stack (MongoDB, Express.js, ReactJS, Node.js) + Tailwind CSS
- **Mã nguồn (GitHub Repository):** https://github.com/LamLemLinh/dating-app-mern
- **Tài khoản GitHub:** https://github.com/LamLemLinh
- **Sinh viên thực hiện:** Hoàng Lâm

---

## MỤC LỤC

1. [Chương 1: Tổng quan đề tài](#chương-1-tổng-quan-đề-tài)
2. [Chương 2: Công nghệ sử dụng và Kiến trúc hệ thống](#chương-2-công-nghệ-sử-dụng-và-kiến-trúc-hệ-thống)
3. [Chương 3: Phân tích và Thiết kế hệ thống](#chương-3-phân-tích-và-thiết-kế-hệ-thống)
4. [Chương 4: Triển khai các chức năng chính](#chương-4-triển-khai-các-chức-năng-chính)
5. [Chương 5: Hướng dẫn cài đặt, dữ liệu mẫu và Kiểm thử](#chương-5-hướng-dẫn-cài-đặt-dữ-liệu-mẫu-và-kiểm-thử)
6. [Chương 6: Kết luận và Hướng phát triển](#chương-6-kết-luận-và-hướng-phát-triển)

---

## Chương 1: Tổng quan đề tài

### 1.1. Lý do chọn đề tài
Trong thời đại số, nhu cầu giao lưu, kết bạn và tìm kiếm đối tượng hẹn hò phù hợp thông qua nền tảng trực tuyến ngày càng phổ biến. Các ứng dụng hẹn hò hiện đại như Tinder, Bumble đã chứng minh hiệu quả của cơ chế tương tác trực quan (quẹt thẻ hồ sơ, ghép đôi hai chiều, trò chuyện riêng tư) kết hợp mô hình phân cấp dịch vụ (Freemium — Standard & Premium VIP).

Đề tài **SparkMatch — Dating Web App** được xây dựng nhằm áp dụng thực tiễn kiến trúc **MERN Stack**, thiết kế hệ thống RESTful API bảo mật, phân quyền theo vai trò (RBAC), quản lý tệp tin ảnh và xây dựng giao diện người dùng hiện đại, đáp ứng đa thiết bị (Responsive).

### 1.2. Mục tiêu của hệ thống
- Xây dựng hoàn chỉnh hệ thống **Backend** tách biệt theo mô hình MVC (`models`, `controllers`, `routes`, `middleware`, `config`).
- Xây dựng giao diện **Frontend** SPA mượt mà với React, React Router DOM, Axios và Tailwind CSS.
- Hỗ trợ đầy đủ nghiệp vụ hẹn hò cốt lõi: đăng ký/đăng nhập JWT, cập nhật hồ sơ kèm upload ảnh, khám phá & lọc hồ sơ, quẹt thẻ (Like / Pass / Super Like / Rewind), tự động Match khi cả hai cùng thích nhau, nhắn tin và báo cáo vi phạm.
- Phân quyền rõ ràng cho 3 nhóm người dùng: **Standard**, **Premium VIP** và **Admin**.

### 1.3. Đối tượng sử dụng
| Vai trò | Quyền hạn & Chức năng chính |
| :--- | :--- |
| **Standard** | Đăng ký/đăng nhập, quản lý hồ sơ & ảnh đại diện, quẹt Like/Pass, lọc theo giới tính & độ tuổi, ghép đôi & nhắn tin, gửi báo cáo vi phạm. |
| **Premium VIP** | Toàn bộ quyền của Standard + mở khóa **Rewind** (hoàn tác lượt Pass), **Super Like**, lọc nâng cao theo **Thành phố / Sở thích**, xem danh sách **Ai đã thích bạn**. |
| **Admin** | Quản lý toàn bộ người dùng (Khóa/Mở khóa tài khoản, Nâng cấp/Hạ cấp VIP) và xử lý danh sách **Báo cáo vi phạm**. |

---

## Chương 2: Công nghệ sử dụng và Kiến trúc hệ thống

### 2.1. Công nghệ sử dụng
- **Backend:**
  - `Node.js` & `Express.js`: Xây dựng máy chủ web và hệ thống RESTful API.
  - `MongoDB` & `Mongoose`: Cơ sở dữ liệu NoSQL lưu trữ người dùng, lượt quẹt, cặp ghép đôi, tin nhắn và báo cáo.
  - `bcryptjs`: Băm mật khẩu an toàn trước khi lưu vào cơ sở dữ liệu.
  - `jsonwebtoken (JWT)`: Xác thực không trạng thái qua `Authorization: Bearer <token>`.
  - `multer`: Xử lý upload ảnh đại diện (`multipart/form-data`) và phục vụ tĩnh qua `/uploads`.
  - `cors`, `dotenv`: Cấu hình CORS và biến môi trường.
- **Frontend:**
  - `React 18` + `Vite`: Xây dựng giao diện Single Page Application tốc độ cao.
  - `React Router DOM v6`: Định tuyến client-side và bảo vệ trang theo đăng nhập/vai trò (`ProtectedRoute`).
  - `Axios`: Giao tiếp API với interceptor tự động đính kèm Bearer token.
  - `Tailwind CSS v4` & `Lucide React`: Thiết kế giao diện hiện đại tông hồng/đỏ gradient, tối ưu responsive trên desktop và mobile.

### 2.2. Kiến trúc hệ thống
Hệ thống áp dụng kiến trúc **Client – Server tách biệt**:
- **Frontend (`http://localhost:5173`)** giao tiếp với **Backend (`http://localhost:5000/api`)** qua HTTP/JSON.
- **Backend** xử lý luồng request qua các lớp: `Routes` → `Auth / Role / Upload Middleware` → `Controllers` → `Mongoose Models` → `MongoDB`, cùng lớp `errorMiddleware` xử lý lỗi tập trung trả về định dạng `{ message, stack }`.

---

## Chương 3: Phân tích và Thiết kế hệ thống

### 3.1. Thiết kế Cơ sở dữ liệu (5 Mongoose Models)

1. **`User` (`backend/models/User.js`)**
   - Các trường: `name`, `email` (unique), `password` (hash tự động qua `pre('save')`), `role` (`admin` | `premium` | `standard`, mặc định `standard`), `age`, `gender` (`male` | `female` | `other`), `bio`, `interests` (`[String]`), `city`, `photos` (`[String]`), `isActive` (`Boolean`, mặc định `true`), `timestamps`.
   - Ẩn `password` tự động qua `toJSON` transform và cung cấp phương thức `matchPassword()`.

2. **`Swipe` (`backend/models/Swipe.js`)**
   - Các trường: `fromUser` (ref `User`), `toUser` (ref `User`), `action` (`like` | `pass` | `superlike`), `timestamps`.
   - Ràng buộc unique index trên `(fromUser, toUser)` để tránh quẹt trùng.

3. **`Match` (`backend/models/Match.js`)**
   - Các trường: `users` (`[ObjectId ref User]`), `matchedAt` (`Date`, mặc định `Date.now`).

4. **`Message` (`backend/models/Message.js`)**
   - Các trường: `matchId` (ref `Match`), `sender` (ref `User`), `content` (`String`), `timestamps`.

5. **`Report` (`backend/models/Report.js`)**
   - Các trường: `reporter` (ref `User`), `reportedUser` (ref `User`), `reason` (`String`), `status` (`pending` | `resolved`, mặc định `pending`), `timestamps`.

### 3.2. Đặc tả RESTful API

| Nhóm | Method & Endpoint | Phân quyền | Mô tả chức năng |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | Đăng ký tài khoản mới (hỗ trợ chọn `standard` / `premium` để demo) |
| **Auth** | `POST /api/auth/login` | Public | Đăng nhập, kiểm tra `isActive`, cấp JWT token |
| **Auth** | `GET /api/auth/me` | Private | Lấy thông tin người dùng hiện tại |
| **Users** | `PUT /api/users/profile` | Private | Cập nhật thông tin hồ sơ & upload ảnh qua `multer` |
| **Users** | `GET /api/users/discover` | Private | Lấy danh sách user active chưa swipe; lọc `gender`, `minAge`, `maxAge` (+ `city`, `interest` cho VIP) |
| **Users** | `POST /api/users/report` | Private | Tạo báo cáo vi phạm đối với người dùng khác |
| **Swipes** | `POST /api/swipes` | Private | Lưu lượt quẹt; tự động tạo `Match` và trả `isMatch: true` nếu thích hai chiều |
| **Swipes** | `GET /api/swipes/who-liked-me` | `premium`, `admin` | Xem danh sách người đã Like / Super Like mình |
| **Swipes** | `DELETE /api/swipes/rewind` | `premium`, `admin` | Xóa lượt `pass` gần nhất để quẹt lại |
| **Matches** | `GET /api/matches` | Private | Lấy danh sách cặp đã Match kèm thông tin đối phương & tin nhắn cuối |
| **Messages** | `GET /api/messages/:matchId` | Private | Lấy lịch sử tin nhắn (chỉ thành viên trong Match mới xem được) |
| **Messages** | `POST /api/messages/:matchId` | Private | Gửi tin nhắn mới trong cuộc trò chuyện |
| **Admin** | `GET /api/admin/users` | `admin` | Lấy toàn bộ danh sách người dùng |
| **Admin** | `PATCH /api/admin/users/:id/status` | `admin` | Khóa / mở khóa tài khoản (`isActive`) |
| **Admin** | `PATCH /api/admin/users/:id/role` | `admin` | Chuyển đổi quyền giữa `standard` và `premium` |
| **Admin** | `GET /api/admin/reports` | `admin` | Xem toàn bộ báo cáo vi phạm |
| **Admin** | `PATCH /api/admin/reports/:id` | `admin` | Đánh dấu báo cáo đã xử lý (`resolved`) |

---

## Chương 4: Triển khai các chức năng chính

1. **Xác thực & Phân quyền (`AuthContext`, `ProtectedRoute`, `authMiddleware`, `roleMiddleware`):**
   - Lưu token & thông tin người dùng ở `localStorage`, tự động đồng bộ `GET /api/auth/me` khi tải lại trang.
   - Tài khoản bị Admin khóa (`isActive: false`) sẽ lập tức nhận mã lỗi `403` từ middleware và không thể tiếp tục truy cập hệ thống.
2. **Trang Đăng nhập & Đăng ký (`Login.jsx`, `Register.jsx`):**
   - Tích hợp nút điền nhanh các tài khoản mẫu (`Admin`, `VIP 1`, `VIP 2`, `User 1`, `User 2`) và cho phép chọn gói `Standard`/`Premium VIP` ngay khi đăng ký demo.
3. **Trang Khám phá (`Discover.jsx`):**
   - Thẻ hồ sơ hỗ trợ chuyển nhiều ảnh, hiển thị thông tin chi tiết, thẻ sở thích và nút **Báo cáo vi phạm**.
   - Thanh 4 nút hành động (**Rewind**, **Pass**, **Super Like**, **Like**) có hiển thị ổ khóa và hộp thoại giới thiệu nâng cấp VIP cho người dùng `Standard`.
   - Hiển thị Modal chúc mừng **"It's a Match!"** kèm nút chuyển trực tiếp vào cuộc trò chuyện ngay khi ghép đôi thành công.
4. **Trang Matches & Chat (`MatchesChat.jsx`):**
   - Chia 2 cột trực quan (responsive trên mobile).
   - Cột trái gồm 2 tab: **Danh sách Match** và **Ai đã thích bạn** (làm mờ & khóa nâng cấp VIP với tài khoản Standard; hiển thị nút Thích lại / Bỏ qua cho VIP).
   - Cột phải hiển thị khung chat tự động polling mỗi **3 giây** để nhận tin nhắn mới.
5. **Trang Hồ sơ (`Profile.jsx`):**
   - Xem trước thẻ hồ sơ trực tiếp, thêm/xóa tag sở thích, upload nhiều ảnh đại diện từ máy tính lên `/uploads` và xóa ảnh cũ.
6. **Trang Quản trị (`AdminDashboard.jsx`):**
   - Chỉ truy cập được với vai trò `admin`; cung cấp các thẻ thống kê, bảng quản lý người dùng (tìm kiếm, khóa/mở khóa, nâng/hạ VIP) và bảng quản lý báo cáo vi phạm.

---

## Chương 5: Hướng dẫn cài đặt, dữ liệu mẫu và Kiểm thử

### 5.1. Cài đặt từ GitHub

```bash
# 1. Clone mã nguồn từ GitHub
git clone https://github.com/LamLemLinh/dating-app-mern.git
cd dating-app-mern

# 2. Cài đặt thư viện Backend
cd backend
npm install

# 3. Cài đặt thư viện Frontend
cd ../frontend
npm install
```

### 5.2. Cấu hình môi trường
Tạo file `backend/.env` từ `backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/dating_app
JWT_SECRET=supersecretkey123
NODE_ENV=development
```

Tạo file `frontend/.env` từ `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000
```

### 5.3. Khởi động cơ sở dữ liệu, nạp dữ liệu mẫu & chạy ứng dụng

```bash
# Terminal 1 — Khởi động MongoDB cục bộ (nếu máy chưa có dịch vụ MongoDB chạy sẵn)
cd backend
npm run mongo

# Terminal 2 — Nạp 7 tài khoản mẫu & khởi chạy Backend (cổng 5000)
cd backend
npm run seed
npm run dev

# Terminal 3 — Khởi chạy Frontend (cổng 5173)
cd frontend
npm run dev
```

Truy cập ứng dụng tại: **http://localhost:5173**

### 5.4. Danh sách tài khoản kiểm thử mẫu (Mật khẩu chung: `123456`)

| Vai trò | Email | Họ tên | Thành phố |
| :--- | :--- | :--- | :--- |
| `admin` | `admin@gmail.com` | Admin Dating App | Hà Nội |
| `premium` | `vip1@gmail.com` | Nguyễn Minh Anh | Hồ Chí Minh |
| `premium` | `vip2@gmail.com` | Trần Quốc Bảo | Hà Nội |
| `standard` | `user1@gmail.com` | Lê Thảo Vy | Hồ Chí Minh |
| `standard` | `user2@gmail.com` | Phạm Hoàng Nam | Đà Nẵng |
| `standard` | `user3@gmail.com` | Vũ Khánh Linh | Hà Nội |
| `standard` | `user4@gmail.com` | Đặng Tuấn Kiệt | Hồ Chí Minh |

### 5.5. Kịch bản kiểm thử chính
- **Đăng nhập & Phân quyền:** Đăng nhập `user1@gmail.com` kiểm tra khóa Rewind, Super Like, lọc Thành phố/Sở thích và tab "Ai đã thích bạn"; đăng nhập `vip1@gmail.com` kiểm tra mở khóa toàn bộ tính năng VIP.
- **Luồng Match & Chat:** `vip1@gmail.com` Like `vip2@gmail.com`, sau đó đăng nhập `vip2@gmail.com` kiểm tra tab "Ai đã thích bạn" hoặc Like lại để bật Modal **"It's a Match!"** và nhắn tin hai chiều.
- **Upload ảnh & Hồ sơ:** Vào trang Profile tải ảnh từ máy tính, lưu và xác nhận ảnh hiển thị từ `/uploads/...`.
- **Quản trị Admin:** Dùng `user1@gmail.com` báo cáo một hồ sơ; đăng nhập `admin@gmail.com` vào `/admin` để xử lý báo cáo (`resolved`), nâng cấp VIP hoặc khóa tài khoản và kiểm tra tài khoản bị khóa nhận lỗi `403`.

---

## Chương 6: Kết luận và Hướng phát triển

### 6.1. Kết luận
Dự án **SparkMatch — Dating Web App** đã hoàn thành đầy đủ các yêu cầu đề ra về mặt kiến trúc, bảo mật, phân quyền và trải nghiệm người dùng trên nền tảng MERN Stack. Toàn bộ mã nguồn được tổ chức khoa học, dễ bảo trì và công khai tại: https://github.com/LamLemLinh/dating-app-mern.

### 6.2. Hướng phát triển trong tương lai
- Tích hợp **Socket.IO** cho nhắn tin thời gian thực (realtime), trạng thái đang nhập (`typing`) và thông báo đẩy tức thì.
- Tích hợp cổng thanh toán trực tuyến (VNPay / MoMo / Stripe) để người dùng tự nâng cấp gói Premium VIP.
- Lưu trữ ảnh trên dịch vụ đám mây (Cloudinary / AWS S3) và bổ sung định vị khoảng cách địa lý (Geospatial Query trong MongoDB).
- Ứng dụng thuật toán gợi ý hồ sơ thông minh theo sở thích chung và lịch sử tương tác.
