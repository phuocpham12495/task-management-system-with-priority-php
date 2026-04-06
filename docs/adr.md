# Bản Ghi Quyết Định Kiến Trúc (ADR)

## ADR-001: Chuyển đổi từ React sang PHP Backend thuần

### Trạng thái
Đã chấp nhận

### Bối cảnh
Ứng dụng gốc sử dụng Express.js (Node.js) cho backend và React (Vite) cho frontend. Yêu cầu chuyển đổi sang PHP backend với giao diện HTML/CSS/JavaScript thuần.

### Quyết định
Sử dụng kiến trúc:
- **Backend**: PHP thuần với SQLite3 extension
- **Frontend**: Vanilla HTML/CSS/JavaScript (SPA pattern)
- **Mẫu thiết kế**: MVC đơn giản hóa (Model trong SQLite, Controller trong PHP, View trong HTML/JS)

### Hệ quả
- ✅ Không cần Node.js, npm, hoặc build tools
- ✅ Triển khai đơn giản trên bất kỳ hosting PHP nào
- ✅ Giảm thiểu dependencies
- ⚠️ Không có hot-reload development (cần refresh thủ công)
- ⚠️ Không có type-checking (không TypeScript)

---

## ADR-002: Single-File REST API Router

### Trạng thái
Đã chấp nhận

### Bối cảnh
Express.js sử dụng method routing (`app.get`, `app.post`, v.v.). PHP thuần không có router tích hợp.

### Quyết định
Sử dụng `$_SERVER['REQUEST_METHOD']` với switch/case trong một file `tasks.php` duy nhất.

### Lý do
- Quy mô dự án nhỏ (1 resource: tasks)
- Không cần phức tạp hóa với framework router
- Dễ đọc và bảo trì

### Alternatives đã xem xét
| Phương án | Ưu điểm | Nhược điểm |
|---|---|---|
| Laravel | Routing mạnh mẽ, ORM | Quá nặng cho dự án nhỏ |
| Slim Framework | Lightweight router | Thêm dependency không cần thiết |
| **Single-file (đã chọn)** | **Zero dependency** | **Không scale cho dự án lớn** |

---

## ADR-003: SQLite3 Native Extension

### Trạng thái
Đã chấp nhận

### Quyết định
Sử dụng class `SQLite3` native PHP thay vì PDO.

### Lý do
- Tương thích trực tiếp với file `database.sqlite` gốc
- API đơn giản hơn PDO cho SQLite
- Prepared statements để chống SQL injection
- WAL mode cho hiệu năng concurrent reads

---

## ADR-004: Vanilla JavaScript SPA Pattern

### Trạng thái
Đã chấp nhận

### Quyết định
Tái tạo React components bằng vanilla JS sử dụng:
- IIFE module pattern (`const App = (() => { ... })()`)
- Template literals cho rendering HTML
- Direct DOM manipulation

### Lý do
- Tái tạo component structure: TaskForm, TaskItem, TaskList, FilterSortControls
- State management đơn giản (biến closure)
- Không cần virtual DOM cho ứng dụng quy mô nhỏ

---

## ADR-005: Dark Glassmorphism Design

### Trạng thái
Đã chấp nhận

### Quyết định
Thiết kế giao diện dark-mode glassmorphism premium thay vì light theme cơ bản.

### Lý do
- Tạo ấn tượng thị giác mạnh
- CSS custom properties cho maintainability
- Backdrop-filter blur cho hiệu ứng glass
- Gradient accents cho visual hierarchy
- Micro-animations cho user engagement

### Dependencies
- Google Fonts: Inter (300-800)
- Inline SVG icons (zero external dependencies)
