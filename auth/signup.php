<?php
ob_start();
session_start();
require_once __DIR__ . '/../config/db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($name) || empty($email) || empty($password)) {
        ob_clean();
        echo json_encode(["status" => "error", "message" => "All fields are required."]);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        ob_clean();
        echo json_encode(["status" => "error", "message" => "Invalid email format."]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            ob_clean();
            echo json_encode(["status" => "error", "message" => "Email already registered."]);
            exit;
        }

        $hashed_password = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
        if ($stmt->execute([$name, $email, $hashed_password])) {
            $_SESSION['user_id'] = $pdo->lastInsertId();
            $_SESSION['user_name'] = $name;
            $_SESSION['user_email'] = $email;
            ob_clean();
            echo json_encode(["status" => "success", "message" => "Signup successful."]);
            exit;
        } else {
            ob_clean();
            echo json_encode(["status" => "error", "message" => "Signup failed."]);
            exit;
        }
    } catch (Exception $e) {
        ob_clean();
        echo json_encode(["status" => "error", "message" => "Server error occurred during signup."]);
        exit;
    }
} else {
    ob_clean();
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
    exit;
}
