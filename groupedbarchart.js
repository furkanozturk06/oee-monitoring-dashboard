// groupedbarchart.js - Performans / Availability / OEE gruplanmis cubuk grafigi
// ----------------------------------------------------------------------------
// Onceki surumdeki 5'li if/else tekrari benchNo -> index eslemesiyle tek diziye
// indirildi. Ayrica her 45 sn'lik poll'de yeni bir Chart nesnesi olusturup
// oncekini yok etmiyordu (canvas/bellek sizintisi); artik tek bir Chart ornegi
// olusturulup .update() ile yenileniyor.

var BENCHES = ['bench1', 'bench2', 'bench3', 'bench4', 'bench5'];

// Her bench icin son hesaplanan degerler (indeks bench sirasiyla ayni).
var performanceData = [0, 0, 0, 0, 0];
var availabilityData = [0, 0, 0, 0, 0];
var oeeData = [0, 0, 0, 0, 0];

var groupedBarGraph = null;

$(document).ready(function () {
    BENCHES.forEach(writeDataToGroupedBarChart);
    setInterval(function () {
        BENCHES.forEach(writeDataToGroupedBarChart);
    }, 45000);
});

function writeDataToGroupedBarChart(benchNo) {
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

            var performance = calculatePerformance(response);
            if (performance != 0) {
                performanceData[idx] = performance;
            }

            var availability = calculateAvailability(response);
            if (availability != 0) {
                availabilityData[idx] = availability;
            }

            var oee = calculateOEE(response);
            if (oee != 0) {
                oeeData[idx] = oee;
            }

            renderChart();
        },
        error: function (jqXHR, textStatus, errorThrown) {
            console.log(jqXHR + textStatus + errorThrown);
        }
    });
}

function renderChart() {
    var chartdata = {
        labels: ["Bench-1", "Bench-2", "Bench-3", "Bench-4", "Bench-5"],
        datasets: [
            {
                label: "Performance",
                backgroundColor: "rgba(0, 0, 255, 0.75)",
                borderColor: "rgba(0, 0, 255, 1)",
                borderWidth: 1,
                data: performanceData
            },
            {
                label: "Availability",
                backgroundColor: "rgba(0, 255, 0, 0.75)",
                borderColor: "rgba(0, 255, 0, 1)",
                borderWidth: 1,
                data: availabilityData
            },
            {
                label: "OEE",
                backgroundColor: "rgba(255, 255, 0, 0.75)",
                borderColor: "rgba(255, 255, 0, 1)",
                borderWidth: 1,
                data: oeeData
            }
        ]
    };

    // Tek Chart ornegi: ilk cagirmada olustur, sonrakilerde sadece veriyi
    // guncelle (yeni canvas/bellek sizintisi olmadan).
    if (groupedBarGraph) {
        groupedBarGraph.data = chartdata;
        groupedBarGraph.update();
        return;
    }

    var ctx = $("#canvas2");
    groupedBarGraph = new Chart(ctx, {
        type: 'bar',
        data: chartdata,
        options: {
            scales: {
                yAxes: [{
                    scaleLabel: {
                        display: true,
                        labelString: 'Values %',
                    },
                    ticks: {
                        beginAtZero: true,
                        max: 100,
                    },
                }],
                xAxes: [{
                    scaleLabel: {
                        display: true,
                        labelString: 'Bench No'
                    }
                }],
            },
            responsive: true,
        }
    });
}

function calculatePerformance(response) {
    var len = response.length;
    var sum = 0;
    for (var i = 0; i < len; i++) {
        if (response[i].performance != 0) {
            sum += parseInt(response[i].performance);
        }
    }
    var performance = len ? parseInt(sum / len) : 0;
    return isNaN(performance) ? 0 : performance;
}

function calculateAvailability(response) {
    var len = response.length;
    var benchAv = 0;
    for (var i = 0; i < len; i++) {
        if (response[i].energy == 1 && response[i].programStatus != 3) {
            benchAv++;
        }
    }
    var availability = len ? parseInt(benchAv / len * 100) : 0;
    return isNaN(availability) ? 0 : availability;
}

// benchAv 0 ise (tamamen bosta pencere) performance = benchPerf / benchAv
// NaN uretirdi; guard ile 0'a duser.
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
