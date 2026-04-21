<?php
session_start();
if (!isset($_SESSION['user_id'])) {
    header("Location: index.html");
    exit;
}
$user_name = htmlspecialchars($_SESSION['user_name']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Todo App</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <!-- Include icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="dashboard-page">
    <div class="app-layout">
        <!-- Left Sidebar -->
        <aside class="sidebar-left">
            <div class="brand">
                <i class="fa-solid fa-check-double"></i>
                <h2>TaskMaster</h2>
            </div>
            
            <div class="user-profile">
                <div class="avatar"><i class="fa-solid fa-user"></i></div>
                <div class="user-info">
                    <span class="user-name"><?= $user_name; ?></span>
                </div>
            </div>
            
            <nav class="nav-menu">
                <a href="#" class="nav-item active" data-filter="all">
                    <i class="fa-solid fa-list"></i> All Tasks
                </a>
                <a href="#" class="nav-item" data-filter="pending">
                    <i class="fa-regular fa-circle"></i> Pending
                </a>
                <a href="#" class="nav-item" data-filter="completed">
                    <i class="fa-regular fa-circle-check"></i> Completed
                </a>
            </nav>
            
            <div class="sidebar-bottom">
                <a href="#" onclick="logout()" class="nav-item text-danger">
                    <i class="fa-solid fa-arrow-right-from-bracket"></i> Logout
                </a>
            </div>
        </aside>

        <!-- Center content -->
        <main class="main-content">
            <header class="top-header">
                <div class="date-display" id="current-date"></div>
                <div class="controls-row">
                    <div class="search-box">
                        <i class="fa-solid fa-search"></i>
                        <input type="text" id="search-input" placeholder="Search tasks...">
                    </div>
                    <select id="sort-select" class="dropdown-select">
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>
            </header>

            <section class="task-input-section">
                <form id="task-form" class="task-form">
                    <input type="text" id="task-title" placeholder="What needs to be done?" required autocomplete="off">
                    <input type="date" id="task-date" class="date-picker">
                    <button type="submit" class="btn-primary" id="add-btn">
                        <i class="fa-solid fa-plus"></i> Add
                    </button>
                </form>
                <div id="app-message" class="hidden"></div>
            </section>

            <section class="task-list-section">
                <h3 id="current-filter-title">All Tasks</h3>
                <div id="task-list" class="task-list">
                    <!-- Tasks will be rendered here by JS -->
                </div>
                
                <div id="empty-state" class="empty-state hidden">
                    <div class="empty-icon">
                        <i class="fa-solid fa-clipboard-list"></i>
                    </div>
                    <h4>No tasks found</h4>
                    <p>You're all caught up! Enjoy your day or add a new task above.</p>
                </div>
            </section>
        </main>

        <!-- Right sidebar -->
        <aside class="sidebar-right">
            <div class="stats-card">
                <h3>Productivity Status</h3>
                <div class="stat-item total">
                    <span class="stat-label">Total Tasks</span>
                    <span class="stat-value" id="stat-total">0</span>
                </div>
                <div class="stat-item pending">
                    <span class="stat-label">Pending</span>
                    <span class="stat-value" id="stat-pending">0</span>
                </div>
                <div class="stat-item completed">
                    <span class="stat-label">Completed</span>
                    <span class="stat-value" id="stat-completed">0</span>
                </div>
                
                <div class="progress-container">
                    <div class="progress-header">
                        <span>Completion Rate</span>
                        <span id="stat-percent">0%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        </aside>
    </div>

    <!-- Scripts -->
    <script src="assets/js/script.js"></script>
</body>
</html>
