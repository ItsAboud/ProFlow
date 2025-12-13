// ===== To-Do List Logic =====

let todos = [];
let currentFilter = 'all';
let currentCategoryFilter = '';
let currentPriorityFilter = '';
let searchQuery = '';
let draggedElement = null;

// Load todos from localStorage
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
    renderTodos();
}

// Save todos to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Add new todo
function addTodo(text, dueDate = '', priority = 'medium', category = '') {
    if (!text || text.trim() === '') {
        console.warn('Cannot add empty todo');
        return;
    }
    
    const newTodo = {
        id: Date.now(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
        dueDate: dueDate || null,
        priority: priority || 'medium',
        category: category ? category.trim() : 'عام'
    };
    
    todos.push(newTodo);
    saveTodos();
    
    // Force immediate render
    renderTodos();
    updateCategoryFilter();
    
    // Update calendar if it exists
    if (typeof window.loadCalendarData === 'function') {
        window.loadCalendarData();
    }
}

// Toggle todo completion
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        if (todo.completed) {
            todo.completedAt = new Date().toISOString();
        } else {
            delete todo.completedAt;
        }
        saveTodos();
        renderTodos();
    }
}

// Delete todo
function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

// Filter todos
function filterTodos(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-filter') === filter) {
            btn.classList.add('active');
        }
    });
    renderTodos();
}

// Get filtered todos
function getFilteredTodos() {
    let filtered = todos;
    
    // Filter by status
    switch (currentFilter) {
        case 'active':
            filtered = filtered.filter(t => !t.completed);
            break;
        case 'completed':
            filtered = filtered.filter(t => t.completed);
            break;
    }
    
    // Filter by category
    if (currentCategoryFilter) {
        filtered = filtered.filter(t => t.category === currentCategoryFilter);
    }
    
    // Filter by priority
    if (currentPriorityFilter) {
        filtered = filtered.filter(t => t.priority === currentPriorityFilter);
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(t => 
            t.text.toLowerCase().includes(query) ||
            (t.category && t.category.toLowerCase().includes(query))
        );
    }
    
    return filtered;
}

// Get priority badge
function getPriorityBadge(priority) {
    const badges = {
        high: '<span class="priority-badge priority-high">عالي</span>',
        medium: '<span class="priority-badge priority-medium">متوسط</span>',
        low: '<span class="priority-badge priority-low">منخفض</span>'
    };
    return badges[priority] || '';
}

// Format date
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA');
}

// Check if due date is overdue
function isOverdue(dueDate) {
    if (!dueDate) return false;
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

// Render todos
function renderTodos() {
    const todoList = document.getElementById('todoList');
    if (!todoList) {
        console.warn('todoList element not found - page may not be loaded');
        return;
    }
    
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        if (todos.length === 0) {
            todoList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد مهام لعرضها</p>';
        } else {
            todoList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد مهام تطابق الفلتر المحدد</p>';
        }
        return;
    }
    
    // Sort by priority and due date
    filteredTodos.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return 0;
    });
    
    todoList.innerHTML = filteredTodos.map(todo => {
        const overdue = !todo.completed && isOverdue(todo.dueDate);
        return `
        <div class="todo-item ${todo.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''}" 
             draggable="true" 
             data-id="${todo.id}">
            <input type="checkbox" 
                   class="todo-checkbox" 
                   ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo(${todo.id})">
            <div class="todo-content">
                <div class="todo-main">
                    <span class="todo-text">${escapeHtml(todo.text)}</span>
                    ${getPriorityBadge(todo.priority)}
                    ${todo.category ? `<span class="todo-category">${escapeHtml(todo.category)}</span>` : ''}
                </div>
                ${todo.dueDate ? `<div class="todo-due-date ${overdue ? 'overdue' : ''}">📅 ${formatDate(todo.dueDate)}</div>` : ''}
            </div>
            <div class="todo-actions">
                <button class="todo-btn" onclick="editTodo(${todo.id})" title="تعديل">✏️</button>
                <button class="todo-btn" onclick="deleteTodo(${todo.id})" title="حذف">🗑️</button>
            </div>
        </div>
    `;
    }).join('');
    
    // Add drag and drop functionality
    setupDragAndDrop();
}

// Update category filter dropdown
function updateCategoryFilter() {
    const categories = [...new Set(todos.map(t => t.category).filter(c => c))];
    const categoryFilter = document.getElementById('todoCategoryFilter');
    if (categoryFilter) {
        const currentValue = categoryFilter.value;
        categoryFilter.innerHTML = '<option value="">جميع الفئات</option>' +
            categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
        if (categories.includes(currentValue)) {
            categoryFilter.value = currentValue;
        }
    }
}

// Edit todo
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    const newText = prompt('تعديل المهمة:', todo.text);
    if (newText !== null && newText.trim() !== '') {
        todo.text = newText.trim();
        saveTodos();
        renderTodos();
    }
}

// Setup drag and drop
function setupDragAndDrop() {
    const todoItems = document.querySelectorAll('.todo-item');
    
    todoItems.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            draggedElement = item;
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            draggedElement = null;
        });
        
        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            
            const afterElement = getDragAfterElement(todoList, e.clientY);
            const dragging = document.querySelector('.dragging');
            
            if (afterElement == null) {
                todoList.appendChild(dragging);
            } else {
                todoList.insertBefore(dragging, afterElement);
            }
        });
        
        item.addEventListener('drop', () => {
            updateTodoOrder();
        });
    });
}

