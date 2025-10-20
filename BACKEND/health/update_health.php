<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include('../db_connect.php');

// ============================
// GET REQUEST - Fetch health records
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';

        if (!empty($searchTerm)) {
            $stmt = $pdo->prepare("
                SELECT cowid, check_up_date, disease, medication, date_of_immunization 
                FROM health
                WHERE cowid LIKE :search
                ORDER BY cowid
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            $stmt = $pdo->prepare("
                SELECT cowid, check_up_date, disease, medication, date_of_immunization 
                FROM health
                ORDER BY cowid
            ");
        }

        $stmt->execute();
        $healthRecords = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'health' => $healthRecords,
            'count' => count($healthRecords)
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error fetching health records: ' . $e->getMessage()
        ]);
    }
}

// ============================
// POST/PUT REQUEST - Update health record
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['cowid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Cow ID is required'
            ]);
            exit();
        }

        $stmt = $pdo->prepare("SELECT cowid FROM health WHERE cowid = :cowid");
        $stmt->bindParam(':cowid', $data['cowid']);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Health record not found'
            ]);
            exit();
        }

        $updateFields = [];
        $params = [':cowid' => $data['cowid']];

        if (isset($data['check_up_date'])) {
            $updateFields[] = "check_up_date = :check_up_date";
            $params[':check_up_date'] = $data['check_up_date'];
        }
        if (isset($data['disease'])) {
            $updateFields[] = "disease = :disease";
            $params[':disease'] = $data['disease'];
        }
        if (isset($data['medication'])) {
            $updateFields[] = "medication = :medication";
            $params[':medication'] = $data['medication'];
        }
        if (isset($data['date_of_immunization'])) {
            $updateFields[] = "date_of_immunization = :date_of_immunization";
            $params[':date_of_immunization'] = $data['date_of_immunization'];
        }

        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }

        $sql = "UPDATE health SET " . implode(', ', $updateFields) . " WHERE cowid = :cowid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        $stmt = $pdo->prepare("SELECT cowid, check_up_date, disease, medication, date_of_immunization FROM health WHERE cowid = :cowid");
        $stmt->bindParam(':cowid', $data['cowid']);
        $stmt->execute();
        $updatedHealth = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Health record updated successfully',
            'health' => $updatedHealth
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error updating health record: ' . $e->getMessage()
        ]);
    }
}

// Unsupported methods
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'POST', 'PUT', 'OPTIONS'])) {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
}
?>
