<?php
session_start();
require 'db_connect.php';

$products = $pdo->query("SELECT * FROM products")->fetchAll();

foreach ($products as $product) {
    echo "<p>{$product['name']} - \${$product['price']}</p>";
    echo "<form method='POST' action='add_to_cart.php'>
        <input type='hidden' name='product_id' value='{$product['id']}'>
        <input type='submit' value='Add to Cart'>
    </form>";
}
?>