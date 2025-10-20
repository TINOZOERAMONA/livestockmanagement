<?php
// ✅ Allow React frontend (localhost:3000) to access this backend
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

include("../db_connect.php"); // adjust path to your database connection file

// ✅ Read incoming JSON from React
$data = json_decode(file_get_contents("php://input"), true);

// ✅ Safely extract and sanitize fields
$healthid = isset($data['healthid']) ? trim($data['healthid']) : null;
$cowid = isset($data['cowid']) ? trim($data['cowid']) : null;
$check_up_date = isset($data['check_up_date']) ? trim($data['check_up_date']) : null;
$disease = isset($data['disease']) ? trim($data['disease']) : null;
$medication = isset($data['medication']) ? trim($data['medication']) : null;
$date_of_immunization = isset($data['date_of_immunization']) ? trim($data['date_of_immunization']) : null;

// ✅ Validation: check required fields
if (!$cowid || !$check_up_date || !$disease || !$medication || !$date_of_immunization) {
    echo json_encode([
        "success" => false,
        "error" => "All fields are required."
    ]);
    exit;
}

try {
    // ✅ Prepare SQL for your health table
    $stmt = $pdo->prepare("
        INSERT INTO health_records (cowid, check_up_date, disease, medication, date_of_immunization)
        VALUES (?, ?, ?, ?, ?)
    ");
    
    $stmt->execute([$cowid, $check_up_date, $disease, $medication, $date_of_immunization]);
    
    echo json_encode([
        "success" => true,
        "message" => "Health record added successfully.",
        "id" => $pdo->lastInsertId()
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "error" => "Database error: " . $e->getMessage()
    ]);
}
?>
