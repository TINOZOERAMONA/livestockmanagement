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

// ============================
// GET REQUEST - Fetch milk records
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';

        if (!empty($searchTerm)) {
            $stmt = $pdo->prepare("
                SELECT milkid, cowid, date_collected, quantity, quality 
                FROM milkproduction
                WHERE milkid LIKE :search OR cowid LIKE :search
                ORDER BY milkid
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            $stmt = $pdo->prepare("
                SELECT milkid, cowid, date_collected, quantity, quality 
                FROM milkproduction
                ORDER BY milkid
            ");
        }

        $stmt->execute();
        $milkRecords = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'milk' => $milkRecords,
            'count' => count($milkRecords)
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error fetching milk records: ' . $e->getMessage()
        ]);
    }
}

// ============================
// POST/PUT REQUEST - Update milk record
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['milkid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Milk ID is required'
            ]);
            exit();
        }

        // Check if milk record exists
        $stmt = $pdo->prepare("SELECT milkid FROM milkproduction WHERE milkid = :milkid");
        $stmt->bindParam(':milkid', $data['milkid']);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Milk record not found'
            ]);
            exit();
        }

        // Build update query dynamically
        $updateFields = [];
        $params = [':milkid' => $data['milkid']];

        if (isset($data['cowid'])) {
            $updateFields[] = "cowid = :cowid";
            $params[':cowid'] = $data['cowid'];
        }
        if (isset($data['date_collected'])) {
            $updateFields[] = "date_collected = :date_collected";
            $params[':date_collected'] = $data['date_collected'];
        }
        if (isset($data['quantity'])) {
            $updateFields[] = "quantity = :quantity";
            $params[':quantity'] = $data['quantity'];
        }
        if (isset($data['quality'])) {
            $updateFields[] = "quality = :quality";
            $params[':quality'] = $data['quality'];
        }

        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }

        $sql = "UPDATE milkproduction SET " . implode(', ', $updateFields) . " WHERE milkid = :milkid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        // Fetch updated record
        $stmt = $pdo->prepare("SELECT milkid, cowid, date_collected, quantity, quality FROM milkproduction WHERE milkid = :milkid");
        $stmt->bindParam(':milkid', $data['milkid']);
        $stmt->execute();
        $updatedMilk = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Milk record updated successfully',
            'milk' => $updatedMilk
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error updating milk record: ' . $e->getMessage()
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
