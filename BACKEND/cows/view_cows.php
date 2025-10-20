<!-- <?php
// include '../db_connect.php';

// // SQL to fetch all cows
// $sql = "SELECT cowid, breed, weight, status, DOB FROM cows";
// $result = $conn->query($sql);

// echo "<h2>All Cows</h2>";

// if ($result->num_rows > 0) {
//     while($row = $result->fetch_assoc()) {
//         echo "Cow ID: " . $row["cowid"] . 
//              " - Breed: " . $row["breed"] . 
//              " - Weight: " . $row["weight"] . 
//              " kg - Status: " . $row["status"] . 
//              " - DOB: " . $row["DOB"] . "<br>";
//     }
// } else {
//     echo "No cows found.";
// }
// ?> 

 -->

 <?php
// Prevent any output before headers
error_reporting(0);
ini_set('display_errors', 0);

// Set CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Include database connection
include '../db_connect.php';

// Check database connection
if (!$conn) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => "Database connection failed"
    ]);
    exit;
}

// Get search parameter from URL
$search = isset($_GET['search']) ? trim($_GET['search']) : '';

// Build SQL query
if (!empty($search)) {
    // Sanitize search input to prevent SQL injection
    $search = $conn->real_escape_string($search);
    
    // Search by Cow ID or Breed
    $sql = "SELECT cowid, breed, weight, status, DOB FROM cows 
            WHERE cowid LIKE '%$search%' 
            OR breed LIKE '%$search%'
            ORDER BY cowid";
} else {
    // Get all cows
    $sql = "SELECT cowid, breed, weight, status, DOB FROM cows ORDER BY cowid";
}

// Execute query
$result = $conn->query($sql);

// Check if query was successful
if (!$result) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => "Database query failed: " . $conn->error
    ]);
    $conn->close();
    exit;
}

// Fetch all results
$cows = [];
while ($row = $result->fetch_assoc()) {
    $cows[] = [
        "cowid" => $row["cowid"],
        "breed" => $row["breed"],
        "weight" => $row["weight"],
        "status" => $row["status"],
        "DOB" => $row["DOB"]
    ];
}

// Return JSON response
echo json_encode([
    "success" => true,
    "count" => count($cows),
    "cows" => $cows
]);

// Close connection
$conn->close();
?>