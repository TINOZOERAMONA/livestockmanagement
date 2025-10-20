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

try {
    
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';

        if (!empty($searchTerm)) {
            // Search by breedingid or cowid
            $stmt = $pdo->prepare("
                SELECT breedingid, cowid, mating_date, bull_used, calving_date
                FROM breeding_production
                WHERE breedingid LIKE :search OR cowid LIKE :search
                ORDER BY breedingid
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            // Get all records
            $stmt = $pdo->prepare("
                SELECT breedingid, cowid, mating_date, bull_used, calving_date
                FROM breeding_production
                ORDER BY breedingid
            ");
        }

        $stmt->execute();
        $records = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Always return an array to avoid frontend errors
        if (!$records) {
            $records = [];
        }

        echo json_encode([
            'success' => true,
            'breeding_records' => $records,
            'count' => count($records)
        ]);
        exit();
    }

    
    if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['breedingid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Breeding ID is required'
            ]);
            exit();
        }

        // Check if the record exists
        $stmt = $pdo->prepare("SELECT breedingid FROM breeding_production WHERE breedingid = :breedingid");
        $stmt->bindParam(':breedingid', $data['breedingid']);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Breeding record not found'
            ]);
            exit();
        }

        // Build update query dynamically
        $updateFields = [];
        $params = [':breedingid' => $data['breedingid']];

        if (isset($data['cowid'])) {
            $updateFields[] = "cowid = :cowid";
            $params[':cowid'] = $data['cowid'];
        }
        if (isset($data['mating_date'])) {
            $updateFields[] = "mating_date = :mating_date";
            $params[':mating_date'] = $data['mating_date'];
        }
        if (isset($data['bull_used'])) {
            $updateFields[] = "bull_used = :bull_used";
            $params[':bull_used'] = $data['bull_used'];
        }
        if (isset($data['calving_date'])) {
            $updateFields[] = "calving_date = :calving_date";
            $params[':calving_date'] = $data['calving_date'];
        }

        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }

        $sql = "UPDATE breeding_production SET " . implode(', ', $updateFields) . " WHERE breedingid = :breedingid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        // Fetch updated record
        $stmt = $pdo->prepare("
            SELECT breedingid, cowid, mating_date, bull_used, calving_date
            FROM breeding_production
            WHERE breedingid = :breedingid
        ");
        $stmt->bindParam(':breedingid', $data['breedingid']);
        $stmt->execute();
        $updatedRecord = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Breeding record updated successfully',
            'breeding_record' => $updatedRecord ?? []
        ]);
        exit();
    }

    
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
    exit();

} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
    exit();
}
?>
