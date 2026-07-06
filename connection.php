<?php

    // Veritabani kimlik bilgileri gitignore'lu db_config.php dosyasindan gelir.
    // Ilk kurulumda db_config.example.php dosyasini "db_config.php" olarak kopyalayin.
    require_once __DIR__ . '/db_config.php';

    // create connection
    $conn = new mysqli($servername, $username, $password, $dbname);

    // check connection
    if ($conn -> connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }

?>
