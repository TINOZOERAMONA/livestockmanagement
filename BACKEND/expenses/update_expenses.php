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
// GET REQUEST - Fetch expenses
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $searchTerm = isset($_GET['search']) ? $_GET['search'] : '';

        if (!empty($searchTerm)) {
            // Search by transaction ID or type
            $stmt = $pdo->prepare("
                SELECT transactionid, type, description, amount, transaction_date 
                FROM expenses 
                WHERE transactionid LIKE :search OR type LIKE :search
                ORDER BY transaction_date DESC
            ");
            $searchParam = '%' . $searchTerm . '%';
            $stmt->bindParam(':search', $searchParam);
        } else {
            // Get all expenses
            $stmt = $pdo->prepare("
                SELECT transactionid, type, description, amount, transaction_date 
                FROM expenses 
                ORDER BY transaction_date DESC
            ");
        }

        $stmt->execute();
        $expenses = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'expenses' => $expenses,
            'count' => count($expenses)
        ]);
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error fetching expenses: ' . $e->getMessage()
        ]);
    }
}

// ============================
// POST/PUT REQUEST - Update expense
// ============================
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (empty($data['transactionid'])) {
            echo json_encode([
                'success' => false,
                'error' => 'Transaction ID is required'
            ]);
            exit();
        }

        // Check if transaction exists
        $stmt = $pdo->prepare("SELECT transactionid FROM expenses WHERE transactionid = :transactionid");
        $stmt->bindParam(':transactionid', $data['transactionid']);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Expense record not found'
            ]);
            exit();
        }

        // Build update query dynamically
        $updateFields = [];
        $params = [':transactionid' => $data['transactionid']];

        if (isset($data['type'])) {
            $updateFields[] = "type = :type";
            $params[':type'] = $data['type'];
        }

        if (isset($data['description'])) {
            $updateFields[] = "description = :description";
            $params[':description'] = $data['description'];
        }

        if (isset($data['amount'])) {
            $updateFields[] = "amount = :amount";
            $params[':amount'] = $data['amount'];
        }

        if (isset($data['transaction_date'])) {
            $updateFields[] = "transaction_date = :transaction_date";
            $params[':transaction_date'] = $data['transaction_date'];
        }

        if (empty($updateFields)) {
            echo json_encode([
                'success' => false,
                'error' => 'No fields to update'
            ]);
            exit();
        }

        // Execute update
        $sql = "UPDATE expenses SET " . implode(', ', $updateFields) . " WHERE transactionid = :transactionid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        // Fetch updated record
        $stmt = $pdo->prepare("
            SELECT transactionid, type, description, amount, transaction_date 
            FROM expenses 
            WHERE transactionid = :transactionid
        ");
        $stmt->bindParam(':transactionid', $data['transactionid']);
        $stmt->execute();
        $updatedExpense = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Expense record updated successfully',
            'expense' => $updatedExpense
        ]);

    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Error updating expense: ' . $e->getMessage()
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
