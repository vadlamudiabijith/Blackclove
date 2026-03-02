<?php
session_start();
require 'db_connect.php';

$user_id = $_SESSION['user_id'];
$pdo->prepare("DELETE FROM carts WHERE user_id = ?")->execute([$user_id]);

echo "<h2>Thank you for your order!</h2><a href='products.php'>Continue Shopping</a>";
?>