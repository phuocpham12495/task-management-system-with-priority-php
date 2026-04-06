/**
 * ============================================================
 * API Client Layer
 * Task Management System with Priority - PHP Backend
 * ============================================================
 */

const API_BASE = 'api/tasks.php';

const TaskAPI = {
    /**
     * Fetch all tasks with optional filter/sort parameters
     * @param {Object} filters - { priority, status, sortBy, sortOrder }
     * @returns {Promise<Array>}
     */
    async fetchTasks(filters = {}) {
        const params = new URLSearchParams();
        if (filters.priority) params.append('priority', filters.priority);
        if (filters.status) params.append('status', filters.status);
        if (filters.sortBy) params.append('sortBy', filters.sortBy);
        if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
        // Cache buster
        params.append('_t', Date.now().toString());

        const query = params.toString() ? `?${params.toString()}` : '';
        const response = await fetch(`${API_BASE}${query}`, { cache: 'no-store' });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Không thể tải danh sách nhiệm vụ');
        }
        return response.json();
    },

    /**
     * Create a new task
     * @param {Object} taskData - { title, description, priority, dueDate }
     * @returns {Promise<Object>}
     */
    async createTask(taskData) {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData),
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Không thể tạo nhiệm vụ');
        }
        return response.json();
    },

    /**
     * Update an existing task
     * @param {number} id - Task ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>}
     */
    async updateTask(id, updates) {
        const response = await fetch(API_BASE, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...updates }),
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Không thể cập nhật nhiệm vụ');
        }
        return response.json();
    },

    /**
     * Delete a task by ID
     * @param {number} id - Task ID
     * @returns {Promise<boolean>}
     */
    async deleteTask(id) {
        const response = await fetch(API_BASE, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || 'Không thể xóa nhiệm vụ');
        }
        return true;
    }
};
