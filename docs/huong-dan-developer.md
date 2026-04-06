# Hướng Dẫn Lập Trình Viên — Hệ Thống Quản Lý Nhiệm Vụ PHP

## Điểm Vào Ứng Dụng

### Backend (PHP)
```
public/api/tasks.php    ← Entry point cho tất cả API requests
  └── require config.php  ← Database connection + helpers
        └── database.sqlite ← SQLite3 database file
```

### Frontend (HTML/JS)
```
public/index.html       ← SPA entry point
  ├── css/styles.css     ← Design system
  ├── js/api.js          ← API client (TaskAPI object)
  └── js/app.js          ← App logic (App IIFE module)
```

---

## Duyệt Cây Component

Ứng dụng sử dụng pattern component-based vanilla JS:

```
App (IIFE Module)
├── State Management
│   ├── tasks[]          ← Mảng nhiệm vụ hiện tại
│   ├── filters{}        ← Bộ lọc đang áp dụng
│   ├── editingTask      ← Task đang chỉnh sửa (null nếu không)
│   └── isLoading        ← Trạng thái loading
│
├── Render Functions
│   ├── renderTaskItem(task)   ← Render 1 task card
│   └── renderTaskList()       ← Render toàn bộ danh sách
│
├── Form Logic
│   ├── showForm()             ← Hiện form thêm/sửa
│   ├── hideForm()             ← Ẩn form, reset state
│   ├── populateFormForEdit()  ← Điền form khi chỉnh sửa
│   └── handleFormSubmit()     ← Xử lý submit (create/update)
│
├── Actions
│   ├── loadTasks()            ← Fetch & render tasks
│   ├── toggleComplete()       ← Toggle hoàn thành
│   ├── editTask()             ← Mở form chỉnh sửa
│   └── deleteTask()           ← Xóa với confirm
│
└── Filter/Sort
    ├── handleFilterChange()   ← Áp dụng bộ lọc
    └── clearFilters()         ← Xóa tất cả bộ lọc
```

---

## Luồng Quản Lý State

```
User Action → App.method() → TaskAPI.method() → PHP API → SQLite
                                                    ↓
                          renderTaskList() ← loadTasks() ← Response
```

### Chi tiết luồng:
1. **User click** → Gọi `App.method()` (ví dụ: `App.deleteTask(id)`)
2. **App method** → Gọi `TaskAPI.method()` (ví dụ: `TaskAPI.deleteTask(id)`)
3. **API Client** → `fetch()` đến `api/tasks.php` với method & body
4. **PHP Backend** → Xử lý request, tương tác SQLite3
5. **Response** → Trả về JSON
6. **App** → Gọi `loadTasks()` để refresh danh sách
7. **Render** → `renderTaskList()` cập nhật DOM

### State không lưu persistent:
- `filters` — reset khi refresh trang
- `editingTask` — reset khi hide form
- `isLoading` — boolean tạm thời

### State persistent (trong SQLite):
- Tất cả task data (title, description, priority, dueDate, completedAt)

---

## Chiến Lược Fetch & Cache Dữ Liệu

```javascript
// Mỗi lần load tasks → fresh request (no cache)
params.append('_t', Date.now().toString());  // Cache buster
fetch(url, { cache: 'no-store' });           // Disable HTTP cache
```

**Tại sao không cache?**
- Ứng dụng đơn người dùng, dữ liệu nhỏ
- Đảm bảo luôn hiển thị data mới nhất
- Tránh stale data khi có concurrent access

---

## Các Mẫu Thiết Kế Chính

### 1. IIFE Module Pattern (app.js)
```javascript
const App = (() => {
    // Private state & functions
    let tasks = [];

    function privateFn() { ... }

    // Public API
    return {
        publicMethod: publicFn,
    };
})();
```
**Lý do**: Encapsulation, tránh global namespace pollution, ngăn truy cập trực tiếp vào state.

### 2. Single-File REST Router (tasks.php)
```php
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET': handleGet($db); break;
    case 'POST': handlePost($db); break;
    // ...
}
```
**Lý do**: Đơn giản cho single-resource API, không cần framework routing.

### 3. Template Literals cho Rendering
```javascript
function renderTaskItem(task) {
    return `<div class="task-item">${escapeHtml(task.title)}</div>`;
}
```
**Lý do**: Thay thế JSX, đủ mạnh cho rendering đơn giản, XSS protection via escapeHtml.

### 4. Singleton Database Connection (config.php)
```php
function getDB(): SQLite3 {
    static $db = null;
    if ($db === null) { $db = new SQLite3(DB_PATH); }
    return $db;
}
```
**Lý do**: Tránh mở nhiều connection, reuse trong một request.

### 5. Optimistic UI Updates
```javascript
// Không optimistic — luôn re-fetch sau action
await TaskAPI.deleteTask(id);
await loadTasks();  // Full refresh
```
**Lý do**: Đơn giản, đảm bảo data consistency, phù hợp quy mô nhỏ.
