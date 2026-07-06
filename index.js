// index.js - Ana izleme ekrani mantigi
// -----------------------------------
// Kartlarin arkaplan rengini/durumunu ve OEE yuzdesini gunceller.
// Onceki surumdeki 5'li if/else tekrari benchNo ile anahtarlanan tek bir
// akisa indirildi; boylece kod ~%60 kisaldi ve bakimi kolaylasti.

// Izlenen tezgahlar. Yeni tezgah eklemek icin sadece bu diziyi genisletin;
// HTML'de ilgili #benchNCard / #benchNStatus / #benchNOEE ogeleri bulunmali.
var BENCHES = ['bench1', 'bench2', 'bench3', 'bench4', 'bench5'];

// Yenileme araliklari (ms). Portfolyo/demo icin makul bir tempo; onceki
// surum saniyede 5 yazma + 10 okuma cagrisi yapiyordu (asiri yuk).
var WRITE_INTERVAL_MS = 5000;  // KEPServer -> DB yazma tetikleme
var CARD_INTERVAL_MS = 3000;   // kart durumu + OEE yenileme

$(document).ready(function () {
    // Ilk boyama gecikmesiz olsun.
    refreshAllCards();

    setInterval(writeDataToDatabase, WRITE_INTERVAL_MS);
    setInterval(refreshAllCards, CARD_INTERVAL_MS);
});

function refreshAllCards() {
    BENCHES.forEach(function (benchNo) {
        writeDataToTable(benchNo);
        writeDataOnCards(benchNo);
    });
}

function writeDataToTable(benchNo) {
    $.ajax({
        url: 'readvaluesfromdatabase.php',
        type: 'POST',
        dataType: 'JSON',
        data: { 'benchNo': benchNo },
        success: function (response) {
            var oee = calculateOEE(response);
            $('#' + benchNo + 'OEE').text('OEE: %' + oee);
        },
        error: function (jqXHR, textStatus, errorThrown) {
            console.log(jqXHR + textStatus + errorThrown);
        }
    });
}

// OEE = quality * performance * availability.
// benchAv (kullanilabilir pencere sayisi) 0 ise (tamamen bosta gecen aralik)
// bolme NaN uretirdi ve karta "NaN" yazardi; benchAv guard'i ile 0'a duser.
function calculateOEE(response) {
    var len = response.length;
    var benchPerf = 0;
    var benchAv = 0;

    for (var i = 0; i < len; i++) {
        if (response[i].performance != 0) {
            benchPerf += parseInt(response[i].performance);
        }
        if (response[i].energy == 1 && response[i].programStatus != 3) {
            benchAv++;
        }
    }

    var quality = 1;
    var performance = benchAv ? (benchPerf / benchAv) : 0;
    var availability = len ? (benchAv / len) : 0;
    var oee = parseInt(quality * performance * availability);
    return isNaN(oee) ? 0 : oee;
}

function writeDataOnCards(benchNo) {
    $.ajax({
        url: 'livefromkepserver.php',
        type: 'POST',
        dataType: 'JSON',
        data: { 'benchNo': benchNo },
        success: function (response) {
            var card = $('#' + response.benchNo + 'Card');
            var status = $('#' + response.benchNo + 'Status');

            if (response.currentStatus == 1) {
                card.css('background-color', 'green');
                status.text('Working');
            } else {
                card.css('background-color', 'red');
                status.text(calculateStopCondition(response));
            }
        },
        error: function (jqXHR, textStatus, errorThrown) {
            console.log(jqXHR + textStatus + errorThrown);
        }
    });
}

function writeDataToDatabase() {
    $.ajax({
        url: 'readvaluesfromkepserver.php',
        type: 'POST',
        dataType: 'JSON',
        data: {},
        success: function (response) { },
        error: function (jqXHR, textStatus, errorThrown) {
            console.log(jqXHR + textStatus + errorThrown);
        }
    });
}

function calculateStopCondition(response) {
    var labels = {
        1: 'Program Failure',
        2: 'Breakdown',
        3: 'Tool Errors',
        4: 'Program Ended'
    };
    return labels[response.currentStopCondition] || 'Idle';
}
