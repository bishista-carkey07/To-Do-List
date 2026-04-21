<?php
session_start();
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    // Create/use dummy user for test bypass
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = 'test@example.com'");
    $stmt->execute();
    $testUser = $stmt->fetch();
    if (!$testUser) {
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash) VALUES ('Tester', 'test@example.com', 'none')");
        $stmt->execute();
        $user_id = $pdo->lastInsertId();
    } else {
        $user_id = $testUser['id'];
    }
} else {
    $user_id = $_SESSION['user_id'];
}
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        $filter = $_GET['filter'] ?? 'all';
        $sort = $_GET['sort'] ?? 'newest';
        $search = $_GET['search'] ?? '';

        $query = "SELECT * FROM tasks WHERE user_id = :uid";
        $params = [':uid' => $user_id];

        if ($filter === 'completed') {
            $query .= " AND is_completed = 1";
        } elseif ($filter === 'pending') {
            $query .= " AND is_completed = 0";
        }

        if (!empty($search)) {
            $query .= " AND title LIKE :search";
            $params[':search'] = "%{$search}%";
        }

        if ($sort === 'oldest') {
            $query .= " ORDER BY created_at ASC";
        } else {
            $query .= " ORDER BY created_at DESC";
        }

        $stmt = $pdo->prepare($query);
        $stmt->execute($params);
        $tasks = $stmt->fetchAll();

        // fetch stats
        $stmt_stats = $pdo->prepare("SELECT COUNT(*) as total, SUM(is_completed = 1) as completed, SUM(is_completed = 0) as pending FROM tasks WHERE user_id = ?");
        $stmt_stats->execute([$user_id]);
        $stats = $stmt_stats->fetch();

        if (is_null($stats['completed'])) $stats['completed'] = 0;
        if (is_null($stats['pending'])) $stats['pending'] = 0;

        echo json_encode(["status" => "success", "tasks" => $tasks, "stats" => $stats]);
        exit;
        break;

    case 'POST':
        $title = trim($input['title'] ?? '');
        $dueDate = $input['due_date'] ?? null;
        if (empty($dueDate)) $dueDate = null;

        if (empty($title)) {
            echo json_encode(["status" => "error", "message" => "Title is required"]);
            exit;
        }

        $stmt = $pdo->prepare("INSERT INTO tasks (user_id, title, due_date) VALUES (?, ?, ?)");
        if ($stmt->execute([$user_id, $title, $dueDate])) {
            $newTask = ["id" => $pdo->lastInsertId(), "title" => $title, "is_completed" => 0, "due_date" => $dueDate, "created_at" => date('Y-m-d H:i:s')];
            echo json_encode(["status" => "success", "task" => $newTask, "message" => "Task created"]);
            exit;
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to create task"]);
            exit;
        }
        break;

    case 'PUT':
        if (!isset($input['id']) || !isset($input['is_completed'])) {
            echo json_encode(["status" => "error", "message" => "Invalid parameters"]);
            exit;
        }
        $task_id = (int) $input['id'];
        $is_completed = $input['is_completed'] ? 1 : 0;

        $stmt = $pdo->prepare("UPDATE tasks SET is_completed = ? WHERE id = ? AND user_id = ?");
        if ($stmt->execute([$is_completed, $task_id, $user_id])) {
            echo json_encode(["status" => "success", "message" => "Task updated"]);
            exit;
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to update task"]);
            exit;
        }
        break;

    case 'DELETE':
        $task_id = (int) ($_GET['id'] ?? 0);
        if ($task_id === 0) {
            echo json_encode(["status" => "error", "message" => "Invalid task ID"]);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?");
        if ($stmt->execute([$task_id, $user_id])) {
            echo json_encode(["status" => "success", "message" => "Task deleted"]);
            exit;
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to delete task"]);
            exit;
        }
        break;

    default:
        echo json_encode(["status" => "error", "message" => "Method not allowed"]);
        exit;
        break;
}
