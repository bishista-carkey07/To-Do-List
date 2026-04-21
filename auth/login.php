<?php
ob_start();
session_start();
require_once __DIR__ . '/../config/db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($email) || empty($password)) {
        ob_clean();
        echo json_encode(["status" => "error", "message" => "All fields are required."]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT id, name, password_hash FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_email'] = $email;
            ob_clean();
            echo json_encode(["status" => "success", "message" => "Login successful."]);
            exit;
        } else {
            ob_clean();
            echo json_encode(["status" => "error", "message" => "Invalid email or password."]);
            exit;
        }
    } catch (Exception $e) {
        ob_clean();
        echo json_encode(["status" => "error", "message" => "Server error occurred during login."]);
        exit;
    }
} else {
    ob_clean();
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
    exit;
}
