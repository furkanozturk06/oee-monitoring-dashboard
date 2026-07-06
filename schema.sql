-- schema.sql - OEE Monitoring Dashboard veritabani semasi
-- --------------------------------------------------------
-- Bu dosya, demo OLMAYAN (gercek) calisma yolunu tekrar uretilebilir kilar.
-- README kolonlari yalnizca duz metinle anlatiyordu; burada CREATE TABLE ve
-- kucuk bir ornek seed ile calistirilabilir hale getirildi.
--
-- Kullanim (MySQL / MariaDB):
--   mysql -u <kullanici> -p < schema.sql
--
-- Veritabani adi db_config.php icindeki $dbname ile ayni olmalidir
-- (ornek yapilandirmada: plcDB).

CREATE DATABASE IF NOT EXISTS plcDB
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE plcDB;

-- Bes CNC tezgahi icin ayni yapida bes tablo (bench1..bench5).
-- Kolonlar PHP katmaninin (readvaluesfromkepserver.php INSERT) yazdigi
-- alanlarla birebir ayni:
--   actionTime    : olcum zamani (Y-m-d H:i:s)
--   energy        : enerji durumu (0/1)
--   programStatus : program durumu (or. 1=calisiyor, 3=durus/program disi)
--   performance   : anlik performans yuzdesi (0..100)
--   stopCondition : durus nedeni kodu (0=yok,1..5)
--   axis          : eksen bilgisi

CREATE TABLE IF NOT EXISTS bench1 (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    actionTime    DATETIME     NOT NULL,
    energy        TINYINT      NOT NULL DEFAULT 0,
    programStatus TINYINT      NOT NULL DEFAULT 0,
    performance   SMALLINT     NOT NULL DEFAULT 0,
    stopCondition TINYINT      NOT NULL DEFAULT 0,
    axis          SMALLINT     NOT NULL DEFAULT 0,
    UNIQUE KEY uq_bench1_actionTime (actionTime)
);

CREATE TABLE IF NOT EXISTS bench2 (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    actionTime    DATETIME     NOT NULL,
    energy        TINYINT      NOT NULL DEFAULT 0,
    programStatus TINYINT      NOT NULL DEFAULT 0,
    performance   SMALLINT     NOT NULL DEFAULT 0,
    stopCondition TINYINT      NOT NULL DEFAULT 0,
    axis          SMALLINT     NOT NULL DEFAULT 0,
    UNIQUE KEY uq_bench2_actionTime (actionTime)
);

CREATE TABLE IF NOT EXISTS bench3 (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    actionTime    DATETIME     NOT NULL,
    energy        TINYINT      NOT NULL DEFAULT 0,
    programStatus TINYINT      NOT NULL DEFAULT 0,
    performance   SMALLINT     NOT NULL DEFAULT 0,
    stopCondition TINYINT      NOT NULL DEFAULT 0,
    axis          SMALLINT     NOT NULL DEFAULT 0,
    UNIQUE KEY uq_bench3_actionTime (actionTime)
);

CREATE TABLE IF NOT EXISTS bench4 (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    actionTime    DATETIME     NOT NULL,
    energy        TINYINT      NOT NULL DEFAULT 0,
    programStatus TINYINT      NOT NULL DEFAULT 0,
    performance   SMALLINT     NOT NULL DEFAULT 0,
    stopCondition TINYINT      NOT NULL DEFAULT 0,
    axis          SMALLINT     NOT NULL DEFAULT 0,
    UNIQUE KEY uq_bench4_actionTime (actionTime)
);

CREATE TABLE IF NOT EXISTS bench5 (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    actionTime    DATETIME     NOT NULL,
    energy        TINYINT      NOT NULL DEFAULT 0,
    programStatus TINYINT      NOT NULL DEFAULT 0,
    performance   SMALLINT     NOT NULL DEFAULT 0,
    stopCondition TINYINT      NOT NULL DEFAULT 0,
    axis          SMALLINT     NOT NULL DEFAULT 0,
    UNIQUE KEY uq_bench5_actionTime (actionTime)
);

-- --------------------------------------------------------
-- Kucuk ornek seed (grafiklerin bos kalmamasi icin).
-- Gercek ortamda KEPServer -> PHP yolu bu tablolari kendisi doldurur;
-- asagidaki satirlar yalnizca ilk kurulumda gorsel dogrulama icindir.
-- --------------------------------------------------------

INSERT IGNORE INTO bench1 (actionTime, energy, programStatus, performance, stopCondition, axis) VALUES
    ('2026-07-06 08:00:00', 1, 1, 82, 0, 0),
    ('2026-07-06 08:01:00', 1, 1, 88, 0, 1),
    ('2026-07-06 08:02:00', 1, 3, 0, 2, 0),
    ('2026-07-06 08:03:00', 1, 1, 79, 0, 2),
    ('2026-07-06 08:04:00', 0, 3, 0, 5, 0);

INSERT IGNORE INTO bench2 (actionTime, energy, programStatus, performance, stopCondition, axis) VALUES
    ('2026-07-06 08:00:00', 1, 1, 75, 0, 1),
    ('2026-07-06 08:01:00', 1, 3, 0, 1, 0),
    ('2026-07-06 08:02:00', 1, 1, 91, 0, 2),
    ('2026-07-06 08:03:00', 1, 1, 84, 0, 1),
    ('2026-07-06 08:04:00', 1, 3, 0, 3, 0);

INSERT IGNORE INTO bench3 (actionTime, energy, programStatus, performance, stopCondition, axis) VALUES
    ('2026-07-06 08:00:00', 1, 1, 68, 0, 0),
    ('2026-07-06 08:01:00', 1, 1, 72, 0, 1),
    ('2026-07-06 08:02:00', 1, 1, 80, 0, 2),
    ('2026-07-06 08:03:00', 1, 3, 0, 4, 0),
    ('2026-07-06 08:04:00', 1, 1, 77, 0, 1);

INSERT IGNORE INTO bench4 (actionTime, energy, programStatus, performance, stopCondition, axis) VALUES
    ('2026-07-06 08:00:00', 1, 1, 90, 0, 2),
    ('2026-07-06 08:01:00', 1, 1, 93, 0, 1),
    ('2026-07-06 08:02:00', 1, 1, 87, 0, 0),
    ('2026-07-06 08:03:00', 1, 1, 95, 0, 2),
    ('2026-07-06 08:04:00', 1, 3, 0, 2, 0);

INSERT IGNORE INTO bench5 (actionTime, energy, programStatus, performance, stopCondition, axis) VALUES
    ('2026-07-06 08:00:00', 1, 3, 0, 5, 0),
    ('2026-07-06 08:01:00', 1, 1, 64, 0, 1),
    ('2026-07-06 08:02:00', 1, 1, 70, 0, 2),
    ('2026-07-06 08:03:00', 1, 1, 66, 0, 0),
    ('2026-07-06 08:04:00', 1, 3, 0, 4, 0);
