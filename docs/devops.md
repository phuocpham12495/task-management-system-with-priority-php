# Hướng Dẫn DevOps — Hệ Thống Quản Lý Nhiệm Vụ PHP

## Yêu Cầu Tiên Quyết

| Phần mềm | Phiên bản tối thiểu | Ghi chú |
|---|---|---|
| PHP | 8.1+ | Cần extension: sqlite3, json |
| SQLite3 | 3.30+ | Tích hợp sẵn trong PHP |
| Trình duyệt | Chrome 90+, Firefox 88+ | Hỗ trợ backdrop-filter |

### Kiểm tra PHP Extensions
```bash
php -m | grep -i sqlite3
php -m | grep -i json
```

---

## Các Bước Cài Đặt

### 1. Clone dự án
```bash
git clone <repository-url>
cd task-management-system-with-priority-php
```

### 2. Không cần cài đặt dependencies
Dự án không sử dụng Composer hay npm. Tất cả đều là PHP thuần và vanilla JS.

### 3. Cấu hình
Không cần file `.env`. Database SQLite sẽ được tạo tự động tại `database.sqlite`.

### 4. Khởi động máy chủ phát triển
```bash
# Chạy PHP built-in server
php -S localhost:8000 -t public

# Hoặc chỉ định port khác
php -S localhost:3000 -t public
```

### 5. Truy cập ứng dụng
Mở trình duyệt và truy cập: `http://localhost:8000`

---

## Bảng Tham Chiếu Cấu Hình

| Biến/Cấu hình | Giá trị mặc định | Mô tả |
|---|---|---|
| DB_PATH | `../../database.sqlite` | Đường dẫn file SQLite |
| Server Port | 8000 | Port PHP built-in server |
| CORS Origin | `*` | Cho phép tất cả origins |

---

## Cấu Trúc Thư Mục

```
task-management-system-with-priority-php/
├── CLAUDE.md                   # Vai trò AI Agent
├── database.sqlite             # SQLite database (tạo tự động)
├── public/                     # Web root (document root)
│   ├── index.html              # SPA entry point
│   ├── api/
│   │   ├── config.php          # DB connection & helpers
│   │   └── tasks.php           # REST API endpoint
│   ├── css/
│   │   └── styles.css          # Design system
│   └── js/
│       ├── api.js              # API client
│       └── app.js              # SPA logic
└── docs/                       # Tài liệu (tiếng Việt)
    ├── nhat-ky-xay-dung.md     # Nhật ký xây dựng
    ├── adr.md                  # Quyết định kiến trúc
    ├── hieu-nang.md            # Đánh giá hiệu năng
    ├── devops.md               # Hướng dẫn DevOps (file này)
    ├── ke-hoach-kiem-thu.md    # Kế hoạch kiểm thử
    ├── api-reference.md        # Tài liệu API
    ├── ke-hoach-du-an.json     # Kế hoạch dự án (JSON)
    ├── ke-hoach-du-an.md       # Kế hoạch dự án (MD)
    ├── huong-dan-developer.md  # Hướng dẫn lập trình viên
    └── tien-trinh-hoc-tap.json # Tiến trình học tập
```

---

## Triển Khai Production

### Apache (.htaccess)
```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^api/tasks$ api/tasks.php [L,QSA]
</IfModule>
```

### Nginx
```nginx
server {
    listen 80;
    root /var/www/task-manager/public;
    index index.html;

    location /api/ {
        try_files $uri $uri/ =404;
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Khắc Phục Sự Cố

| Vấn đề | Nguyên nhân | Giải pháp |
|---|---|---|
| "Class SQLite3 not found" | Thiếu extension | `sudo apt install php-sqlite3` |
| Database permission error | Quyền ghi file | `chmod 664 database.sqlite` |
| CORS error | Browser security | Đảm bảo chạy qua PHP server, không mở file trực tiếp |
| Blank page | JS error | Kiểm tra Console trình duyệt (F12) |
