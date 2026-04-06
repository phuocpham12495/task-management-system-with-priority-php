/**
 * ============================================================
 * App — Main SPA Logic
 * Task Management System with Priority - PHP Backend
 * Component-based vanilla JS: TaskForm, TaskItem, TaskList, Filters
 * ============================================================
 */

const App = (() => {
    // ─── State ────────────────────────────────────────────
    let tasks = [];
    let filters = {};
    let editingTask = null;
    let isLoading = true;

    // ─── DOM References ───────────────────────────────────
    const $ = (id) => document.getElementById(id);

    const DOM = {
        addBtnContainer: () => $('add-task-btn-container'),
        formContainer: () => $('task-form-container'),
        form: () => $('task-form'),
        formTitle: () => $('form-title'),
        formError: () => $('form-error'),
        inputTitle: () => $('input-title'),
        inputDesc: () => $('input-description'),
        inputPriority: () => $('input-priority'),
        inputDueDate: () => $('input-duedate'),
        btnSubmit: () => $('btn-submit'),
        taskList: () => $('task-list'),
        loadingState: () => $('loading-state'),
        errorState: () => $('error-state'),
        errorMessage: () => $('error-message'),
        emptyState: () => $('empty-state'),
        filterPriority: () => $('filter-priority'),
        filterStatus: () => $('filter-status'),
        filterSort: () => $('filter-sort'),
    };

    // ─── Utility Helpers ──────────────────────────────────
    function formatDate(isoString) {
        if (!isoString) return '';
        try {
            const date = new Date(isoString);
            return date.toLocaleDateString('vi-VN', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch {
            return isoString;
        }
    }

    function isUrgent(dueDate, completedAt) {
        if (!dueDate || completedAt) return false;
        const due = new Date(dueDate);
        const now = new Date();
        const diff = due - now;
        // Urgent if overdue or within 24 hours
        return diff < 24 * 60 * 60 * 1000;
    }

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ─── Render Functions ─────────────────────────────────

    function renderTaskItem(task) {
        const isCompleted = !!task.completedAt;
        const urgent = isUrgent(task.dueDate, task.completedAt);
        const priorityClass = `priority-${task.priority.toLowerCase()}`;
        const completedClass = isCompleted ? 'completed' : '';
        const badgeClass = `badge-${task.priority.toLowerCase()}`;

        // Priority labels in Vietnamese
        const priorityLabels = { High: 'Cao', Medium: 'Trung bình', Low: 'Thấp' };
        const priorityLabel = priorityLabels[task.priority] || task.priority;

        // SVG icons (inline for zero dependencies)
        const circleIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`;
        const checkCircleIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
        const editIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
        const trashIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
        const clockIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

        return `
        <div class="task-item ${priorityClass} ${completedClass}" data-id="${task.id}">
            <button class="btn-complete ${isCompleted ? 'is-completed' : ''}" 
                    onclick="App.toggleComplete(${task.id}, ${isCompleted})" 
                    title="${isCompleted ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}">
                ${isCompleted ? checkCircleIcon : circleIcon}
            </button>
            
            <div class="task-content">
                <h3 class="task-title">${escapeHtml(task.title)}</h3>
                ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ''}
                <div class="task-meta">
                    <span class="badge ${badgeClass}">${priorityLabel}</span>
                    ${task.dueDate ? `
                        <span class="due-date ${urgent ? 'urgent-warning' : ''}">
                            ${clockIcon}
                            ${formatDate(task.dueDate)}
                        </span>
                    ` : ''}
                </div>
            </div>
            
            <div class="task-actions">
                <button class="btn btn-ghost btn-icon" onclick="App.editTask(${task.id})" title="Chỉnh sửa">
                    ${editIcon}
                </button>
                <button class="btn btn-danger btn-icon" onclick="App.deleteTask(${task.id})" title="Xóa">
                    ${trashIcon}
                </button>
            </div>
        </div>`;
    }

    function renderTaskList() {
        const listEl = DOM.taskList();
        const loadingEl = DOM.loadingState();
        const errorEl = DOM.errorState();
        const emptyEl = DOM.emptyState();

        // Hide all states
        listEl.style.display = 'none';
        loadingEl.style.display = 'none';
        errorEl.style.display = 'none';
        emptyEl.style.display = 'none';

        if (isLoading) {
            loadingEl.style.display = 'flex';
            return;
        }

        if (tasks.length === 0) {
            emptyEl.style.display = 'block';
            return;
        }

        listEl.innerHTML = tasks.map(renderTaskItem).join('');
        listEl.style.display = 'flex';
    }

    // ─── Form Logic ───────────────────────────────────────

    function showForm() {
        DOM.addBtnContainer().style.display = 'none';
        DOM.formContainer().style.display = 'block';
        DOM.formContainer().style.animation = 'fadeSlideIn var(--transition-slow)';

        if (!editingTask) {
            DOM.formTitle().textContent = 'Thêm Nhiệm Vụ Mới';
            DOM.btnSubmit().innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                Lưu Nhiệm Vụ`;
            resetFormInputs();
        }

        DOM.inputTitle().focus();
    }

    function hideForm() {
        DOM.formContainer().style.display = 'none';
        DOM.addBtnContainer().style.display = 'block';
        DOM.formError().style.display = 'none';
        editingTask = null;
        resetFormInputs();
    }

    function resetFormInputs() {
        DOM.inputTitle().value = '';
        DOM.inputDesc().value = '';
        DOM.inputPriority().value = 'Medium';
        DOM.inputDueDate().value = '';
        DOM.formError().style.display = 'none';
    }

    function populateFormForEdit(task) {
        editingTask = task;
        DOM.formTitle().textContent = 'Chỉnh Sửa Nhiệm Vụ';
        DOM.btnSubmit().innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
            Cập Nhật`;
        DOM.inputTitle().value = task.title || '';
        DOM.inputDesc().value = task.description || '';
        DOM.inputPriority().value = task.priority || 'Medium';

        if (task.dueDate) {
            // datetime-local expects "YYYY-MM-DDTHH:mm"
            DOM.inputDueDate().value = task.dueDate.substring(0, 16);
        } else {
            DOM.inputDueDate().value = '';
        }

        showForm();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function handleFormSubmit(e) {
        e.preventDefault();

        const title = DOM.inputTitle().value.trim();
        if (!title) {
            DOM.formError().textContent = 'Tiêu đề nhiệm vụ không được để trống!';
            DOM.formError().style.display = 'block';
            return;
        }

        DOM.formError().style.display = 'none';

        const dueVal = DOM.inputDueDate().value;
        let finalDueDate = null;
        if (dueVal) {
            finalDueDate = new Date(dueVal).toISOString();
        }

        const taskData = {
            title: title,
            description: DOM.inputDesc().value.trim(),
            priority: DOM.inputPriority().value,
            dueDate: finalDueDate,
        };

        try {
            if (editingTask) {
                await TaskAPI.updateTask(editingTask.id, taskData);
            } else {
                await TaskAPI.createTask(taskData);
            }
            hideForm();
            await loadTasks();
        } catch (err) {
            DOM.formError().textContent = err.message;
            DOM.formError().style.display = 'block';
        }
    }

    // ─── Actions ──────────────────────────────────────────

    async function loadTasks() {
        try {
            isLoading = true;
            renderTaskList();
            tasks = await TaskAPI.fetchTasks(filters);
            isLoading = false;
            renderTaskList();
        } catch (err) {
            isLoading = false;
            const errorEl = DOM.errorState();
            DOM.errorMessage().textContent = `Lỗi: ${err.message}`;
            errorEl.style.display = 'block';
            DOM.taskList().style.display = 'none';
            DOM.loadingState().style.display = 'none';
            DOM.emptyState().style.display = 'none';
        }
    }

    async function toggleComplete(id, currentlyCompleted) {
        try {
            await TaskAPI.updateTask(id, {
                completedAt: currentlyCompleted ? null : new Date().toISOString()
            });
            await loadTasks();
        } catch (err) {
            alert(err.message);
        }
    }

    function editTask(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            populateFormForEdit(task);
        }
    }

    async function deleteTask(id) {
        if (!confirm('Bạn có chắc muốn xóa nhiệm vụ này?')) return;
        try {
            await TaskAPI.deleteTask(id);
            await loadTasks();
        } catch (err) {
            alert(err.message);
        }
    }

    // ─── Filter & Sort ────────────────────────────────────

    function handleFilterChange() {
        const priority = DOM.filterPriority().value;
        const status = DOM.filterStatus().value;
        const sortRaw = DOM.filterSort().value;

        filters = {};
        if (priority) filters.priority = priority;
        if (status) filters.status = status;

        if (sortRaw && sortRaw !== '-') {
            const [sortBy, sortOrder] = sortRaw.split('-');
            filters.sortBy = sortBy;
            filters.sortOrder = sortOrder;
        }

        loadTasks();
    }

    function clearFilters() {
        DOM.filterPriority().value = '';
        DOM.filterStatus().value = '';
        DOM.filterSort().value = '-';
        filters = {};
        loadTasks();
    }

    // ─── Init ─────────────────────────────────────────────
    function init() {
        loadTasks();
    }

    // Auto-init when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // ─── Public API ───────────────────────────────────────
    return {
        showForm,
        hideForm,
        handleFormSubmit,
        toggleComplete,
        editTask,
        deleteTask,
        handleFilterChange,
        clearFilters,
    };
})();
