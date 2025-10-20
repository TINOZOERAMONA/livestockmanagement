<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection
include('../db_connect.php'); 
// // $host = 'localhost';
// // $dbname = 'livestockmanagement'; // Change to your database name
// // $username = 'root'; // Change to your username
// // $password = ''; // Change to your password

// try {
//     $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
//     $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
// } catch(PDOException $e) {
//     echo json_encode([
//         'success' => false,
//         'error' => 'Database connection failed: ' . $e->getMessage()
//     ]);
//     exit();
//}

// GET request - Fetch cows (all or by search)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';
        
        if (!empty($searchTerm)) {
            // Search by cow ID or breed
            $stmt = $pdo->prepare("
                SELECT cowid, breed, weight, status, DOB 
                FROM cows 
                WHERE cowid LIKE :search OR breed LIKE :search
                ORDER BY cowid
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            // Get all cows
            $stmt = $pdo->prepare("
                SELECT cowid, breed, weight, status, DOB 
                FROM cows 
                ORDER BY cowid
            ");
        }
        
        $stmt->execute();
        $cows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'cows' => $cows,
            'count' => count($cows)
        ]);
        
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error fetching cows: ' . $e->getMessage()
        ]);
    }
}

// POST/PUT request - Update cow
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        if (empty($data['cowid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Cow ID is required'
            ]);
            exit();
        }
        
        // Check if cow exists
        $stmt = $pdo->prepare("SELECT cowid FROM cows WHERE cowid = :cowid");
        $stmt->bindParam(':cowid', $data['cowid']);
        $stmt->execute();
        
        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Cow not found'
            ]);
            exit();
        }
        
        // Build update query dynamically based on provided fields
        $updateFields = [];
        $params = [':cowid' => $data['cowid']];
        
        if (isset($data['breed'])) {
            $updateFields[] = "breed = :breed";
            $params[':breed'] = $data['breed'];
        }
        
        if (isset($data['weight'])) {
            $updateFields[] = "weight = :weight";
            $params[':weight'] = $data['weight'];
        }
        
        if (isset($data['status'])) {
            $updateFields[] = "status = :status";
            $params[':status'] = $data['status'];
        }
        
        if (isset($data['DOB'])) {
            $updateFields[] = "DOB = :DOB";
            $params[':DOB'] = $data['DOB'];
        }
        
        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }
        
        // Execute update
        $sql = "UPDATE cows SET " . implode(', ', $updateFields) . " WHERE cowid = :cowid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        // Fetch updated cow data
        $stmt = $pdo->prepare("SELECT cowid, breed, weight, status, DOB FROM cows WHERE cowid = :cowid");
        $stmt->bindParam(':cowid', $data['cowid']);
        $stmt->execute();
        $updatedCow = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'message' => 'Cow updated successfully',
            'cow' => $updatedCow
        ]);
        
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error updating cow: ' . $e->getMessage()
        ]);
    }
}

// Handle unsupported methods
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'POST', 'PUT', 'OPTIONS'])) {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
}
?>