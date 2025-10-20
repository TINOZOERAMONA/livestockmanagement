<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Enable CORS if needed

// Database connection
$conn = new mysqli("localhost", "root", "", "livestockmanagement");

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode([
        "success" => false, 
        "error" => "Database connection failed: " . $conn->connect_error
    ]));
}

// Query to count cows by status
$sql = "SELECT status, COUNT(*) as count FROM cows GROUP BY status";
$result = $conn->query($sql);

// Check if query was successful
if (!$result) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => "Query failed: " . $conn->error
    ]);
    $conn->close();
    exit;
}

// Fetch data
$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        "status" => $row['status'],
        "count" => (int)$row['count']
    ];
}

// Return JSON response
echo json_encode([
    "success" => true,
    "data" => $data
]);

$conn->close();
?>