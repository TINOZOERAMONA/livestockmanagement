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
// GET REQUEST - Fetch workers
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';

        if (!empty($searchTerm)) {
            $stmt = $pdo->prepare("
                SELECT workerid, names, `role`, contact 
                FROM workers
                WHERE workerid LIKE :search OR names LIKE :search
                ORDER BY workerid
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            $stmt = $pdo->prepare("
                SELECT workerid, names, `role`, contact 
                FROM workers
                ORDER BY workerid
            ");
        }

        $stmt->execute();
        $workers = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'workers' => $workers,
            'count' => count($workers)
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error fetching workers: ' . $e->getMessage()
        ]);
    }
}

// ============================
// POST/PUT REQUEST - Update worker
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['workerid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Worker ID is required'
            ]);
            exit();
        }

        // Check if worker exists
        $stmt = $pdo->prepare("SELECT workerid FROM workers WHERE workerid = :workerid");
        $stmt->bindParam(':workerid', $data['workerid']);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Worker not found'
            ]);
            exit();
        }

        // Build update query dynamically
        $updateFields = [];
        $params = [':workerid' => $data['workerid']];

        if (isset($data['names'])) {
            $updateFields[] = "names = :names";
            $params[':names'] = $data['names'];
        }
        if (isset($data['role'])) {
            $updateFields[] = "`role` = :role";
            $params[':role'] = $data['role'];
        }
        if (isset($data['contact'])) {
            $updateFields[] = "contact = :contact";
            $params[':contact'] = $data['contact'];
        }

        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }

        $sql = "UPDATE workers SET " . implode(', ', $updateFields) . " WHERE workerid = :workerid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        // Fetch updated worker
        $stmt = $pdo->prepare("SELECT workerid, names, `role`, contact FROM workers WHERE workerid = :workerid");
        $stmt->bindParam(':workerid', $data['workerid']);
        $stmt->execute();
        $updatedWorker = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Worker updated successfully',
            'worker' => $updatedWorker
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error updating worker: ' . $e->getMessage()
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
