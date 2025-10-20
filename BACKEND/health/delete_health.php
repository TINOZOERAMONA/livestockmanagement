<?php
include '../db_connect.php';

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    // Accept any field for deletion in the health_records table
    $fields = array(
        'cowid' => 'cowid',
        'check_up_date' => 'check_up_date',
        'disease' => 'disease',
        'medication' => 'medication',
        'date_of_immunization' => 'date_of_immunization'
    );

    $conditions = array();
    $values = array();
    foreach ($fields as $postKey => $dbField) {
        if (!empty($_POST[$postKey])) {
            // Use prepared statements for safety
            $conditions[] = "$dbField = ?";
            $values[] = $_POST[$postKey];
        }
    }

    if (count($conditions) > 0) {
        $sql = "DELETE FROM health_records WHERE " . implode(' AND ', $conditions);
        $stmt = $conn->prepare($sql);

        if ($stmt === false) {
            die("❌ Error preparing statement: " . $conn->error);
        }

        // Bind parameters dynamically
        $types = str_repeat('s', count($values)); // all strings; adjust for numeric fields if needed
        $bind_names = array_merge(array($types), $values);
        call_user_func_array(array($stmt, 'bind_param'), refValues($bind_names));

        if ($stmt->execute()) {
            echo "🗑️ Health record(s) deleted successfully!";
        } else {
            echo "❌ Error: " . $stmt->error;
        }

        $stmt->close();
    } else {
        echo "❌ Error: No valid field provided.";
    }
}

// Helper function for call_user_func_array with references
function refValues($arr) {
    if (strnatcmp(phpversion(), '5.3') >= 0) {
        $refs = array();
        foreach($arr as $key => $value) {
            $refs[$key] = &$arr[$key];
        }
        return $refs;
    }
    return $arr;
}
?>
