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
$feedingid = isset($data['feedingid']) ? trim($data['feedingid']) : null;
$cowid = isset($data['cowid']) ? trim($data['cowid']) : null;
$feed_type = isset($data['feed_type']) ? trim($data['feed_type']) : null;
$quantity = isset($data['quantity']) ? floatval($data['quantity']) : null;
$feeding_date = isset($data['feeding_date']) ? $data['feeding_date'] : null;


if (!$feedingid ||!$cowid || !$feed_type || !$quantity || !$feeding_date) {
    echo json_encode([
        "success" => false,
        "error" => "All fields are required"
    ]);
    exit;
}

try {
    // Prepare SQL statement using PDO
    $stmt = $pdo->prepare("INSERT INTO feeding_records (feedingid, cowid, feed_type, quantity, feeding_date) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$feedingid, $cowid, $feed_type, $quantity, $feeding_date]);
    
    echo json_encode([
        "success" => true,
        "message" => "New feeding record added successfully",
        "id" => $pdo->lastInsertId() // Optional: return the auto-generated ID
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "error" => "Database error: " . $e->getMessage()
    ]);
}