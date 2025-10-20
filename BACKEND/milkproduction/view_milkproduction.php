<?php
include '../db_connect.php';

// SQL to fetch all milk production records
$sql = "SELECT milkid, cowid, date_collected, quantity, quality FROM milkproduction";
$result = $conn->query($sql);

echo "<h2>All Milk Production Records</h2>";

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "Milk ID: " . $row["milkid"] . 
             " - Cow ID: " . $row["cowid"] . 
             " - Date Collected: " . $row["date_collected"] . 
             " - Quantity: " . $row["quantity"] . 
             " - Quality: " . $row["quality"] . "<br>";
    }
} else {
    echo "No milk production records found.";
}
?>
