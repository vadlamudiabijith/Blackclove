<?php
session_start();
require 'db_connect.php';

$user_id = $_SESSION['user_id'];
$pdo->prepare("DELETE FROM carts WHERE user_id = ?")->execute([$user_id]);

header("Location: cart.php");
?>