
/* =============================================================
   BABO DDev — Édition spéciale Noël 2026 / Nouvel An 2027
   Dates en UTC+0 (Côte d'Ivoire).
   Retour automatique à l'original le 31 janvier 2027 à 00 h 00.

   Tests :
   ?test=2026-12-20
   ?test=2026-12-25
   ?test=2026-12-30
   ?test=2026-12-31T23:59:50
   ?test=2027-01-01
   ?test=2027-01-15
   ?test=2027-01-31
============================================================= */

(function () {
    "use strict";

    var utc = function (y, m, d) {
        return Date.UTC(y, m - 1, d);
    };

    var START      = utc(2026, 12, 17);
    var NOEL       = utc(2026, 12, 25);
    var APRES_NOEL = utc(2026, 12, 26);
    var AN         = utc(2027, 1, 1);
    var APRES_AN   = utc(2027, 1, 2);
    var END        = utc(2027, 1, 31);

    /* ---------- Horloge réelle ou simulée avec ?test= ---------- */

    var offset = 0;
    var testing = false;

    var param = new URLSearchParams(location.search).get("test");

    if (param) {
        var dateString = param;

        if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
            dateString += "T12:00:00Z";
        } else if (
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(dateString)
        ) {
            dateString += "Z";
        }

        var simulatedTime = Date.parse(dateString);

        if (!isNaN(simulatedTime)) {
            offset = simulatedTime - Date.now();
            testing = true;
        }
    }

    function now() {
        return Date.now() + offset;
    }

    /* ---------- Détermination de la période ---------- */

    function phaseAt(t) {
        if (t < START || t >= END) return "off";

        if (t < NOEL) return "countdown";
        if (t < APRES_NOEL) return "noel";
        if (t < AN) return "newyear-countdown";
        if (t < APRES_AN) return "nouvel-an";

        return "derniers-jours";
    }

    var root = document.documentElement;

    var current = null;
    var box = null;
    var snow = null;
    var ready = false;
    var countdownTarget = null;

    /* Appliqué immédiatement pour éviter un flash sombre */

    if (phaseAt(now()) !== "off") {
        root.classList.add("xmas-on");
    }

    /* ---------- Génération des compteurs ---------- */

    function countdownHTML(title, label) {
        var unit = function (key, text) {
            return '<div class="xmas-unit">' +
                '<b data-u="' + key + '">00</b>' +
                '<span>' + text + '</span>' +
                '</div>';
        };

        return '<div class="xmas-countdown">' +

            '<div>' +
            '<p class="xmas-kicker">Édition spéciale des fêtes</p>' +
            '<p class="xmas-headline">' + title + '</p>' +
            '</div>' +

            '<div class="xmas-units" role="timer" aria-label="' + label + '">' +
            unit("d", "jours") +
            unit("h", "heures") +
            unit("m", "minutes") +
            unit("s", "secondes") +
            '</div>' +

            '</div>';
    }

    /* ---------- Cartes de vœux ---------- */

    function cardHTML(kind) {
        var noel = kind === "noel";
        var sparks = "";

        if (!noel) {
            sparks =
                '<i class="xmas-firework f1"></i>' +
                '<i class="xmas-firework f2"></i>' +
                '<i class="xmas-firework f3"></i>';
        }

        return '<article class="xmas-card xmas-card-' + kind + '">' +

            sparks +

            '<p class="xmas-card-date">' +
            (noel
                ? "25 décembre 2026"
                : "1<sup>er</sup> janvier 2027") +
            '</p>' +

            '<h2>' +
            (noel ? "Joyeux Noël" : "Bonne année 2027") +
            '</h2>' +

            '<p class="xmas-card-text">' +
            (noel
                ? "Que cette journée soit remplie de joie, de paix, d'amour et de belles réussites."
                : "Une nouvelle année, de nouvelles ambitions, de nouveaux projets et de nouvelles réussites.") +
            '</p>' +

            '<p class="xmas-card-sign">' +
            (noel
                ? "BABO DDev vous souhaite un merveilleux Noël."
                : "BABO DDev vous souhaite une excellente année 2027 !") +
            '</p>' +

            '</article>';
    }

    /* ---------- Message défilant ---------- */

    function tickerHTML(last) {
        var msg = last
            ? [
                "Derniers jours de l'édition festive",
                "Elle prend fin le 31 janvier 2027",
                "Meilleurs vœux de BABO DDev"
            ]
            : [
                "L'édition spéciale reste disponible jusqu'au 31 janvier 2027",
                "Joyeuses fêtes",
                "Merci pour votre visite"
            ];

        var group = msg.concat(msg).map(function (m) {
            return "<span>" + m + "</span>";
        }).join("");

        return '<div class="xmas-ticker">' +

            '<p class="xmas-sr">' +
            msg.join(". ") + '.' +
            '</p>' +

            '<div class="xmas-track" aria-hidden="true">' +
            '<div>' + group + '</div>' +
            '<div>' + group + '</div>' +
            '</div>' +

            '</div>';
    }

    /* ---------- Bannière de retour au portfolio original ---------- */

    function endBannerHTML() {
        return '<div class="xmas-end-banner">' +

            '<div class="xmas-end-copy">' +
            '<span>ÉDITION SPÉCIALE BABO DDev</span>' +
            '<strong>Retour à votre portfolio habituel dans</strong>' +
            '</div>' +

            '<div class="xmas-units" role="timer" aria-label="Compte à rebours avant le retour au portfolio original">' +

            '<div class="xmas-unit">' +
            '<b data-u="d">00</b><span>jours</span>' +
            '</div>' +

            '<div class="xmas-unit">' +
            '<b data-u="h">00</b><span>heures</span>' +
            '</div>' +

            '<div class="xmas-unit">' +
            '<b data-u="m">00</b><span>minutes</span>' +
            '</div>' +

            '<div class="xmas-unit">' +
            '<b data-u="s">00</b><span>secondes</span>' +
            '</div>' +

            '</div>' +

            '</div>';
    }

    /* ---------- Bonnet de Noël ---------- */

    var HAT =
        '<svg class="xmas-hat" viewBox="0 0 120 100" aria-hidden="true">' +

        '<path d="M16 76C18 40 40 10 70 10c24 0 38 20 40 46-10-12-20-16-28-14 8 10 13 22 14 34z" fill="#c1121f"/>' +

        '<path d="M70 10c24 0 38 20 40 46-10-12-20-16-28-14C80 30 76 20 70 10z" fill="#9b0d18"/>' +

        '<rect x="8" y="70" width="96" height="22" rx="11" fill="#fffaf3"/>' +

        '<circle cx="108" cy="60" r="11" fill="#fffaf3"/>' +

        '</svg>';

    /* ---------- Neige douce dans l'accueil ---------- */

    function startSnow(hero) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return null;
        }

        var canvas = document.createElement("canvas");

        canvas.className = "xmas-snow";
        canvas.setAttribute("aria-hidden", "true");

        hero.insertBefore(canvas, hero.firstChild);

        var ctx = canvas.getContext("2d");
        var flakes = [];

        var w = 0;
        var h = 0;
        var raf = 0;

        function size() {
            w = canvas.width = hero.clientWidth;
            h = canvas.height = hero.clientHeight;

            var n = Math.min(90, Math.round(w / 15));

            flakes = [];

            for (var i = 0; i < n; i++) {
                flakes.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 1.2 + Math.random() * 2.8,
                    v: 0.25 + Math.random() * 0.6,
                    p: Math.random() * 6.28
                });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);

            flakes.forEach(function (f) {
                f.y += f.v;
                f.p += 0.01;
                f.x += Math.sin(f.p) * 0.3;

                if (f.y > h + 5) {
                    f.y = -5;
                    f.x = Math.random() * w;
                }

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, 6.29);

                ctx.fillStyle = "#fff";
                ctx.shadowColor = "rgba(92,120,160,.65)";
                ctx.shadowBlur = 5;

                ctx.fill();
            });

            raf = requestAnimationFrame(draw);
        }

        size();
        draw();

        window.addEventListener("resize", size);

        return function () {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", size);
            canvas.remove();
        };
    }

    /* ---------- Affichage selon la période ---------- */

    function render(phase) {
        var hero = document.getElementById("accueil");

        if (!hero) return;

        document.querySelectorAll(".xmas-box, .xmas-hat").forEach(function (e) {
            e.remove();
        });

        if (snow) {
            snow();
            snow = null;
        }

        box = null;
        countdownTarget = null;

        root.classList.toggle("xmas-on", phase !== "off");
        root.setAttribute("data-xmas", phase);

        if (phase === "off") {
            return;
        }

        /* Police éditoriale */

        if (!document.getElementById("xmas-font")) {
            var link = document.createElement("link");

            link.id = "xmas-font";
            link.rel = "stylesheet";

            link.href =
                "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap";

            document.head.appendChild(link);
        }

        box = document.createElement("div");
        box.className = "xmas-box";

        if (phase === "countdown") {
            countdownTarget = NOEL;

            box.innerHTML = countdownHTML(
                "Noël arrive dans",
                "Compte à rebours jusqu'à Noël"
            );

        } else if (phase === "noel") {
            box.innerHTML = cardHTML("noel");

        } else if (phase === "newyear-countdown") {
            countdownTarget = AN;

            box.innerHTML = countdownHTML(
                "2027 arrive dans",
                "Compte à rebours jusqu'au Nouvel An 2027"
            );

        } else if (phase === "nouvel-an") {
            box.innerHTML = cardHTML("an");

        } else if (phase === "derniers-jours") {
            countdownTarget = END;

            box.innerHTML =
                tickerHTML(true) +
                endBannerHTML();
        }

        if (testing) {
            box.insertAdjacentHTML(
                "beforeend",
                '<p class="xmas-test">Mode test : date simulée</p>'
            );
        }

        var grid = hero.querySelector(":scope > .grid");

        (grid || hero).insertBefore(
            box,
            (grid || hero).firstChild
        );

        var frame = hero.querySelector(".profile-frame");

        if (frame) {
            frame.insertAdjacentHTML("beforeend", HAT);
        }

        snow = startSnow(hero);
    }

    /* ---------- Actualisation des compteurs ---------- */

    function update() {
        if (!ready) return;

        var t = now();
        var phase = phaseAt(t);

        if (phase !== current) {
            current = phase;
            render(phase);
        }

        if (countdownTarget && box) {
            var seconds = Math.max(
                0,
                Math.ceil((countdownTarget - t) / 1000)
            );

            var values = {
                d: Math.floor(seconds / 86400),
                h: Math.floor(seconds / 3600) % 24,
                m: Math.floor(seconds / 60) % 60,
                s: seconds % 60
            };

            Object.keys(values).forEach(function (key) {
                var node = box.querySelector('[data-u="' + key + '"]');

                if (node) {
                    node.textContent = String(values[key]).padStart(2, "0");
                }
            });
        }
    }

    /* ---------- Initialisation et synchronisation ---------- */

    function init() {
        ready = true;

        update();

        /* Recalcul chaque seconde */

        setInterval(update, 1000);

        /* Synchronisation après retour sur l'onglet */

        document.addEventListener("visibilitychange", update);
        window.addEventListener("focus", update);
        window.addEventListener("pageshow", update);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
