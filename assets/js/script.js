document.addEventListener('DOMContentLoaded', () => {
    // Current date
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', dateOptions);

    // Global App State
    let state = {
        isAuthenticated: false,
        user: null,
        currentFilter: 'all',
        currentSort: 'newest',
        searchQuery: ''
    };

    // Elements
    const authSection = document.getElementById('auth-section');
    const btnShowLogin = document.getElementById('btn-show-login');
    const userProfileHeader = document.getElementById('user-profile-header');
    const displayUserName = document.getElementById('display-user-name');

    // Feature elements
    const taskForm = document.getElementById('task-form');
    const taskTitleInput = document.getElementById('task-title');
    const taskDateInput = document.getElementById('task-date');
    const addBtn = document.getElementById('add-btn');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    const taskListElement = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const emptyTitle = document.getElementById('empty-title');
    const emptySubtitle = document.getElementById('empty-subtitle');
    const filterNavs = document.querySelectorAll('.nav-item[data-filter]');

    // Auth Modal elements
    const authModal = document.getElementById('auth-modal');
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const authSubmit = document.getElementById('auth-submit');
    const toggleLink = document.getElementById('toggle-link');
    const toggleText = document.getElementById('toggle-text');
    const nameGroup = document.getElementById('name-group');
    const msgContainer = document.getElementById('message-container');
    const nameInput = document.getElementById('name');
    let isLoginMode = true;

    // Stats Elements
    const statTotal = document.getElementById('stat-total');
    const statPending = document.getElementById('stat-pending');
    const statCompleted = document.getElementById('stat-completed');
    const statPercent = document.getElementById('stat-percent');
    const progressFill = document.getElementById('progress-fill');

    // 1. Initial Authentication Check
    checkAuth();

    async function checkAuth() {
        try {
            // Error prevention: avoid opening raw file URL; use hosted app URL
            if (window.location.protocol === 'file:') {
                showAppMessage("Warning: You are viewing this file directly. Access the app via https://todoapps.gt.tc for Login and DB to work.", "error", 10000);
            }

            const res = await fetch('auth/check_auth.php');
            const data = await res.json();

            if (data.authenticated) {
                state.isAuthenticated = true;
                state.user = data.user;
                applyUIState();
                fetchTasks();
            } else {
                state.isAuthenticated = false;
                state.user = null;
                applyUIState();
                fetchTasks(); // Load tasks anyway for guest mode
            }
        } catch (err) {
            console.error("Auth check failed.", err);
            state.isAuthenticated = false;
            applyUIState();
            fetchTasks(); // Load tasks anyway for guest mode
        }
    }

    function applyUIState() {
        if (state.isAuthenticated) {
            btnShowLogin.classList.add('hidden');
            userProfileHeader.classList.remove('hidden');
            displayUserName.textContent = state.user.name;

            // Enable inputs
            taskTitleInput.disabled = false;
            taskDateInput.disabled = false;
            addBtn.disabled = false;
            searchInput.disabled = false;
            sortSelect.disabled = false;
            taskTitleInput.placeholder = "What needs to be done?";

            closeAuthModal();
        } else {
            btnShowLogin.classList.remove('hidden');
            userProfileHeader.classList.add('hidden');

            // Allow input for testing mode
            taskTitleInput.disabled = false;
            taskDateInput.disabled = false;
            addBtn.disabled = false;
            searchInput.disabled = false;
            sortSelect.disabled = false;
            taskTitleInput.placeholder = "Add a testing task (No login needed)...";
            taskTitleInput.value = "";
            taskDateInput.value = "";
            searchInput.value = "";

            // Reset task UI to generic testing state
            taskListElement.innerHTML = '';
            emptyState.classList.remove('hidden');
            emptyTitle.textContent = "No tasks found in Test Mode";
            emptySubtitle.textContent = "Add your first test task above!";
            updateStats({ total: 0, pending: 0, completed: 0 });
        }
    }

    // Modal Logic
    window.openAuthModal = (mode = 'login') => {
        authModal.classList.remove('hidden');
        msgContainer.className = 'hidden';
        setAuthMode(mode === 'login');
    };

    window.closeAuthModal = () => {
        authModal.classList.add('hidden');
    };

    function setAuthMode(login) {
        isLoginMode = login;
        if (isLoginMode) {
            authTitle.textContent = 'Welcome Back';
            authSubtitle.textContent = 'Log in to manage your tasks';
            nameGroup.classList.add('hidden');
            authSubmit.textContent = 'Log In';
            toggleText.textContent = "Don't have an account?";
            toggleLink.textContent = 'Sign up';
            nameInput.removeAttribute('required');
        } else {
            authTitle.textContent = 'Create Account';
            authSubtitle.textContent = 'Start organizing your life today';
            nameGroup.classList.remove('hidden');
            authSubmit.textContent = 'Sign Up';
            toggleText.textContent = "Already have an account?";
            toggleLink.textContent = 'Log in';
            nameInput.setAttribute('required', 'true');
        }
    }

    toggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        msgContainer.className = 'hidden';
        setAuthMode(!isLoginMode);
    });

    // Form logic with advanced error catching for XAMPP users
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        authSubmit.disabled = true;
        const originalText = authSubmit.textContent;
        authSubmit.textContent = 'Please wait...';
        msgContainer.className = 'hidden';

        const formData = new FormData(authForm);
        const endpoint = isLoginMode ? 'auth/login.php' : 'auth/signup.php';

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                body: formData
            });

            // Help catch backend errors (like MySQL connection failure)
            let textOutput = await res.text();
            let data;
            try {
                data = JSON.parse(textOutput);
            } catch (e) {
                console.error("Server raw error string:", textOutput);
                throw new Error("Server error. Did you import setup.sql in phpMyAdmin? Open developer console to see PHP error.");
            }

            if (data.status === 'success') {
                showAuthMessage(data.message, 'success');
                setTimeout(() => {
                    checkAuth(); // Update the UI
                }, 800);
            } else {
                showAuthMessage(data.message, 'error');
                authSubmit.disabled = false;
                authSubmit.textContent = originalText;
            }
        } catch (err) {
            showAuthMessage(err.message || "Network error. Make sure you access site via https://todoapps.gt.tc/", 'error');
            authSubmit.disabled = false;
            authSubmit.textContent = originalText;
        }
    });

    function showAuthMessage(msg, type) {
        msgContainer.textContent = msg;
        msgContainer.className = `message alert-${type}`;
    }

    // Task Logic
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        // Bypassing auth enforcement strictly for testing

        const title = taskTitleInput.value.trim();
        const date = taskDateInput.value;
        if (!title) return;

        addBtn.disabled = true;
        addBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

        try {
            const res = await fetch('api/tasks.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, due_date: date })
            });

            let textOutput = await res.text();
            let data;
            try {
                data = JSON.parse(textOutput);
            } catch (e) {
                console.error("Raw server string:", textOutput);
                throw new Error("Database error. Please import setup.sql in phpMyAdmin.");
            }

            if (data.status === 'success') {
                taskTitleInput.value = '';
                taskDateInput.value = '';
                showAppMessage('Task added!', 'success');
                fetchTasks();
            } else {
                showAppMessage(data.message || 'Error adding task', 'error');
            }
        } catch (err) {
            showAppMessage(err.message || 'Network error', 'error');
        }
        addBtn.disabled = false;
        addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add';
    });

    filterNavs.forEach(nav => {
        nav.addEventListener('click', (e) => {
            e.preventDefault();
            filterNavs.forEach(n => n.classList.remove('active'));
            nav.classList.add('active');
            state.currentFilter = nav.dataset.filter;

            const filterTitle = document.getElementById('current-filter-title');
            if (state.currentFilter === 'all') filterTitle.textContent = 'All Tasks';
            else if (state.currentFilter === 'pending') filterTitle.textContent = 'Pending Tasks';
            else if (state.currentFilter === 'completed') filterTitle.textContent = 'Completed Tasks';

            if (state.isAuthenticated) fetchTasks();
        });
    });

    sortSelect.addEventListener('change', (e) => {
        state.currentSort = e.target.value;
        if (state.isAuthenticated) fetchTasks();
    });

    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.searchQuery = e.target.value.trim();
            if (state.isAuthenticated) fetchTasks();
        }, 400);
    });

    async function fetchTasks() {
        taskListElement.innerHTML = '<div class="loader">Loading tasks...</div>';
        try {
            const res = await fetch(`api/tasks.php?filter=${state.currentFilter}&sort=${state.currentSort}&search=${encodeURIComponent(state.searchQuery)}`);

            let textOutput = await res.text();
            let data;
            try {
                data = JSON.parse(textOutput);
            } catch (e) {
                console.error("Raw server string:", textOutput);
                throw new Error("Missing Database structure! Please import setup.sql using phpMyAdmin.");
            }

            if (res.status === 401) {
                checkAuth();
                return;
            }

            if (data.status === 'success') {
                renderTasks(data.tasks);
                updateStats(data.stats);
            }
        } catch (err) {
            taskListElement.innerHTML = `<div class="error-text">${err.message || 'Failed to load tasks.'}</div>`;
        }
    }

    function renderTasks(tasks) {
        taskListElement.innerHTML = '';
        if (tasks.length === 0) {
            emptyState.classList.remove('hidden');
            emptyTitle.textContent = "No tasks found";
            emptySubtitle.textContent = "You're all caught up! Enjoy your day or add a new task.";
        } else {
            emptyState.classList.add('hidden');
            tasks.forEach(task => {
                const isCompleted = parseInt(task.is_completed) === 1;

                const taskCard = document.createElement('div');
                taskCard.className = `task-card ${isCompleted ? 'completed' : ''}`;

                let dueDateHtml = '';
                if (task.due_date) {
                    const dateObj = new Date(task.due_date);
                    const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    dueDateHtml = `<span class="task-date"><i class="fa-regular fa-calendar"></i> ${formattedDate}</span>`;
                }

                taskCard.innerHTML = `
                    <div class="task-checkbox" onclick="toggleTaskStatus(${task.id}, ${!isCompleted})">
                        <i class="fa-regular ${isCompleted ? 'fa-check-circle text-success' : 'fa-circle'}"></i>
                    </div>
                    <div class="task-content">
                        <div class="task-title">${escapeHTML(task.title)}</div>
                        ${dueDateHtml}
                    </div>
                    <div class="task-actions">
                        <button class="btn-icon" onclick="deleteTask(${task.id})" title="Delete Task">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                `;
                taskListElement.appendChild(taskCard);
            });
        }
    }

    function updateStats(stats) {
        statTotal.textContent = stats.total;
        statPending.textContent = stats.pending;
        statCompleted.textContent = stats.completed;

        let percent = 0;
        if (stats.total > 0) {
            percent = Math.round((stats.completed / stats.total) * 100);
        }
        statPercent.textContent = percent + '%';
        progressFill.style.width = percent + '%';
    }

    window.toggleTaskStatus = async (id, setCompleted) => {
        try {
            const res = await fetch('api/tasks.php', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: id, is_completed: setCompleted })
            });
            const data = await res.json();
            if (data.status === 'success') {
                fetchTasks();
            } else {
                showAppMessage('Error updating task', 'error');
            }
        } catch (err) {
            showAppMessage('Network error', 'error');
        }
    };

    window.deleteTask = async (id) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            const res = await fetch(`api/tasks.php?id=${id}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.status === 'success') {
                showAppMessage('Task deleted!', 'success');
                fetchTasks();
            } else {
                showAppMessage('Error deleting task', 'error');
            }
        } catch (err) {
            showAppMessage('Network error', 'error');
        }
    };

    window.logout = async () => {
        try {
            await fetch('auth/logout.php');
            checkAuth(); // Restore locked down UI
        } catch (err) {
            console.error("Logout failed", err);
        }
    };

    const appMsgContainer = document.getElementById('app-message');
    let appMsgTimeout;
    function showAppMessage(msg, type, duration = 3000) {
        appMsgContainer.textContent = msg;
        appMsgContainer.className = `message alert-${type}`;
        appMsgContainer.classList.remove('hidden');
        clearTimeout(appMsgTimeout);
        appMsgTimeout = setTimeout(() => {
            appMsgContainer.className = 'hidden';
        }, duration);
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g,
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }
});
