<?php
// CORS headers - MUST BE AT THE VERY TOP BEFORE ANY OTHER CODE
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Include DB connection
include('../db_connect.php'); 

// Read JSON input
$data = json_decode(file_get_contents('php://input'), true);

// Check if JSON is received
if (!$data) {
    echo json_encode([
        "success" => false,
        "error" => "No data received"
    ]);
    exit;
}

// Extract and validate input
$transactionid = isset($data['transactionid']) ? trim($data['transactionid']) : null;
$type = isset($data['type']) ? trim($data['type']) : null;
$description = isset($data['description']) ? trim($data['description']) : null;
$amount = isset($data['amount']) ? intval($data['amount']) : null;
$transaction_date = isset($data['transaction_date']) ? $data['transaction_date'] : null;


if (!$transactionid ||!$type || !$description || !$amount || !$transaction_date) {
    echo json_encode([
        "success" => false,
        "error" => "All fields are required"
    ]);
    exit;
}

try {
    // Prepare SQL statement using PDO
    $stmt = $pdo->prepare("INSERT INTO expenses (transactionid, `type`, `description`, amount, transaction_date) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$transactionid, $type, $description, $amount, $transaction_date]);
    
    echo json_encode([
        "success" => true,
        "message" => "New expense record added successfully",
        "id" => $pdo->lastInsertId() // Optional: return the auto-generated ID
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "error" => "Database error: " . $e->getMessage()
    ]);
}