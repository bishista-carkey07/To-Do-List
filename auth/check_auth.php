<?php
ob_start();
session_start();
header('Content-Type: application/json');

if (isset($_SESSION['user_id'])) {
    ob_clean();
    echo json_encode(["status" => "success", "authenticated" => true, "user" => ["id" => $_SESSION['user_id'], "name" => $_SESSION['user_name']]]);
    exit;
} else {
    ob_clean();
    echo json_encode(["status" => "success", "authenticated" => false]);
    exit;
}
