// stopconditionhistogram.js - Durus nedeni histogram + pasta grafikleri
// ----------------------------------------------------------------------
// Onceki surumde 5 bench icin histogram + pasta bloklari elle kopyalanmisti
// (13 canvas, her biri ~30 satir). Ayrica her 45 sn'lik poll'de 13 yeni Chart
// nesnesi olusturulup oncekiler yok edilmiyordu (canvas/bellek sizintisi).
// Simdi bench'ler dizilerle donuluyor ve her canvas icin tek Chart ornegi
// olusturulup .update() ile yenileniyor.

var BENCHES = ['bench1', 'bench2', 'bench3', 'bench4', 'bench5'];

// stopData[idx] -> ilgili bench'in durus kodu listesi.
var stopData = [[], [], [], [], []];

var actionTimeData = [];
var preBench;

var STOP_LABELS = ["Program Failure", "Breakdown", "Tool Errors", "Program Ended", "Idle"];
var STOP_COLORS = [
    "rgba(0, 0, 255, 0.75)",
    "rgba(0, 255, 0, 0.75)",
    "rgba(255, 255, 0, 0.75)",
    "rgba(255, 0, 0, 0.75)",
    "rgba(210, 125, 45, 0.75)"
];

// Canvas eslemesi (HTML'deki id'lerle ayni).
var HIST_CANVASES = ["canvas3", "canvas4", "canvas5", "canvas6", "canvas7"];   // bench basina histogram
var PIE_CANVASES = ["canvas9", "canvas10", "canvas11", "canvas12", "canvas13"]; // bench basina pasta
var OVERALL_PIE_CANVAS = "canvas8";                                             // genel pasta

// Tek sefer olusturulan Chart ornekleri (canvas id -> Chart).
var chartRegistry = {};

$(document).ready(function () {
    BENCHES.forEach(writeDataToHistogram);
    setInterval(function () {
        BENCHES.forEach(writeDataToHistogram);
    }, 45000);
});

function writeDataToHistogram(benchNo) {
    $.ajax({
        url: "readvaluesfromdatabase.php",
        type: "POST",
        dataType: 'JSON',
        data: { 'benchNo': benchNo },
        success: function (response) {
            var idx = BENCHES.indexOf(benchNo);
            if (idx === -1) {
                return;
            }

            // Bu bench'in durus listesini sifirla ve yeniden doldur.
            stopData[idx] = [];

            for (var i in response) {
                if (!actionTimeData.includes(response[i].actionTime) || benchNo != preBench) {
                    actionTimeData.push(response[i].actionTime);
                    if (response[i].stopCondition != 0) {
                        stopData[idx].push(response[i].stopCondition);
                    }
                }
            }

            preBench = benchNo;

            // Her bench icin durus kodu sayimlari (5 kategori).
            var counts = BENCHES.map(function (_, bIdx) {
                var c = [0, 0, 0, 0, 0];
                for (var j = 0; j < stopData[bIdx].length; j++) {
                    var item = parseInt(stopData[bIdx][j], 10);
                    if (item >= 1 && item <= 5) {
                        c[item - 1]++;
                    }
                }
                return c;
            });

            var percentages = counts.map(calculatePercentage);
            var overallPercentage = calculateOverallPercentage(percentages);

            // Bench basina histogram + pasta.
            BENCHES.forEach(function (_, bIdx) {
                renderBarChart(HIST_CANVASES[bIdx], counts[bIdx]);
                renderPieChart(PIE_CANVASES[bIdx], percentages[bIdx], false);
            });

            // Genel (tum bench'ler) pasta.
            renderPieChart(OVERALL_PIE_CANVAS, overallPercentage, true);
        },
        error: function (jqXHR, textStatus, errorThrown) {
            console.log(jqXHR + textStatus + errorThrown);
        }
    });
}

function renderBarChart(canvasId, data) {
    var existing = chartRegistry[canvasId];
    if (existing) {
        existing.data.datasets[0].data = data;
        existing.update();
        return;
    }

    var ctx = $("#" + canvasId);
    chartRegistry[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: STOP_LABELS,
            datasets: [{
                data: data,
                backgroundColor: STOP_COLORS
            }]
        },
        options: {
            scales: {
                yAxes: [{
                    scaleLabel: {
                        display: true,
                        labelString: 'Count',
                    },
                    ticks: {
                        beginAtZero: true,
                    },
                }],
                xAxes: [{
                    scaleLabel: {
                        display: true,
                        labelString: 'Stop Condition'
                    }
                }],
            },
            legend: {
                display: false
            },
        }
    });
}

function renderPieChart(canvasId, data, isOverall) {
    var existing = chartRegistry[canvasId];
    if (existing) {
        existing.data.datasets[0].data = data;
        existing.update();
        return;
    }

    var config = {
        type: 'pie',
        data: {
            labels: STOP_LABELS,
            datasets: [{
                data: data,
                borderColor: ['black', 'black', 'black', 'black', 'black'],
                borderWidth: [1, 1],
                backgroundColor: STOP_COLORS
            }]
        }
    };

    if (isOverall) {
        config.options = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                labels: {
                    render: 'percentage',
                    fontColor: ['white', 'white', 'white', 'white', 'white'],
                    precision: 1,
                }
            },
        };
    }

    var ctx = $("#" + canvasId);
    chartRegistry[canvasId] = new Chart(ctx, config);
}

function calculatePercentage(arr) {
    var newArr = [];
    var sum = 0;
    for (let i = 0; i < arr.length; i++) {
        sum += arr[i];
    }
    for (let i = 0; i < arr.length; i++) {
        // sum 0 ise (hic durus yok) NaN yerine 0 dondur.
        newArr[i] = sum ? (arr[i] / sum * 100) : 0;
    }
    return newArr;
}

function calculateOverallPercentage(percentageArrays) {
    var newArr = [];
    var count = percentageArrays.length;
    for (let i = 0; i < percentageArrays[0].length; i++) {
        var total = 0;
        for (let b = 0; b < count; b++) {
            total += percentageArrays[b][i];
        }
        newArr[i] = total / count;
    }
    return newArr;
}
