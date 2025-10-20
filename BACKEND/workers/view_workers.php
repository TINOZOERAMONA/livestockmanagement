<?php
include '../db_connect.php';

// SQL to fetch all workers
$sql = "SELECT workerid, names, `role`, contact FROM workers";
$result = $conn->query($sql);

echo "<h2>All Workers</h2>";

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "Worker ID: " . $row["workerid"] . 
             " - Names: " . $row["names"] . 
             " - Role: " . $row["role"] . 
             " - Contact: " . $row["contact"] . "<br>";
    }
} else {
    echo "No workers found.";
}
?>
