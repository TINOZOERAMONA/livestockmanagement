<?php
include '../db_connect.php';

// SQL to fetch all feeding records
$sql = "SELECT feedingid, cowid, feed_type, quantity, feeding_date FROM feeding_records";
$result = $conn->query($sql);

echo "<h2>All Feeding Records</h2>";

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "Feeding ID: " . $row["feedingid"] . 
             " - Cow ID: " . $row["cowid"] . 
             " - Feed Type: " . $row["feed_type"] . 
             " - Quantity: " . $row["quantity"] . 
             " - Feeding Date: " . $row["feeding_date"] . "<br>";
    }
} else {
    echo "No feeding records found.";
}
?>