// Get element after drag position
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Update todo order after drag
function updateTodoOrder() {
    const todoItems = document.querySelectorAll('.todo-item');
    const newOrder = Array.from(todoItems).map(item => 
        parseInt(item.getAttribute('data-id'))
    );
    
    todos.sort((a, b) => {
        const aIndex = newOrder.indexOf(a.id);
        const bIndex = newOrder.indexOf(b.id);
        return aIndex - bIndex;
    });
    
    saveTodos();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners - Wait for DOM to be ready
let eventListenersSetup = false;

function setupTodoEventListeners() {
    // Reset flag when page becomes active
    const todoPage = document.getElementById('todo');
    if (todoPage && todoPage.classList.contains('active')) {
        eventListenersSetup = false;
    }
    
    if (eventListenersSetup) {
        return; // Already set up
    }
    
    // Add button
    const addBtn = document.getElementById('addTodoBtn');
    if (addBtn && !addBtn.hasAttribute('data-listener-attached')) {
        addBtn.setAttribute('data-listener-attached', 'true');
        addBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const input = document.getElementById('todoInput');
            const dueDate = document.getElementById('todoDueDate');
            const priority = document.getElementById('todoPriority');
            const category = document.getElementById('todoCategory');
            
            const text = input ? input.value.trim() : '';
            if (text) {
                addTodo(
                    text, 
                    dueDate ? dueDate.value : '', 
                    priority ? priority.value : 'medium', 
                    category ? category.value : ''
                );
                
                if (input) input.value = '';
                if (dueDate) dueDate.value = '';
                if (category) category.value = '';
                if (priority) priority.value = 'medium';
            }
        });
    }

    // Input Enter key
    const todoInput = document.getElementById('todoInput');
    if (todoInput && !todoInput.hasAttribute('data-listener-attached')) {
        todoInput.setAttribute('data-listener-attached', 'true');
        todoInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                
                const input = document.getElementById('todoInput');
                const dueDate = document.getElementById('todoDueDate');
                const priority = document.getElementById('todoPriority');
                const category = document.getElementById('todoCategory');
                
                const text = input ? input.value.trim() : '';
                if (text) {
                    addTodo(
                        text, 
                        dueDate ? dueDate.value : '', 
                        priority ? priority.value : 'medium', 
                        category ? category.value : ''
                    );
                    
                    if (input) input.value = '';
                    if (dueDate) dueDate.value = '';
                    if (category) category.value = '';
                    if (priority) priority.value = 'medium';
                }
            }
        });
    }

    // Search
    const todoSearch = document.getElementById('todoSearch');
    if (todoSearch && !todoSearch.hasAttribute('data-listener-attached')) {
        todoSearch.setAttribute('data-listener-attached', 'true');
        todoSearch.addEventListener('input', function(e) {
            searchQuery = e.target.value;
            renderTodos();
        });
    }

    // Category filter
    const todoCategoryFilter = document.getElementById('todoCategoryFilter');
    if (todoCategoryFilter && !todoCategoryFilter.hasAttribute('data-listener-attached')) {
        todoCategoryFilter.setAttribute('data-listener-attached', 'true');
        todoCategoryFilter.addEventListener('change', function(e) {
            currentCategoryFilter = e.target.value;
            renderTodos();
        });
    }

    // Priority filter
    const todoPriorityFilter = document.getElementById('todoPriorityFilter');
    if (todoPriorityFilter && !todoPriorityFilter.hasAttribute('data-listener-attached')) {
        todoPriorityFilter.setAttribute('data-listener-attached', 'true');
        todoPriorityFilter.addEventListener('change', function(e) {
            currentPriorityFilter = e.target.value;
            renderTodos();
        });
    }

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if (!btn.hasAttribute('data-listener-attached')) {
            btn.setAttribute('data-listener-attached', 'true');
            btn.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                filterTodos(filter);
            });
        }
    });
    
    eventListenersSetup = true;
}

// Handle add todo button click (inline handler)
function handleAddTodo() {
    const input = document.getElementById('todoInput');
    const dueDate = document.getElementById('todoDueDate');
    const priority = document.getElementById('todoPriority');
    const category = document.getElementById('todoCategory');
    
    if (input && input.value.trim()) {
        addTodo(
            input.value.trim(), 
            dueDate ? dueDate.value : '', 
            priority ? priority.value : 'medium', 
            category ? category.value : ''
        );
        
        input.value = '';
        if (dueDate) dueDate.value = '';
        if (category) category.value = '';
        if (priority) priority.value = 'medium';
    }
}

// Make functions globally available
window.toggleTodo = toggleTodo;
window.deleteTodo = deleteTodo;
window.editTodo = editTodo;
window.addTodo = addTodo;
window.renderTodos = renderTodos;
window.handleAddTodo = handleAddTodo;

// Initialize on page load
function initializeTodos() {
    const todoPage = document.getElementById('todo');
    if (!todoPage) {
        // Page not loaded yet, try again later
        setTimeout(initializeTodos, 100);
        return;
    }
    
    loadTodos();
    updateCategoryFilter();
    setupTodoEventListeners();
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTodos);
} else {
    // DOM is already loaded
    initializeTodos();
}

// Also initialize when switching to todo page
const todoPage = document.getElementById('todo');
if (todoPage) {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                if (todoPage.classList.contains('active')) {
                    // Page is now active, ensure event listeners are set up
                    eventListenersSetup = false; // Reset to allow re-setup
                    setupTodoEventListeners();
                    renderTodos(); // Re-render when page becomes active
                }
            }
        });
    });
    observer.observe(todoPage, { attributes: true, attributeFilter: ['class'] });
}

