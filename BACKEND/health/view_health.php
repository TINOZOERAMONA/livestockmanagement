<?php
include '../db_connect.php';

// SQL to fetch all health records
$sql = "SELECT cowid, check_up_date, disease, medication, date_of_immunization FROM health_records";
$result = $conn->query($sql);

echo "<h2>All Health Records</h2>";

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "Cow ID: " . $row["cowid"] . 
             " - Check-up Date: " . $row["check_up_date"] . 
             " - Disease: " . $row["disease"] . 
             " - Medication: " . $row["medication"] . 
             " - Date of Immunization: " . $row["date_of_immunization"] . "<br>";
    }
} else {
    echo "No health records found.";
}
?>
