<?php
include '../db_connect.php';

// SQL to fetch all expenses
$sql = "SELECT transactionid, `type`, description, amount, transaction_date FROM expenses";
$result = $conn->query($sql);

echo "<h2>All Expenses</h2>";

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "Transaction ID: " . $row["transactionid"] . 
             " - Type: " . $row["type"] . 
             " - Description: " . $row["description"] . 
             " - Amount: $" . $row["amount"] . 
             " - Date: " . $row["transaction_date"] . "<br>";
    }
} else {
    echo "No expenses found.";
}
?>
