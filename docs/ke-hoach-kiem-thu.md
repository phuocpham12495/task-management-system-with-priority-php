# Kế Hoạch Kiểm Thử — Hệ Thống Quản Lý Nhiệm Vụ PHP

## Tổng Quan
Tài liệu kế hoạch kiểm thử bao gồm unit test, integration test, và E2E test cho ứng dụng Task Manager PHP.

---

## 1. Unit Tests — Backend PHP

### TC-01: Tạo nhiệm vụ thành công
```
Endpoint: POST /api/tasks.php
Input: { "title": "Test task", "priority": "High" }
Expected: Status 201, JSON chứa id, title, priority, createdAt
```

### TC-02: Tạo nhiệm vụ thất bại — thiếu tiêu đề
```
Endpoint: POST /api/tasks.php
Input: { "title": "", "priority": "Medium" }
Expected: Status 400, { "error": "Task title cannot be empty" }
```

### TC-03: Tạo nhiệm vụ thất bại — priority không hợp lệ
```
Endpoint: POST /api/tasks.php
Input: { "title": "Test", "priority": "Urgent" }
Expected: Status 400, { "error": "Invalid priority..." }
```

### TC-04: Lấy danh sách nhiệm vụ
```
Endpoint: GET /api/tasks.php
Expected: Status 200, Array of tasks, sắp xếp theo createdAt DESC
```

### TC-05: Lấy nhiệm vụ theo ID
```
Endpoint: GET /api/tasks.php?id=1
Expected: Status 200, JSON object của task với id=1
```

### TC-06: Lấy nhiệm vụ không tồn tại
```
Endpoint: GET /api/tasks.php?id=99999
Expected: Status 404, { "error": "Task not found" }
```

### TC-07: Cập nhật nhiệm vụ
```
Endpoint: PUT /api/tasks.php
Input: { "id": 1, "title": "Updated title", "priority": "Low" }
Expected: Status 200, JSON với title và priority đã cập nhật
```

### TC-08: Đánh dấu hoàn thành
```
Endpoint: PUT /api/tasks.php
Input: { "id": 1, "completedAt": "2026-04-05T12:00:00Z" }
Expected: Status 200, completedAt không null
```

### TC-09: Bỏ đánh dấu hoàn thành
```
Endpoint: PUT /api/tasks.php
Input: { "id": 1, "completedAt": null }
Expected: Status 200, completedAt = null
```

### TC-10: Xóa nhiệm vụ
```
Endpoint: DELETE /api/tasks.php
Input: { "id": 1 }
Expected: Status 204
```

### TC-11: Xóa nhiệm vụ không tồn tại
```
Endpoint: DELETE /api/tasks.php
Input: { "id": 99999 }
Expected: Status 404
```

---

## 2. Integration Tests — Filter & Sort

### TC-12: Lọc theo priority
```
Endpoint: GET /api/tasks.php?priority=High
Expected: Tất cả tasks có priority = "High"
```

### TC-13: Lọc theo trạng thái pending
```
Endpoint: GET /api/tasks.php?status=pending
Expected: Tất cả tasks có completedAt = null
```

### TC-14: Lọc theo trạng thái completed
```
Endpoint: GET /api/tasks.php?status=completed
Expected: Tất cả tasks có completedAt != null
```

### TC-15: Sắp xếp theo priority
```
Endpoint: GET /api/tasks.php?sortBy=priority&sortOrder=asc
Expected: High → Medium → Low
```

### TC-16: Sắp xếp theo dueDate
```
Endpoint: GET /api/tasks.php?sortBy=dueDate&sortOrder=asc
Expected: Sớm nhất trước, null cuối cùng
```

---

## 3. E2E Tests — User Stories

### US-01: Người dùng tạo nhiệm vụ mới
```
1. Click "Thêm Nhiệm Vụ Mới"
2. Nhập tiêu đề: "Hoàn thành báo cáo"
3. Chọn ưu tiên: Cao
4. Chọn hạn chót
5. Click "Lưu Nhiệm Vụ"
→ Expected: Nhiệm vụ xuất hiện trong danh sách với viền đỏ (High)
```

### US-02: Người dùng đánh dấu hoàn thành
```
1. Click vào icon circle bên trái task
→ Expected: Task chuyển sang trạng thái completed (mờ, gạch ngang)
```

### US-03: Người dùng chỉnh sửa nhiệm vụ
```
1. Click icon bút chỉnh sửa
2. Thay đổi tiêu đề
3. Click "Cập Nhật"
→ Expected: Tiêu đề cập nhật trong danh sách
```

### US-04: Người dùng xóa nhiệm vụ
```
1. Click icon thùng rác
2. Xác nhận trong dialog
→ Expected: Task biến mất khỏi danh sách
```

### US-05: Người dùng lọc và sắp xếp
```
1. Chọn "Cao" trong bộ lọc ưu tiên
→ Expected: Chỉ hiển thị tasks priority High
2. Click "Xóa bộ lọc"
→ Expected: Hiển thị tất cả tasks
```

---

## 4. Cấu Hình CI/CD Pipeline

```yaml
# .github/workflows/test.yml (ví dụ)
name: PHP Task Manager Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup PHP
        uses: shivammathur/setup-php@v2
        with:
          php-version: '8.1'
          extensions: sqlite3
      - name: Start PHP Server
        run: php -S localhost:8000 -t public &
      - name: Run API Tests
        run: |
          # Test GET tasks
          curl -s http://localhost:8000/api/tasks.php | jq .
          # Test POST task
          curl -s -X POST http://localhost:8000/api/tasks.php \
            -H "Content-Type: application/json" \
            -d '{"title":"CI Test","priority":"High"}' | jq .
```
