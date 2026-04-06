# Tài Liệu API — Hệ Thống Quản Lý Nhiệm Vụ PHP

## Base URL
```
http://localhost:8000/api/tasks.php
```

---

## Endpoints

### 1. Lấy Danh Sách Nhiệm Vụ

```
GET /api/tasks.php
```

**Query Parameters:**

| Parameter | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| priority | string | Không | Lọc theo ưu tiên: `Low`, `Medium`, `High` |
| status | string | Không | Lọc theo trạng thái: `pending`, `completed` |
| sortBy | string | Không | Trường sắp xếp: `dueDate`, `priority`, `createdAt` |
| sortOrder | string | Không | Thứ tự: `asc` (mặc định), `desc` |

**Response: 200 OK**
```json
[
    {
        "id": 1,
        "title": "Hoàn thành báo cáo",
        "description": "Báo cáo quý 2",
        "priority": "High",
        "dueDate": "2026-04-10T09:00:00+07:00",
        "completedAt": null,
        "createdAt": "2026-04-05T23:00:00+07:00",
        "updatedAt": "2026-04-05T23:00:00+07:00"
    }
]
```

---

### 2. Lấy Nhiệm Vụ Theo ID

```
GET /api/tasks.php?id={id}
```

**Response: 200 OK**
```json
{
    "id": 1,
    "title": "Hoàn thành báo cáo",
    "description": "Báo cáo quý 2",
    "priority": "High",
    "dueDate": "2026-04-10T09:00:00+07:00",
    "completedAt": null,
    "createdAt": "2026-04-05T23:00:00+07:00",
    "updatedAt": "2026-04-05T23:00:00+07:00"
}
```

**Response: 404 Not Found**
```json
{ "error": "Task not found" }
```

---

### 3. Tạo Nhiệm Vụ Mới

```
POST /api/tasks.php
Content-Type: application/json
```

**Request Body:**

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| title | string | ✅ Có | Tiêu đề (không rỗng) |
| description | string | Không | Mô tả chi tiết |
| priority | string | Không | `Low`, `Medium` (mặc định), `High` |
| dueDate | string | Không | ISO 8601 datetime |

**Request mẫu:**
```json
{
    "title": "Hoàn thành báo cáo",
    "description": "Báo cáo quý 2 năm 2026",
    "priority": "High",
    "dueDate": "2026-04-10T09:00:00.000Z"
}
```

**Response: 201 Created**
```json
{
    "id": 1,
    "title": "Hoàn thành báo cáo",
    "description": "Báo cáo quý 2 năm 2026",
    "priority": "High",
    "dueDate": "2026-04-10T09:00:00.000Z",
    "completedAt": null,
    "createdAt": "2026-04-05T23:00:00+07:00",
    "updatedAt": "2026-04-05T23:00:00+07:00"
}
```

**Response: 400 Bad Request**
```json
{ "error": "Task title cannot be empty" }
```

---

### 4. Cập Nhật Nhiệm Vụ

```
PUT /api/tasks.php
Content-Type: application/json
```

**Request Body:**

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| id | integer | ✅ Có | ID của task cần cập nhật |
| title | string | Không | Tiêu đề mới |
| description | string | Không | Mô tả mới |
| priority | string | Không | Priority mới |
| dueDate | string\|null | Không | Hạn chót mới (null để xóa) |
| completedAt | string\|null | Không | ISO timestamp hoàn thành (null để bỏ) |

**Request mẫu — Đánh dấu hoàn thành:**
```json
{
    "id": 1,
    "completedAt": "2026-04-05T23:30:00.000Z"
}
```

**Request mẫu — Cập nhật thông tin:**
```json
{
    "id": 1,
    "title": "Tiêu đề mới",
    "priority": "Low"
}
```

**Response: 200 OK** — Trả về task đã cập nhật

**Response: 404 Not Found**
```json
{ "error": "Task not found" }
```

---

### 5. Xóa Nhiệm Vụ

```
DELETE /api/tasks.php
Content-Type: application/json
```

**Request Body:**
```json
{ "id": 1 }
```

**Response: 204 No Content** — Xóa thành công (không có body)

**Response: 404 Not Found**
```json
{ "error": "Task not found" }
```

---

## Mã Lỗi

| HTTP Code | Ý nghĩa | Ví dụ |
|---|---|---|
| 200 | Thành công | GET, PUT |
| 201 | Tạo thành công | POST |
| 204 | Xóa thành công | DELETE |
| 400 | Yêu cầu không hợp lệ | Thiếu title, priority sai |
| 404 | Không tìm thấy | ID không tồn tại |
| 405 | Method không được hỗ trợ | PATCH, etc. |
| 500 | Lỗi server | Database error |

---

## Xác Thực
Hiện tại API **không yêu cầu xác thực**. Tất cả endpoints đều public.

> ⚠️ **Cảnh báo bảo mật**: Trong môi trường production, nên thêm authentication (JWT, session, API key).
