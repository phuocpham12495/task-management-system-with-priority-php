<?php
// ============================================================
// Tasks API — RESTful CRUD Endpoint
// Task Management System with Priority - PHP Backend
// ============================================================

require_once __DIR__ . '/config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            handleGet($db);
            break;
        case 'POST':
            handlePost($db);
            break;
        case 'PUT':
            handlePut($db);
            break;
        case 'DELETE':
            handleDelete($db);
            break;
        default:
            jsonError('Method not allowed', 405);
    }
} catch (Exception $e) {
    jsonError('Server error: ' . $e->getMessage(), 500);
}

// ─── GET: List tasks or get single task ────────────────────────
function handleGet(SQLite3 $db): void {
    // Single task by ID
    if (isset($_GET['id'])) {
        $id = (int) $_GET['id'];
        $stmt = $db->prepare('SELECT * FROM tasks WHERE id = :id');
        $stmt->bindValue(':id', $id, SQLITE3_INTEGER);
        $result = $stmt->execute();
        $task = $result->fetchArray(SQLITE3_ASSOC);

        if (!$task) {
            jsonError('Task not found', 404);
        }
        jsonResponse($task);
    }

    // List tasks with filters and sorting
    $query = 'SELECT * FROM tasks WHERE 1=1';
    $params = [];

    // Filter by priority
    if (!empty($_GET['priority'])) {
        $query .= ' AND priority = :priority';
        $params[':priority'] = $_GET['priority'];
    }

    // Filter by status
    if (!empty($_GET['status'])) {
        if ($_GET['status'] === 'completed') {
            $query .= ' AND completedAt IS NOT NULL';
        } elseif ($_GET['status'] === 'pending') {
            $query .= ' AND completedAt IS NULL';
        }
    }

    // Sorting
    $allowedSortFields = ['dueDate', 'priority', 'createdAt'];
    $sortBy = $_GET['sortBy'] ?? '';
    $sortOrder = strtolower($_GET['sortOrder'] ?? 'asc') === 'desc' ? 'DESC' : 'ASC';

    if (in_array($sortBy, $allowedSortFields)) {
        if ($sortBy === 'priority') {
            $query .= " ORDER BY CASE priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 WHEN 'Low' THEN 3 END $sortOrder";
        } elseif ($sortBy === 'dueDate') {
            $query .= " ORDER BY IFNULL(dueDate, '9999-12-31') $sortOrder";
        } else {
            $query .= " ORDER BY $sortBy $sortOrder";
        }
    } else {
        $query .= ' ORDER BY createdAt DESC';
    }

    $stmt = $db->prepare($query);
    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value, SQLITE3_TEXT);
    }

    $result = $stmt->execute();
    $tasks = resultToArray($result);
    jsonResponse($tasks);
}

