# Nhật Ký Xây Dựng — Hệ Thống Quản Lý Nhiệm Vụ PHP

## Tổng Quan
Dự án chuyển đổi ứng dụng quản lý nhiệm vụ từ React (Express + Vite) sang PHP backend thuần với giao diện HTML/CSS/JavaScript.

---

## Mốc Thời Gian Xây Dựng

### [2026-04-05 23:42] Khởi tạo dự án
- **Hành động**: Phân tích ứng dụng React nguồn
- **Quyết định**: Sử dụng kiến trúc PHP thuần + SPA vanilla JS
- **Lý do**: Đơn giản hóa stack, không cần Node.js, dễ triển khai trên hosting PHP

### [2026-04-05 23:43] Tạo Backend PHP
- **Hành động**: Tạo `config.php` và `tasks.php`
- **Quyết định**: Single-file REST router thay vì framework
- **Lý do**: Giảm dependency, dễ bảo trì, phù hợp quy mô dự án
- **Chi tiết**:
  - SQLite3 native extension (không cần PDO)
  - Prepared statements cho bảo mật SQL injection
  - CORS headers đầy đủ cho cross-origin requests

### [2026-04-05 23:44] Tạo Frontend SPA
- **Hành động**: Tạo `index.html`, `styles.css`, `api.js`, `app.js`
- **Quyết định**: Component-based vanilla JS thay vì framework
- **Lý do**: Tái tạo chức năng React components bằng JS thuần
- **Chi tiết**:
  - IIFE module pattern (App namespace)
  - Inline SVG icons thay vì Lucide React
  - Dark glassmorphism UI premium
  - Google Fonts Inter cho typography hiện đại

### [2026-04-05 23:45] Thiết kế giao diện
- **Hành động**: Premium dark-mode glassmorphism design system
- **Quyết định**: Dark theme mặc định với gradient accents
- **Lý do**: Tạo ấn tượng thị giác mạnh, giao diện chuyên nghiệp
- **Chi tiết**:
  - CSS custom properties cho design tokens
  - Backdrop blur effects
  - Micro-animations (shimmer, pulse, fadeSlideIn)
  - Responsive design (mobile-first approach)

---

## Quyết Định Kỹ Thuật Chính

| Quyết Định | Phương Án Chọn | Lý Do |
|---|---|---|
| Database | SQLite3 native PHP | Tương thích 100% với schema gốc |
| API Router | Single-file switch/case | Đơn giản, không cần framework |
| Frontend | Vanilla JS SPA | Zero dependencies, hiệu năng cao |
| CSS | Custom properties + glassmorphism | Premium, maintainable |
| Icons | Inline SVG | Zero HTTP requests, no CDN dependency |
| Fonts | Google Fonts Inter | Typography hiện đại, tải nhanh |

---

## Kết Quả
- Backend PHP hoạt động tương đương Express.js
- Frontend SPA tái tạo đầy đủ chức năng React app
- Giao diện premium dark mode glassmorphism
- Hỗ trợ đầy đủ CRUD, filter, sort, toggle completion
- Responsive trên mọi kích thước màn hình
