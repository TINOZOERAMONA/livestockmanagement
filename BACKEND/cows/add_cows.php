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
$cowid = isset($data['cowid']) ? trim($data['cowid']) : null;
$breed = isset($data['breed']) ? trim($data['breed']) : null;
$weight = isset($data['weight']) ? floatval($data['weight']) : null;
$status = isset($data['status']) ? trim($data['status']) : null;
$DOB = isset($data['DOB']) ? $data['DOB'] : null;

if (!$cowid || !$breed || !$weight || !$status || !$DOB) {
    echo json_encode([
        "success" => false,
        "error" => "All fields are required"
    ]);
    exit;
}

try {
    // Prepare SQL statement using PDO
    $stmt = $pdo->prepare("INSERT INTO cows (cowid, breed, weight, status, DOB) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$cowid, $breed, $weight, $status, $DOB]);
    
    echo json_encode([
        "success" => true,
        "message" => "New cow added successfully",
        "id" => $pdo->lastInsertId() // Optional: return the auto-generated ID
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "error" => "Database error: " . $e->getMessage()
    ]);
}