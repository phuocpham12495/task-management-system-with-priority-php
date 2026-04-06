# Kế Hoạch Dự Án — Hệ Thống Quản Lý Nhiệm Vụ PHP

## Tổng Quan
Chuyển đổi ứng dụng quản lý nhiệm vụ từ React (Express + Vite) sang PHP backend thuần với frontend HTML/CSS/JavaScript.

---

## Phân Tích Tính Năng Theo Mức Ưu Tiên

### P0 — Bắt Buộc (Critical)
| # | Tính năng | Trạng thái |
|---|---|---|
| 1 | CRUD nhiệm vụ (tạo, đọc, cập nhật, xóa) | ✅ Hoàn thành |
| 2 | Phân cấp ưu tiên (Cao/Trung bình/Thấp) | ✅ Hoàn thành |
| 3 | Toggle hoàn thành/chưa hoàn thành | ✅ Hoàn thành |

### P1 — Quan Trọng (High)
| # | Tính năng | Trạng thái |
|---|---|---|
| 4 | Hạn chót với cảnh báo khẩn cấp (< 24h) | ✅ Hoàn thành |
| 5 | Lọc theo ưu tiên và trạng thái | ✅ Hoàn thành |
| 6 | Sắp xếp theo thời gian, ưu tiên | ✅ Hoàn thành |
| 7 | Giao diện dark glassmorphism premium | ✅ Hoàn thành |

### P2 — Nên Có (Medium)
| # | Tính năng | Trạng thái |
|---|---|---|
| 8 | Responsive design | ✅ Hoàn thành |
| 9 | Tài liệu tiếng Việt đầy đủ | ✅ Hoàn thành |

### P3 — Tùy Chọn (Low)
| # | Tính năng | Trạng thái |
|---|---|---|
| 10 | Authentication/Authorization | 🔲 Chưa triển khai |
| 11 | Undo/Redo | 🔲 Chưa triển khai |
| 12 | Drag & Drop sắp xếp | 🔲 Chưa triển khai |

---

## Phân Rã Sprint

### Sprint 1 (Hoàn thành)
- [x] Backend PHP: config.php, tasks.php
- [x] Frontend: index.html, styles.css, api.js, app.js
- [x] Tài liệu: 10 files trong docs/

---

## Đồ Thị Phụ Thuộc

```
index.html
├── css/styles.css
├── js/api.js
│   └── (fetch → api/tasks.php)
└── js/app.js
    └── js/api.js

api/tasks.php
└── api/config.php
    └── database.sqlite
```

---

## Đánh Giá Rủi Ro

| Rủi ro | Mức độ | Giảm thiểu |
|---|---|---|
| SQLite3 ext không bật | Trung bình | Kiểm tra `phpinfo()` |
| Quyền ghi database | Thấp | `chmod 664` |
| Browser cũ (IE) | Thấp | Fallback CSS |
