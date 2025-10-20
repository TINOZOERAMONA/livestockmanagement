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

// Include database connection
include('../db_connect.php');

// ============================
// GET REQUEST - Fetch feeding records
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';

        if (!empty($searchTerm)) {
            // Search by feeding ID or feed type
            $stmt = $pdo->prepare("
                SELECT feedingid, cowid, feed_type, quantity, feeding_date 
                FROM feeding 
                WHERE feedingid LIKE :search OR feed_type LIKE :search
                ORDER BY feeding_date DESC
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            // Get all feeding records
            $stmt = $pdo->prepare("
                SELECT feedingid, cowid, feed_type, quantity, feeding_date 
                FROM feeding 
                ORDER BY feeding_date DESC
            ");
        }

        $stmt->execute();
        $feeding = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'feeding' => $feeding,
            'count' => count($feeding)
        ]);
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error fetching feeding records: ' . $e->getMessage()
        ]);
    }
}

// ============================
// POST/PUT REQUEST - Update feeding record
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['feedingid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Feeding ID is required'
            ]);
            exit();
        }

        // Check if feeding record exists
        $stmt = $pdo->prepare("SELECT feedingid FROM feeding WHERE feedingid = :feedingid");
        $stmt->bindParam(':feedingid', $data['feedingid']);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Feeding record not found'
            ]);
            exit();
        }

        // Build update query dynamically
        $updateFields = [];
        $params = [':feedingid' => $data['feedingid']];

        if (isset($data['cowid'])) {
            $updateFields[] = "cowid = :cowid";
            $params[':cowid'] = $data['cowid'];
        }

        if (isset($data['feed_type'])) {
            $updateFields[] = "feed_type = :feed_type";
            $params[':feed_type'] = $data['feed_type'];
        }

        if (isset($data['quantity'])) {
            $updateFields[] = "quantity = :quantity";
            $params[':quantity'] = $data['quantity'];
        }

        if (isset($data['feeding_date'])) {
            $updateFields[] = "feeding_date = :feeding_date";
            $params[':feeding_date'] = $data['feeding_date'];
        }

        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }

        // Execute update
        $sql = "UPDATE feeding SET " . implode(', ', $updateFields) . " WHERE feedingid = :feedingid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        // Fetch updated record
        $stmt = $pdo->prepare("
            SELECT feedingid, cowid, feed_type, quantity, feeding_date 
            FROM feeding 
            WHERE feedingid = :feedingid
        ");
        $stmt->bindParam(':feedingid', $data['feedingid']);
        $stmt->execute();
        $updatedFeeding = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Feeding record updated successfully',
            'feeding' => $updatedFeeding
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error updating feeding record: ' . $e->getMessage()
        ]);
    }
}

// ============================
// Unsupported Methods
// ============================
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'POST', 'PUT', 'OPTIONS'])) {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
}
?>
