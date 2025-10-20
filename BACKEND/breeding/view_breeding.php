<?php
include '../db_connect.php';

// SQL to join breeding_production with cows table to get breed
$sql = "
    SELECT bp.breedingid, bp.cowid, c.breed, bp.mating_date, bp.bull_used, bp.calving_date
    FROM breeding_production bp
    JOIN cows c ON bp.cowid = c.cowid
";
$result = $conn->query($sql);

echo "<h2>Breeding Records with Animal Breed</h2>";

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "Breeding ID: " . $row["breedingid"] . 
             " - Cow ID: " . $row["cowid"] . 
             " - Breed: " . $row["breed"] . 
             " - Mating Date: " . $row["mating_date"] . 
             " - Bull Used: " . $row["bull_used"] . 
             " - Calving Date: " . $row["calving_date"] . "<br>";
    }
} else {
    echo "No breeding records found.";
}
?>
