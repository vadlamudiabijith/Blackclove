<?php
session_start();
require 'db_connect.php';

$cart_id = $_POST['cart_id'];
$action = $_POST['action'];

if ($action === '+') {
    $pdo->prepare("UPDATE carts SET quantity = quantity + 1 WHERE id = ?")->execute([$cart_id]);
} elseif ($action === '-') {
    $pdo->prepare("UPDATE carts SET quantity = GREATEST(quantity - 1, 1) WHERE id = ?")->execute([$cart_id]);
} elseif ($action === 'Remove') {
    $pdo->prepare("DELETE FROM carts WHERE id = ?")->execute([$cart_id]);
}

header("Location: cart.php");
?>