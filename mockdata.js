/*
 * mockdata.js - Ornek/Demo veri modu
 * -----------------------------------
 * MySQL + KEPServerEX olmadan panonun tarayicida dolu gorunmesi icin
 * jQuery AJAX cagrilarini yakalayip gercekci sahte veri uretir.
 *
 * ACIP KAPATMA:
 *   window.OEE_DEMO_MODE = true  -> demo verisi kullanilir (varsayilan).
 *   window.OEE_DEMO_MODE = false -> gercek PHP uc noktalarina gidilir.
 * Bu dosya PHP/MySQL katmanina DOKUNMAZ; sadece on yuzde calisir.
 */
(function () {
    // Varsayilan olarak demo modu acik. Gercek ortamda kapatmak icin bu
    // dosyayi HTML'den cikarin ya da OEE_DEMO_MODE = false yapin.
    if (typeof window.OEE_DEMO_MODE === 'undefined') {
        window.OEE_DEMO_MODE = true;
    }

    if (!window.OEE_DEMO_MODE || typeof jQuery === 'undefined') {
        return;
    }

    // ----- Deterministik sahte veri uretimi (bench basina sabit tohum) -----
    var STOP_CONDITIONS = [1, 2, 3, 4, 5]; // Program Failure, Breakdown, Tool Errors, Program Ended, Idle

    function seededRandom(seed) {
        // Basit LCG; her cagirmada 0..1 arasi deterministik deger.
        var s = seed % 2147483647;
        if (s <= 0) { s += 2147483646; }
        return function () {
            s = (s * 16807) % 2147483647;
            return (s - 1) / 2147483646;
        };
    }

    function benchSeed(benchNo) {
        // 'bench3' -> 3
        var n = parseInt(String(benchNo).replace(/[^0-9]/g, ''), 10);
        return isNaN(n) ? 1 : n;
    }

    // Her bench icin bir kez uretilip onbellege alinan gecmis kayit dizisi.
    var historyCache = {};

    function buildHistory(benchNo) {
        if (historyCache[benchNo]) {
            return historyCache[benchNo];
        }
        var rnd = seededRandom(benchSeed(benchNo) * 7919 + 13);
        var rows = [];
        var ROW_COUNT = 180;                 // ~yeterli veri noktasi
        var t = Date.now() - ROW_COUNT * 60000; // 1 dk araliklarla geriye

        // Bench'e gore hafif farkli calisma profili.
        var baseAvail = 0.6 + (benchSeed(benchNo) % 5) * 0.06; // 0.60..0.84

        for (var i = 0; i < ROW_COUNT; i++) {
            var working = rnd() < baseAvail;
            var energy, programStatus, performance, stopCondition;

            if (working) {
                energy = 1;
                programStatus = 1;                       // calisiyor
                performance = 55 + Math.floor(rnd() * 45); // %55..99
                stopCondition = 0;
            } else {
                energy = rnd() < 0.5 ? 0 : 1;
                programStatus = 3;                       // duruş / program disi
                performance = 0;
                stopCondition = STOP_CONDITIONS[Math.floor(rnd() * STOP_CONDITIONS.length)];
            }

            var d = new Date(t + i * 60000);
            rows.push({
                id: String(i + 1),
                actionTime: formatDate(d),
                energy: String(energy),
                programStatus: String(programStatus),
                performance: String(performance),
                stopCondition: String(stopCondition),
                axis: String(Math.floor(rnd() * 3))
            });
        }
        historyCache[benchNo] = rows;
        return rows;
    }

    function formatDate(d) {
        function p(n) { return (n < 10 ? '0' : '') + n; }
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
            ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    }

    // Canli durum: gecmisin son satirindan turetilir.
    function liveStatus(benchNo) {
        var rows = buildHistory(benchNo);
        var last = rows[rows.length - 1];
        var currentStatus, currentStopCondition;
        if (last.energy === '1' && last.programStatus !== '3') {
            currentStatus = 1;
            currentStopCondition = 0;
        } else {
            currentStatus = 0;
            currentStopCondition = parseInt(last.stopCondition, 10) || 5;
        }
        return {
            benchNo: benchNo,
            currentStatus: currentStatus,
            currentStopCondition: currentStopCondition
        };
    }

    // ----- jQuery.ajax'i sarmala: sadece proje uc noktalarini yakala -----
    var realAjax = jQuery.ajax;

    jQuery.ajax = function (settings) {
        var url = settings && settings.url ? String(settings.url) : '';
        var data = (settings && settings.data) || {};
        var benchNo = data.benchNo;

        var payload = null;

        if (url.indexOf('readvaluesfromdatabase.php') !== -1) {
            payload = buildHistory(benchNo || 'bench1');
        } else if (url.indexOf('livefromkepserver.php') !== -1) {
            payload = liveStatus(benchNo || 'bench1');
        } else if (url.indexOf('readvaluesfromkepserver.php') !== -1) {
            // Yazma uc noktasi; demo modda islem yok.
            payload = { status: 'ok', demo: true };
        }

        if (payload === null) {
            // Proje disi bir istek (CDN vb.) -> gercek ajax'a birak.
            return realAjax.apply(this, arguments);
        }

        // jqXHR benzeri, then/done/fail zincirini destekleyen sahte nesne.
        var deferred = jQuery.Deferred();
        setTimeout(function () {
            try {
                if (typeof settings.success === 'function') {
                    settings.success(payload, 'success', {});
                }
                deferred.resolve(payload, 'success', {});
            } catch (e) {
                if (typeof settings.error === 'function') {
                    settings.error({}, 'error', e && e.message);
                }
                deferred.reject({}, 'error', e && e.message);
            }
        }, 10);
        return deferred.promise();
    };
})();
