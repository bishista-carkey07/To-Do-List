<?php
// We start output buffering to prevent warning messages from breaking JSON responses
ob_start();

$host = trim("sql100.infinityfree.com");
$db_name = trim("if0_41618326_todooo");
$username = trim("if0_41618326");
$password = trim("tzJNvcQvyJ64nQ");

try {
    $pdo = new PDO("mysql:host={$host};dbname={$db_name}", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $exception) {
    ob_clean(); // Remove any output buffers
    header('Content-Type: application/json');
    echo json_encode(["status" => "error", "message" => "Connection failure. Please verify database credentials."]);
    exit;
}
?>
