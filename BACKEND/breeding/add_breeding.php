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
$breedingid = isset($data['breedingid']) ? trim($data['breedingid']) : null;
$cowid = isset($data['cowid']) ? trim($data['cowid']) : null;
$mating_date = isset($data['mating_date']) ? $data['mating_date'] : null;
$bull_used = isset($data['bull_used']) ? floatval($data['bull_used']) : null;
$calving_date = isset($data['calving_date']) ? $data['calving_date'] : null;


if (!$breedingid ||!$cowid || !$mating_date || !$bull_used || !$calving_date) {
    echo json_encode([
        "success" => false,
        "error" => "All fields are required"
    ]);
    exit;
}

try {
    // Prepare SQL statement using PDO
    $stmt = $pdo->prepare("INSERT INTO breeding_production (breedingid, cowid, mating_date, bull_used, calving_date) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$breedingid, $cowid, $mating_date, $bull_used, $calving_date]);
    
    echo json_encode([
        "success" => true,
        "message" => "New breeding record added successfully",
        "id" => $pdo->lastInsertId() // Optional: return the auto-generated ID
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "error" => "Database error: " . $e->getMessage()
    ]);
}