<?php
session_start();
require 'db_connect.php';

$user_id = $_SESSION['user_id'] ?? null;
if (!$user_id) die("Login first.");

$stmt = $pdo->prepare("
    SELECT carts.id AS cart_id, products.name, products.price, carts.quantity
    FROM carts
    JOIN products ON carts.product_id = products.id
    WHERE carts.user_id = ?
");
$stmt->execute([$user_id]);
$items = $stmt->fetchAll();

echo "<h2>Your Cart</h2>";
$total = 0;
foreach ($items as $item) {
    $subtotal = $item['price'] * $item['quantity'];
    $total += $subtotal;

    echo "<p>{$item['name']} - \${$item['price']} x {$item['quantity']} = \$" . number_format($subtotal, 2) . "</p>";
    echo "<form method='POST' action='update_cart.php'>
        <input type='hidden' name='cart_id' value='{$item['cart_id']}'>
        <input type='submit' name='action' value='+'>
        <input type='submit' name='action' value='-'>
        <input type='submit' name='action' value='Remove'>
    </form>";
}

echo "<p><strong>Total: \$" . number_format($total, 2) . "</strong></p>";
echo "<a href='checkout.php'>Checkout</a> | <a href='clear_cart.php'>Clear Cart</a>";
?>