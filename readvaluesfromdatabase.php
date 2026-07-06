<?php

// Izin verilen tablo adlari (beyaz liste). Tablo/bench adi SQL'e kimlik
// olarak girdigi icin bind_param ile baglanamaz; bu yuzden whitelist sart.
$allowedBenches = array('bench1', 'bench2', 'bench3', 'bench4', 'bench5');

if (isset($_POST['benchNo'])) {
    $benchNo = $_POST['benchNo'];

    if (!in_array($benchNo, $allowedBenches, true)) {
        http_response_code(400);
        echo json_encode(array('error' => 'Invalid benchNo'));
        exit;
    }

    $benchData = getDataFromDatabase($benchNo);
}

function getDataFromDatabase($benchNo) {
    include 'connection.php';

    // $benchNo cagiran tarafta beyaz liste ile dogrulandi; guvenli.
    $resultArray = $conn->query('SELECT * FROM ' . $benchNo);
    $jsonArray = array();

    while ($result = mysqli_fetch_assoc($resultArray)) {
        $jsonArray[] = $result;
    }
    echo json_encode($jsonArray);
}

?>
