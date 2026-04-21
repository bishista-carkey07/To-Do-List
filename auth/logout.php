<?php
ob_start();
session_start();
$_SESSION = array(); // Clear all session variables
session_unset();
session_destroy();
setcookie(session_name(), '', time() - 3600, '/'); // Ensure session cookie is deleted
header('Content-Type: application/json');
ob_clean();
echo json_encode(["status" => "success", "message" => "Logged out successfully."]);
exit;