// ─── POST: Create a new task ───────────────────────────────────
function handlePost(SQLite3 $db): void {
    $body = getRequestBody();
    $title = trim($body['title'] ?? '');

    if ($title === '') {
        jsonError('Task title cannot be empty', 400);
    }

    $description = trim($body['description'] ?? '');
    $priority = $body['priority'] ?? 'Medium';
    $dueDate = $body['dueDate'] ?? null;
    $now = getCurrentTimestamp();

    // Validate priority
    if (!in_array($priority, ['Low', 'Medium', 'High'])) {
        jsonError('Invalid priority. Must be Low, Medium, or High', 400);
    }

    $stmt = $db->prepare('
        INSERT INTO tasks (title, description, priority, dueDate, createdAt, updatedAt) 
        VALUES (:title, :description, :priority, :dueDate, :createdAt, :updatedAt)
    ');
    $stmt->bindValue(':title', $title, SQLITE3_TEXT);
    $stmt->bindValue(':description', $description, SQLITE3_TEXT);
    $stmt->bindValue(':priority', $priority, SQLITE3_TEXT);
    $stmt->bindValue(':dueDate', $dueDate, $dueDate ? SQLITE3_TEXT : SQLITE3_NULL);
    $stmt->bindValue(':createdAt', $now, SQLITE3_TEXT);
    $stmt->bindValue(':updatedAt', $now, SQLITE3_TEXT);
    $stmt->execute();

    $lastId = $db->lastInsertRowID();

    // Return the created task
    $stmt2 = $db->prepare('SELECT * FROM tasks WHERE id = :id');
    $stmt2->bindValue(':id', $lastId, SQLITE3_INTEGER);
    $result = $stmt2->execute();
    $task = $result->fetchArray(SQLITE3_ASSOC);

    jsonResponse($task, 201);
}

// ─── PUT: Update an existing task ──────────────────────────────
function handlePut(SQLite3 $db): void {
    $body = getRequestBody();
    $id = (int) ($body['id'] ?? $_GET['id'] ?? 0);

    if ($id <= 0) {
        jsonError('Task ID is required', 400);
    }

    // Fetch existing task
    $stmt = $db->prepare('SELECT * FROM tasks WHERE id = :id');
    $stmt->bindValue(':id', $id, SQLITE3_INTEGER);
    $result = $stmt->execute();
    $existing = $result->fetchArray(SQLITE3_ASSOC);

    if (!$existing) {
        jsonError('Task not found', 404);
    }

    // Validate title if provided
    if (isset($body['title']) && trim($body['title']) === '') {
        jsonError('Task title cannot be empty', 400);
    }

    // Merge updates
    $title = isset($body['title']) ? trim($body['title']) : $existing['title'];
    $description = isset($body['description']) ? trim($body['description']) : $existing['description'];
    $priority = $body['priority'] ?? $existing['priority'];
    
    // Handle dueDate: explicit null or empty string clears it
    $dueDate = $existing['dueDate'];
    if (array_key_exists('dueDate', $body)) {
        $dueDate = ($body['dueDate'] === '' || $body['dueDate'] === null) ? null : $body['dueDate'];
    }

    // Handle completedAt toggle
    $completedAt = $existing['completedAt'];
    if (array_key_exists('completedAt', $body)) {
        $completedAt = $body['completedAt'];
    }

    $now = getCurrentTimestamp();

    // Validate priority
    if (!in_array($priority, ['Low', 'Medium', 'High'])) {
        jsonError('Invalid priority. Must be Low, Medium, or High', 400);
    }

    $stmt = $db->prepare('
        UPDATE tasks 
        SET title = :title, description = :description, priority = :priority, 
            dueDate = :dueDate, completedAt = :completedAt, updatedAt = :updatedAt 
        WHERE id = :id
    ');
    $stmt->bindValue(':title', $title, SQLITE3_TEXT);
    $stmt->bindValue(':description', $description, SQLITE3_TEXT);
    $stmt->bindValue(':priority', $priority, SQLITE3_TEXT);
    $stmt->bindValue(':dueDate', $dueDate, $dueDate ? SQLITE3_TEXT : SQLITE3_NULL);
    $stmt->bindValue(':completedAt', $completedAt, $completedAt ? SQLITE3_TEXT : SQLITE3_NULL);
    $stmt->bindValue(':updatedAt', $now, SQLITE3_TEXT);
    $stmt->bindValue(':id', $id, SQLITE3_INTEGER);
    $stmt->execute();

    // Return updated task
    $stmt2 = $db->prepare('SELECT * FROM tasks WHERE id = :id');
    $stmt2->bindValue(':id', $id, SQLITE3_INTEGER);
    $result = $stmt2->execute();
    $task = $result->fetchArray(SQLITE3_ASSOC);

    jsonResponse($task);
}

// ─── DELETE: Remove a task ─────────────────────────────────────
function handleDelete(SQLite3 $db): void {
    $body = getRequestBody();
    $id = (int) ($body['id'] ?? $_GET['id'] ?? 0);

    if ($id <= 0) {
        jsonError('Task ID is required', 400);
    }

    // Check if task exists
    $stmt = $db->prepare('SELECT id FROM tasks WHERE id = :id');
    $stmt->bindValue(':id', $id, SQLITE3_INTEGER);
    $result = $stmt->execute();
    $existing = $result->fetchArray(SQLITE3_ASSOC);

    if (!$existing) {
        jsonError('Task not found', 404);
    }

    $stmt = $db->prepare('DELETE FROM tasks WHERE id = :id');
    $stmt->bindValue(':id', $id, SQLITE3_INTEGER);
    $stmt->execute();

    http_response_code(204);
    exit();
}
