// performancechart.js - Zaman icinde performans cizgi grafigi
// -----------------------------------------------------------
// 5'li if/else tekrari benchNo -> index eslemesiyle tek diziye indirildi.
// Ayrica her 45 sn'lik poll'de yeni Chart nesnesi olusturulup oncekisi
// yok edilmiyordu (canvas/bellek sizintisi); artik tek ornek .update() ile
// yenileniyor.

var BENCHES = ['bench1', 'bench2', 'bench3', 'bench4', 'bench5'];

// performanceData[idx] -> ilgili bench'in performans serisi.
var performanceData = [[], [], [], [], []];

var actionTimeData = [];
var preBench;

var lineGraph = null;

// Datasetlerin sabit gorsel stili (bench sirasiyla).
var DATASET_STYLES = [
    { label: "bench1", color: "0, 0, 255" },
    { label: "bench2", color: "0, 255, 0" },
    { label: "bench3", color: "255, 255, 0" },
    { label: "bench4", color: "225, 0, 0" },
    { label: "bench5", color: "210, 125, 45" }
];

$(document).ready(function () {
    BENCHES.forEach(writeDataToLineChartPerformance);
    setInterval(function () {
        BENCHES.forEach(writeDataToLineChartPerformance);
    }, 45000);
});

function writeDataToLineChartPerformance(benchNo) {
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

            for (var i in response) {
                if (!actionTimeData.includes(response[i].actionTime) || benchNo != preBench) {
                    actionTimeData.push(response[i].actionTime);

                    if (response[i].performance != 0) {
                        performanceData[idx].push(response[i].performance);
                    }
                }
            }

            var actionTimeDataIndexes = [];
            var len = actionTimeData.length;
            var firstIndex = 0;
            var index = 0;
            for (let i = 0; i < 9; i++) {
                if (i == 0) {
                    firstIndex = parseInt(len / 10);
                    actionTimeDataIndexes.push(actionTimeData[firstIndex]);
                } else {
                    index = firstIndex * (i + 1);
                    actionTimeDataIndexes.push(actionTimeData[index]);
                }
            }

            actionTimeDataIndexes.sort();
            preBench = benchNo;

            renderChart(actionTimeDataIndexes);
        },
        error: function (jqXHR, textStatus, errorThrown) {
            console.log(jqXHR + textStatus + errorThrown);
        }
    });
}

function renderChart(labels) {
    var datasets = DATASET_STYLES.map(function (style, idx) {
        return {
            label: style.label,
            fill: false,
            lineTension: 0.1,
            backgroundColor: "rgba(" + style.color + ", 0.75)",
            borderColor: "rgba(" + style.color + ", 1)",
            pointHoverBackgroundColor: "rgba(" + style.color + ", 1)",
            pointHoverBorderColor: "rgba(" + style.color + ", 1)",
            data: performanceData[idx]
        };
    });

    var chartdata = { labels: labels, datasets: datasets };

    if (lineGraph) {
        lineGraph.data = chartdata;
        lineGraph.update();
        return;
    }

    var ctx = $("#canvas1");
    lineGraph = new Chart(ctx, {
        type: 'line',
        data: chartdata,
        options: {
            scales: {
                yAxes: [{
                    scaleLabel: {
                        display: true,
                        labelString: 'Performance %',
                    }
                }],
                xAxes: [{
                    scaleLabel: {
                        display: true,
                        labelString: 'Time'
                    }
                }],
            }
        }
    });
}
