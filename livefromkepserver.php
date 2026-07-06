<?php

if (isset($_POST['benchNo'])) {
    $benchNo = $_POST['benchNo'];

    // Varsayilan degerler; asagida hesaplanan degerlerle ezilir.
    $currentStatus = 2;
    $currentStopCondition = 0;

    // Hesaplanan durumu geri al (onceden hesaplanip atilmiyordu).
    $benchData = getDataFromKepserver($benchNo);
    $currentStatus = $benchData['currentStatus'];
    $currentStopCondition = $benchData['currentStopCondition'];

    $arr = array(
        'benchNo' => $benchNo,
        'currentStatus' => $currentStatus,
        'currentStopCondition' => $currentStopCondition
     );

    echo json_encode($arr);
}


function getDataFromKepserver($benchNo) {
    include 'readvaluesfromkepserver.php';
    if($benchNo == 'bench1') {
        return calculateStatus($energy1, $programStatus1, $stopCondition1);
    }
    else if($benchNo == 'bench2') {
        return calculateStatus($energy2, $programStatus2, $stopCondition2);
    }
    else if($benchNo == 'bench3') {
        return calculateStatus($energy3, $programStatus3, $stopCondition3);
    }
    else if($benchNo == 'bench4') {
        return calculateStatus($energy4, $programStatus4, $stopCondition4);
    }
    else {
        return calculateStatus($energy5, $programStatus5, $stopCondition5);
    }
}


function calculateStatus($energyUrl, $programStatusUrl, $stopCondition) {
    $energy = readValue($energyUrl);
    $programStatus = readValue($programStatusUrl);
    $stopCondition = readValue($stopCondition);

    $currentStatus = 0;
    $currentStopCondition = 0;

    if($energy == 1 && $programStatus != 3) {
        $currentStatus = 1;
    }
    else {
        $currentStatus = 0;
        $currentStopCondition = $stopCondition;
    }

    return array(
        'currentStatus' => $currentStatus,
        'currentStopCondition' => $currentStopCondition
    );
}
