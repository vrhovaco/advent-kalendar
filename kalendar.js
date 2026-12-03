(function () {
  "use strict";

  var K = window.KALENDAR;
  if (!K || !Array.isArray(K.dani)) {
    document.body.textContent = "Kalendar nema podatke na vrhu stranice.";
    return;
  }

  function testParam() {
    try {
      var q = new URLSearchParams(window.location.search);
      if (!q.has("t")) return null;
      return q.get("t");
    } catch (e) {
      return null;
    }
  }

  var testVrijednost = testParam();
  var testOtvoreno = testVrijednost === "1";
  var testZatvoreno = testVrijednost !== null && !testOtvoreno;
  var test = testOtvoreno || testZatvoreno;
  var privremeno = new Set();
  var KLJUC = testZatvoreno ? "" : ("advent-valentina-" + (testOtvoreno ? "test" : (K.pamcenje || 1)));
  try { localStorage.removeItem("advent-valentina-otvoreno"); } catch (e) {}
  var MJESECI = [
    "januara", "februara", "marta", "aprila", "maja", "juna",
    "jula", "augusta", "septembra", "oktobra", "novembra", "decembra"
  ];
  var VRSTA = {
    pismo: "pismo",
    lista: "lista",
    slika: "slika",
    audio: "glas",
    video: "video",
    vauzer: "obećanje"
  };

  var otkljucano = K.otkljucano === true || test;
  var zadnjeFokus = null;
  var toastTimer = 0;

  document.title = "Advent kalendar za Valentinu";

  function dijelovi(iso) {
    return String(iso).split("-").map(Number);
  }

  function datumVrata(dan) {
    var p = dijelovi(K.prvaVrata);
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] + (dan - 1)));
    return dt.toISOString().slice(0, 10);
  }

  function isoDana(dan) {
    if (dan && dan.datum) return dan.datum;
    return datumVrata(dan.dan);
  }

  function danasIso() {
    var zona = K.zona || "Europe/Ljubljana";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: zona,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  function datumTekst(iso) {
    var p = dijelovi(iso);
    return p[2] + ". " + MJESECI[p[1] - 1];
  }

  function lepoGodina(iso) {
    var p = dijelovi(iso);
    return p[2] + ". " + MJESECI[p[1] - 1] + " " + p[0] + ".";
  }

  function kratko(iso) {
    var p = dijelovi(iso);
    return p[2] + "." + p[1] + ".";
  }

  function moze(iso) {
    return otkljucano || iso <= danasIso();
  }

  function procitaj() {
    if (testZatvoreno) return new Set(privremeno);
    try {
      var raw = JSON.parse(localStorage.getItem(KLJUC) || "[]");
      if (!Array.isArray(raw)) return new Set();
      return new Set(raw.filter(function (n) { return Number.isInteger(n); }));
    } catch (e) {
      return new Set();
    }
  }

  function sacuvaj(set) {
    if (testZatvoreno) {
      privremeno = new Set(set);
      return;
    }
    try {
      localStorage.setItem(KLJUC, JSON.stringify(Array.from(set)));
    } catch (e) {}
  }

  function nagib(dan) {
    var n = ((dan * 17) % 5) - 2;
    return (n * 0.45).toFixed(2) + "deg";
  }

  function toast(tekst) {
    var el = document.getElementById("poruka");
    el.hidden = false;
    el.textContent = tekst;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2800);
  }

  function dani() {
    return K.dani.slice().sort(function (a, b) { return a.dan - b.dan; });
  }

  function zaglavlje() {
    var el = document.getElementById("zaglavlje");
    el.replaceChildren();

    var vijenac = document.createElement("div");
    vijenac.className = "vijenac";
    vijenac.innerHTML =
      '<svg viewBox="0 0 360 78" aria-hidden="true">' +
      '<path d="M8 28 C 50 58, 90 18, 140 36 S 230 62, 352 24" fill="none" stroke="#2f6b4f" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M40 40 l-8 -12 M70 34 l6 -14 M110 30 l-4 -14 M168 42 l8 -12 M210 38 l-7 -13 M260 34 l6 -14 M310 30 l-5 -12" fill="none" stroke="#2f6b4f" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="54" cy="30" r="6" fill="#f4a4b8"/>' +
      '<circle cx="128" cy="26" r="5" fill="#fff" stroke="#e07a96"/>' +
      '<circle cx="196" cy="40" r="6" fill="#e8c98a"/>' +
      '<circle cx="286" cy="28" r="5" fill="#f4a4b8"/>' +
      '<path d="M160 22 C154 16 150 18 154 22 C150 18 154 14 160 18 C166 14 170 18 166 22 C170 18 166 16 160 22Z" fill="#fff" stroke="#e07a96" stroke-width="0.8"/>' +
      '<path d="M330 20 C325 15 322 17 325 20 C322 17 325 13 330 17 C335 13 338 17 335 20 C338 17 335 15 330 20Z" fill="#fff" stroke="#e07a96" stroke-width="0.8"/>' +
      '</svg>';

    var od = document.createElement("p");
    od.className = "od";
    od.textContent = "Od " + K.od + " za " + (K.zaKoga || "Valentinu");

    var ime = document.createElement("h1");
    ime.className = "ime";
    ime.textContent = K.za;

    var beba = document.createElement("p");
    beba.className = "beba";
    var milo = K.milo || "moja beba";
    if (milo.indexOf("🤍") === -1) milo += " 🤍";
    beba.textContent = milo;

    var uvod = document.createElement("p");
    uvod.className = "uvod";
    uvod.textContent = "Jedna kutija svaki dan, od " + datumTekst(datumVrata(1)) + " do Badnje večeri, " + datumTekst(datumVrata(35)) + ".";

    var stanje = document.createElement("p");
    stanje.className = "stanje";
    stanje.id = "stanje";

    el.append(vijenac, od, ime, beba, uvod, stanje);
    osvjeziStanje();
  }

  function srceSvg(w) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 32 30");
    s.setAttribute("class", "srce");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("width", String(w));
    s.setAttribute("height", String(Math.round(Number(w) * 0.9)));
    s.innerHTML = '<path d="M16 27 C6 18 2 12 6 7 C9 3 14 5 16 9 C18 5 23 3 26 7 C30 12 26 18 16 27Z" fill="#fff" stroke="#e07a96" stroke-width="1.3"/>';
    return s;
  }

  function najraniji() {
    var iso = datumVrata(1);
    dani().forEach(function (d) {
      var x = isoDana(d);
      if (x < iso) iso = x;
    });
    return iso;
  }

  function osvjeziStanje() {
    var el = document.getElementById("stanje");
    if (!el) return;
    var danas = danasIso();
    var prva = najraniji();
    var zadnja = datumVrata(35);
    var n = procitaj().size;
    el.replaceChildren();
    var recenica;
    if (testZatvoreno) recenica = "Test. Kutije su zatvorene, možeš da ih otvaraš.";
    else if (testOtvoreno) recenica = "Test. Sve kutije možeš otvoriti.";
    else if (otkljucano) recenica = "Sve kutije možeš otvoriti dok uređuješ.";
    else if (danas < prva) recenica = "Prva kutija se otvara " + datumTekst(prva) + ".";
    else if (danas === zadnja) recenica = "Danas je Badnje veče.";
    else if (danas > zadnja) recenica = "Sve kutije su tu.";
    else recenica = "Danas možeš otvoriti sve do " + datumTekst(danas) + ".";
    el.appendChild(document.createTextNode(recenica + " "));
    var broj = document.createElement("span");
    broj.className = "brojac";
    broj.textContent = "Otvoreno " + n + " od " + K.dani.length + ".";
    el.appendChild(broj);
  }

  var RASPORED = {
    13: [1, 1, 2, 1],
    28: [3, 1, 2, 1],
    4: [5, 1, 2, 1],
    1: [1, 2, 3, 2],
    7: [4, 2, 3, 2],
    19: [1, 4, 2, 1],
    31: [3, 4, 2, 1],
    8: [5, 4, 2, 1],
    2: [1, 5, 2, 2],
    11: [3, 5, 2, 1],
    6: [5, 5, 2, 1],
    20: [3, 6, 2, 1],
    15: [5, 6, 2, 1],
    23: [1, 7, 3, 1],
    16: [4, 7, 3, 1],
    5: [1, 8, 2, 2],
    12: [3, 8, 2, 1],
    27: [5, 8, 2, 1],
    33: [3, 9, 2, 1],
    10: [5, 9, 2, 1],
    21: [1, 10, 2, 1],
    3: [3, 10, 2, 1],
    29: [5, 10, 2, 1],
    18: [1, 11, 4, 1],
    32: [5, 11, 2, 1],
    9: [1, 12, 2, 2],
    22: [3, 12, 2, 1],
    14: [5, 12, 2, 1],
    30: [3, 13, 2, 1],
    24: [5, 13, 2, 1],
    17: [1, 14, 3, 1],
    26: [4, 14, 3, 1],
    34: [1, 15, 2, 1],
    25: [3, 15, 4, 1],
    35: [1, 16, 6, 2]
  };

  var BOJE = {
    1: "bijela", 2: "zlato", 3: "lila", 4: "bobicasta", 5: "roza",
    6: "mente", 7: "roza", 8: "bijela", 9: "zlato", 10: "bobicasta",
    11: "lila", 12: "krem", 13: "mente", 14: "zlato", 15: "bijela",
    16: "bobicasta", 17: "roza", 18: "lila", 19: "mente", 20: "krem",
    21: "zlato", 22: "bobicasta", 23: "roza", 24: "lila", 25: "krem",
    26: "roza", 27: "zlato", 28: "bijela", 29: "bobicasta", 30: "lila",
    31: "mente", 32: "krem", 33: "roza", 34: "zlato", 35: "bozic"
  };

  function znakZa(tip, bozic) {
    var z = document.createElement("span");
    z.className = "znak";
    if (bozic) {
      z.classList.add("zvijezda");
      return z;
    }
    if (tip === "slika") {
      z.classList.add("fotka");
      z.appendChild(document.createElement("span"));
      return z;
    }
    if (tip === "audio") {
      z.classList.add("ploca");
      return z;
    }
    if (tip === "video") {
      z.classList.add("filmsko");
      z.appendChild(document.createElement("span"));
      return z;
    }
    if (tip === "vauzer") {
      z.classList.add("vaucer-mini");
      var nat = document.createElement("span");
      nat.textContent = "VAUČER";
      var sr = document.createElement("span");
      sr.className = "sitno-srce";
      sr.textContent = "♥";
      z.append(nat, sr);
      return z;
    }
    if (tip === "lista") {
      z.classList.add("listic");
      return z;
    }
    z.classList.add("koverta");
    var pecat = document.createElement("span");
    pecat.className = "pecat-srca";
    pecat.textContent = "♥";
    z.appendChild(pecat);
    return z;
  }

  function napraviKutiju(dan) {
    var iso = isoDana(dan);
    var otvoreno = procitaj().has(dan.dan);
    var mjesto = RASPORED[dan.dan] || [1, dan.dan, 2, 1];
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kutija boja-" + (BOJE[dan.dan] || "roza");
    if (dan.dan === 1 || dan.dan === 7) btn.classList.add("par");
    if (dan.dan === 35) btn.classList.add("bozic");
    if (otvoreno) btn.classList.add("otvoreno");
    if (!otkljucano && iso === danasIso()) btn.classList.add("na-redu");
    if (!moze(iso)) btn.classList.add("zakljucano");
    btn.dataset.dan = String(dan.dan);
    btn.style.gridColumn = mjesto[0] + " / span " + mjesto[2];
    btn.style.gridRow = mjesto[1] + " / span " + mjesto[3];
    if (dan.dan !== 1 && dan.dan !== 7 && dan.dan !== 35) {
      btn.style.setProperty("--nagib", nagib(dan.dan));
    }
    btn.setAttribute("aria-label", aria(dan, iso, otvoreno));

    var poklon = document.createElement("span");
    poklon.className = "poklon";

    var unutra = document.createElement("span");
    unutra.className = "unutra";
    unutra.appendChild(znakZa(dan.tip, dan.dan === 35));
    var drugi = drugiBroj(dan.dan);
    if (drugi) unutra.appendChild(drugi);

    var poklopac = document.createElement("span");
    poklopac.className = "poklopac";
    poklopac.setAttribute("aria-hidden", "true");

    var v = document.createElement("span");
    v.className = "pantljika v";
    var h = document.createElement("span");
    h.className = "pantljika h";

    var masna = document.createElement("span");
    masna.className = "masna";
    ["petlja l", "petlja d", "rep l", "rep d", "cvor"].forEach(function (ime) {
      var dio = document.createElement("span");
      dio.className = ime;
      masna.appendChild(dio);
    });

    var etiketa = document.createElement("span");
    etiketa.className = "etiketa";
    var broj = document.createElement("span");
    broj.className = "broj";
    broj.textContent = String(dan.dan);
    etiketa.appendChild(broj);

    var natpis = document.createElement("span");
    natpis.className = "natpis";
    natpis.textContent = kratko(iso);

    if (drugi) {
      poklopac.append(v, h, masna, etiketa, natpis);
    } else {
      poklopac.append(v, h, masna, natpis);
      poklon.appendChild(etiketa);
    }
    if (dan.dan === 35) {
      var bozic = document.createElement("span");
      bozic.className = "bozic-natpis";
      bozic.textContent = "Badnje veče";
      poklopac.appendChild(bozic);
    }

    poklon.append(unutra, poklopac);
    btn.appendChild(poklon);
    btn.addEventListener("click", function () { klik(dan, btn); });
    return btn;
  }

  function drugiBroj(dan) {
    var strana = { 1: "desno", 7: "lijevo", 11: "gore-desno", 6: "gore-lijevo" };
    if (!strana[dan]) return null;
    var ploca = document.createElement("span");
    ploca.className = "broj-drugi " + strana[dan];
    var broj = document.createElement("span");
    broj.className = "broj";
    broj.textContent = dan + ".";
    ploca.appendChild(broj);
    return ploca;
  }

  function aria(dan, iso, otvoreno) {
    var stanje = !moze(iso) ? "zaključano" : (otvoreno ? "već otvoreno" : "može da se otvori");
    var ime = dan.dan === 35 ? "Kutija za Badnje veče" : ("Kutija " + dan.dan);
    return ime + ", " + lepoGodina(iso) + ", " + stanje;
  }

  function nacrtaj() {
    var mreza = document.getElementById("mreza");
    mreza.replaceChildren();
    dani().forEach(function (dan) { mreza.appendChild(napraviKutiju(dan)); });
    osvjeziStanje();
    var dno = document.getElementById("dno");
    dno.textContent = testZatvoreno
      ? "Osvježi stranicu i kutije su opet zatvorene."
      : "Otvorene kutije ostaju otvorene na ovom telefonu.";
  }

  var otvaranje = null;
  var neBjeziDo = 0;
  var zakljucan = false;
  var pokusaji = {};
  var TESKO = { 2: 2, 5: 3, 8: 4, 11: 2, 15: 5, 19: 3, 23: 6, 26: 3, 30: 4, 33: 2 };
  var SLOVA = "Obećavamdaćemozauvijekostatizajedno";
  var ZADACI = { 2: "nadimak", 13: "slatkis", 20: "slovo", 27: "ko", 32: "gdje", 34: "volis", 35: "recenica" };

  var CIRILICA = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "ђ": "dj", "е": "e",
    "ж": "z", "з": "z", "и": "i", "ј": "j", "к": "k", "л": "l", "љ": "lj",
    "м": "m", "н": "n", "њ": "nj", "о": "o", "п": "p", "р": "r", "с": "s",
    "т": "t", "ћ": "c", "у": "u", "ф": "f", "х": "h", "ц": "c", "ч": "c",
    "џ": "dz", "ш": "s"
  };

  function skini(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[а-яђјљњћџ]/g, function (slovo) { return CIRILICA[slovo] || slovo; })
      .replace(/đ/g, "dj")
      .replace(/[čć]/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .replace(/[.,!?…:;'"“”„]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stisni(s) {
    return skini(s).replace(/ /g, "");
  }

  function razmak(a, b) {
    if (a === b) return 0;
    var prev = [];
    var i;
    var j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i];
      for (j = 1; j <= b.length; j++) {
        var cijena = prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1);
        cur[j] = Math.min(cijena, prev[j] + 1, cur[j - 1] + 1);
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function nadimakOk(odg) {
    var z = stisni(odg);
    var mete = ["pace", "pache", "pacalinka", "pacalinko", "pacalinke", "tupan", "tupana", "tupane", "tupson", "tupsona", "tupsone", "tupsin", "beba", "bebo", "bebe", "bebica", "bebice", "bebicu", "bebicom"];
    var i;
    for (i = 0; i < mete.length; i++) {
      var m = mete[i];
      if (z === m) return true;
      if (m.length >= 5 && z.indexOf(m) !== -1) return true;
      if (m.length >= 6 && razmak(z, m) <= 1) return true;
    }
    return false;
  }

  function samoKurac(odg) {
    var z = stisni(odg);
    return z === "kurac" || z === "kurec";
  }

  function slatkisOk(odg) {
    var s = skini(odg);
    var z = stisni(odg);
    if (s === "ti" || s === "tebe" || s === "tebi") return true;
    if (z === "aleksandar" || z === "aleksandra" || z === "vrle" || z === "vrleta" || z === "vrletu") return true;
    if (z.indexOf("tvojkurac") !== -1 || z.indexOf("tvojkurec") !== -1) return true;
    if (samoKurac(odg)) return false;
    var mete = ["cimetrolnic", "biskof", "biscof", "biskoff", "biscoff", "plazma", "kinderjaje", "kinderjoy", "palacink"];
    var i;
    if (z.indexOf("cimet") !== -1 && z.indexOf("rolnic") !== -1) return true;
    if (z.indexOf("kinder") !== -1 && (z.indexOf("joy") !== -1 || z.indexOf("jaj") !== -1)) return true;
    for (i = 0; i < mete.length; i++) {
      if (z.indexOf(mete[i]) !== -1) return true;
      if (mete[i].length >= 6 && razmak(z, mete[i]) <= 1) return true;
    }
    return z === "kinder";
  }

  function slovoOk(dan, odg) {
    var treba = stisni(SLOVA.charAt(dan - 2));
    return !!treba && stisni(odg) === treba;
  }

  function koOk(odg) {
    var s = skini(odg);
    var z = stisni(odg);
    if (s === "ja" || s === "ja sam" || z === "jasam") return true;
    if (s === "sa mnom" || s === "s mnom" || z === "samnom" || z === "smnom") return true;
    if (s === "ti i ja" || s === "ja i ti" || z === "tija" || z === "tiija" || z === "jaiti") return true;
    if (z.indexOf("samnom") !== -1) return true;
    if (s.indexOf("ti i ja") !== -1 || s.indexOf("ja i ti") !== -1) return true;
    return false;
  }

  function gdjeOk(odg) {
    var z = stisni(odg);
    var mete = ["goodfood", "gudfud", "goodfud", "gudfood"];
    var i;
    for (i = 0; i < mete.length; i++) {
      if (z === mete[i] || razmak(z, mete[i]) <= 1) return true;
    }
    return false;
  }

  function recenicaOk(odg) {
    return stisni(odg) === "obecavamdacemozauvijekostatizajedno";
  }

  function odgovorTacan(dan, vrsta, odg) {
    if (vrsta === "nadimak") return nadimakOk(odg);
    if (vrsta === "slatkis") return slatkisOk(odg);
    if (vrsta === "slovo") return slovoOk(dan, odg);
    if (vrsta === "ko") return koOk(odg);
    if (vrsta === "gdje") return gdjeOk(odg);
    if (vrsta === "recenica") return recenicaOk(odg);
    if (vrsta === "volis") return odg === "da";
    return false;
  }

  function klik(dan, btn) {
    var iso = isoDana(dan);
    if (!moze(iso)) {
      btn.classList.remove("trese");
      void btn.offsetWidth;
      btn.classList.add("trese");
      toast("Još nije vrijeme. Ova kutija se otvara " + datumTekst(iso) + ".");
      return;
    }
    var treba = TESKO[dan.dan] || 1;
    if (!procitaj().has(dan.dan) && treba > 1) {
      pokusaji[dan.dan] = (pokusaji[dan.dan] || 0) + 1;
      if (pokusaji[dan.dan] < treba) {
        btn.classList.remove("trese");
        void btn.offsetWidth;
        btn.classList.add("trese");
        toast("Nastavi da klikas. Ovu je teško otvoriti.");
        return;
      }
    }
    if (otvaranje && otvaranje.btn === btn) return;
    if (!procitaj().has(dan.dan) && ZADACI[dan.dan]) {
      prikaziZadatak(dan, btn);
      return;
    }
    otvoriKutiju(dan, btn);
  }

  function otvoriKutiju(dan, btn) {
    var iso = isoDana(dan);
    if (otvaranje && otvaranje.btn === btn) return;
    if (otvaranje) {
      clearTimeout(otvaranje.timer);
      otvaranje.btn.classList.remove("otvara");
    }
    var set = procitaj();
    set.add(dan.dan);
    sacuvaj(set);
    btn.classList.remove("otvoreno");
    void btn.offsetWidth;
    btn.classList.add("otvara", "otvoreno");
    btn.classList.remove("zakljucano");
    btn.setAttribute("aria-label", aria(dan, iso, true));
    var oznaka = btn.querySelector(".danas-oznaka");
    if (oznaka) oznaka.remove();
    osvjeziStanje();
    var sporije = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = setTimeout(function () {
      otvaranje = null;
      btn.classList.remove("otvara");
      prikazi(dan, btn);
    }, sporije ? 0 : 1200);
    otvaranje = { btn: btn, timer: timer };
  }

  function prikaziZadatak(dan, btn) {
    var vrsta = ZADACI[dan.dan];
    var zavjesa = document.getElementById("zavjesa");
    var pitanja = {
      nadimak: "Napiši jedan svoj nadimak.",
      slatkis: "Napiši jedan slatkiš koji voliš.",
      slovo: "Napiši tajno slovo iz prošle kutije.",
      ko: "Napiši s kim je bio moj prvi instant.",
      gdje: "Gdje sam uslikao svoj prvi instant?",
      volis: "Da li ti mene voliš?",
      recenica: "Napiši čitavu tajnu rečenicu."
    };
    zavjesa.replaceChildren();
    zavjesa.classList.add("za-zadatak");

    var kartica = document.createElement("form");
    kartica.className = "zadatak";
    kartica.setAttribute("role", "dialog");
    kartica.setAttribute("aria-modal", "true");
    kartica.noValidate = true;

    var pitanje = document.createElement("p");
    pitanje.className = "zadatak-pitanje";
    pitanje.textContent = pitanja[vrsta];
    if (vrsta === "volis") pitanje.classList.add("zadatak-pitanje-visoko");
    kartica.appendChild(pitanje);

    var greska = document.createElement("p");
    greska.className = "zadatak-greska";
    greska.hidden = true;

    if (vrsta === "volis") zakljucan = true;

    function pokusaj(odg) {
      if (odgovorTacan(dan.dan, vrsta, odg)) {
        zakljucan = false;
        zavjesa.classList.remove("za-zadatak");
        zavjesa.hidden = true;
        zavjesa.replaceChildren();
        document.body.classList.remove("list-otvoren");
        otvoriKutiju(dan, btn);
        return;
      }
      greska.hidden = false;
      greska.textContent = (vrsta === "slatkis" && samoKurac(odg))
        ? "Dodaj tvoj ispred i pokušaj ponovo."
        : "Pokušaj ponovo.";
    }

    if (vrsta === "gdje") {
      var izbori = document.createElement("div");
      izbori.className = "zadatak-red";
      ["Good Food", "Woodstock", "Tamaris"].forEach(function (ime) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "zadatak-izbor";
        b.textContent = ime;
        b.addEventListener("click", function () { pokusaj(ime); });
        izbori.appendChild(b);
      });
      kartica.append(izbori, greska);
      zavjesa.appendChild(kartica);
    } else if (vrsta !== "volis") {
      var unos = document.createElement("input");
      unos.className = "zadatak-unos";
      unos.type = "text";
      unos.autocomplete = "off";
      unos.autocapitalize = "off";
      unos.spellcheck = false;
      unos.setAttribute("enterkeyhint", "done");
      unos.setAttribute("aria-label", pitanja[vrsta]);
      kartica.appendChild(unos);

      if (vrsta === "recenica") {
        var hint = document.createElement("p");
        hint.className = "zadatak-hint";
        hint.textContent = "Zadnje slovo je slovo ove kutije i ono je o.";
        kartica.appendChild(hint);
      }

      var dalje = document.createElement("button");
      dalje.type = "submit";
      dalje.className = "zadatak-dalje";
      dalje.textContent = "Otvori";
      kartica.appendChild(dalje);
      kartica.appendChild(greska);
      kartica.addEventListener("submit", function (e) {
        e.preventDefault();
        pokusaj(unos.value);
      });
      zavjesa.appendChild(kartica);
      unos.focus();
    } else {
      var red = document.createElement("div");
      red.className = "zadatak-red";
      var da = document.createElement("button");
      da.type = "button";
      da.className = "zadatak-da";
      da.textContent = "Da";
      var ne = document.createElement("button");
      ne.type = "button";
      ne.className = "zadatak-ne";
      ne.textContent = "Ne";
      var neKlik = 0;
      da.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        pokusaj("da");
      });
      ne.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        neKlik += 1;
        if (neKlik === 1) ne.textContent = "dobar pokusaj sad klikni gore";
        else if (neKlik === 2) ne.textContent = "ALO klikni gore";
        else if (neKlik === 3) pitanje.textContent = "Klikni ovjde \"Da\" znam da me volis";
      });
      red.append(da, ne);
      kartica.append(red, greska);
      zavjesa.appendChild(kartica);
      da.focus();
    }

    zavjesa.hidden = false;
    document.body.classList.add("list-otvoren");
  }

  function prikazi(dan, btn) {
    zadnjeFokus = btn;
    var iso = isoDana(dan);
    var zavjesa = document.getElementById("zavjesa");
    zavjesa.classList.remove("za-zadatak");
    zavjesa.replaceChildren();

    var list = document.createElement("div");
    list.className = "list";
    list.setAttribute("role", "dialog");
    list.setAttribute("aria-modal", "true");
    list.setAttribute("aria-label", dan.naslov || ("Kutija " + dan.dan));

    var sadrzaj = document.createElement("div");
    sadrzaj.className = "list-sadrzaj";

    var hv = document.createElement("div");
    hv.className = "hvataljka";

    var datum = document.createElement("p");
    datum.className = "list-datum";
    datum.textContent = (dan.dan === 35 ? "Kutija za Badnje veče" : ("Kutija " + dan.dan)) + " · " + lepoGodina(iso);

    sadrzaj.append(hv, datum);

    if (dan.primjer) {
      var pr = document.createElement("p");
      pr.className = "primjer-oznaka";
      pr.textContent = "Primjer";
      sadrzaj.appendChild(pr);
    }

    var naslov = document.createElement("h2");
    naslov.className = "list-naslov";
    naslov.textContent = dan.naslov || "";
    sadrzaj.appendChild(naslov);

    var tijelo = document.createElement("div");
    napuni(dan, tijelo);
    sadrzaj.appendChild(tijelo);

    var zatvori = document.createElement("button");
    zatvori.type = "button";
    zatvori.className = "zatvori";
    zatvori.textContent = "Zatvori";
    zatvori.addEventListener("click", zatvoriList);
    sadrzaj.appendChild(zatvori);

    var slovo = document.createElement("p");
    slovo.className = "skriveno-slovo";
    slovo.setAttribute("aria-hidden", "true");
    slovo.textContent = SLOVA.charAt(dan.dan - 1) || "";
    if (dan.dan === 19) {
      slovo.classList.add("skriveno-slovo-hint");
      var hint = document.createElement("span");
      hint.className = "skriveno-hint";
      hint.textContent = "Trebala bi možda sve prethodne kartice provjeriti da vidiš koja su slova i da li je redoslijed bitan.";
      slovo.appendChild(hint);
    }

    list.append(sadrzaj, slovo);
    zavjesa.appendChild(list);
    zavjesa.hidden = false;
    document.body.classList.add("list-otvoren");
    veziPovlacenje(list);
    zatvori.focus({ preventScroll: true });
  }

  function veziPovlacenje(list) {
    var slovo = list.querySelector(".skriveno-slovo");
    var ekran = window.innerHeight;
    var vidljivo = Math.round(ekran * 0.76);
    var krajPoz = slovo ? slovo.offsetHeight : 118;
    var otvoren = krajPoz;
    var pomak = otvoren;

    function ciljOtvoren() {
      krajPoz = slovo ? slovo.offsetHeight : 118;
      return Math.max(krajPoz, list.offsetHeight - vidljivo);
    }
    var aktivno = false;
    var startY = 0;
    var zadnjiY = 0;
    var vuce = false;
    var dirano = false;
    var naMediju = false;
    var trag = [];

    function stavi(y, prijelaz) {
      pomak = y;
      list.style.transition = prijelaz || "none";
      list.style.transform = "translateY(" + y + "px)";
    }

    function izmjeri() {
      var novo = ciljOtvoren();
      if (Math.abs(novo - otvoren) < 2) return;
      otvoren = novo;
      if (dirano) return;
      stavi(otvoren, "transform 0.25s ease");
    }

    otvoren = ciljOtvoren();
    stavi(otvoren + Math.round(ekran * 0.42));
    requestAnimationFrame(function () {
      if (dirano) return;
      otvoren = ciljOtvoren();
      stavi(otvoren, "transform 0.42s cubic-bezier(0.22, 0.8, 0.2, 1)");
    });

    if (window.ResizeObserver) {
      var pratilac = new ResizeObserver(izmjeri);
      pratilac.observe(list);
    }
    list.querySelectorAll("img").forEach(function (img) {
      if (!img.complete) img.addEventListener("load", izmjeri, { once: true });
    });

    list.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      aktivno = true;
      startY = zadnjiY = e.touches[0].clientY;
      vuce = false;
      trag = [{ t: performance.now(), y: startY }];
      naMediju = !!(e.target.closest && e.target.closest("video, audio, a, input, textarea"));
      list.dataset.krenuo = String(pomak);
      list.style.transition = "none";
    }, { passive: true });

    list.addEventListener("touchmove", function (e) {
      if (!aktivno || naMediju) return;
      var y = e.touches[0].clientY;
      if (!vuce && Math.abs(y - startY) < 8) return;
      vuce = true;
      dirano = true;
      var delta = y - zadnjiY;
      zadnjiY = y;
      trag.push({ t: performance.now(), y: y });
      if (trag.length > 6) trag.shift();
      var sljedeci = pomak + delta;
      if (sljedeci < 0) sljedeci = -Math.min(-sljedeci * 0.3, 36);
      stavi(sljedeci);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });

    function pusti() {
      if (!aktivno) return;
      aktivno = false;
      if (!vuce) return;
      var brzina = 0;
      if (trag.length >= 2) {
        var a = trag[0];
        var b = trag[trag.length - 1];
        var dt = b.t - a.t;
        if (dt > 16) brzina = (b.y - a.y) / dt;
      }
      if (pomak > otvoren + 72 || (brzina > 0.55 && pomak > otvoren)) {
        stavi(Math.round(ekran * 1.15), "transform 0.42s ease");
        setTimeout(zatvoriList, 400);
        return;
      }
      var krenuo = Number(list.dataset.krenuo);
      var odKraja = krenuo <= krajPoz + 28;
      var cilj = pomak;
      if (pomak < krajPoz && (pomak < krajPoz * 0.5 || (odKraja && brzina < -0.3))) cilj = 0;
      else if (pomak < krajPoz) cilj = krajPoz;
      else if (brzina < -0.4 && pomak < otvoren) cilj = krajPoz;
      else if (pomak > otvoren) cilj = otvoren;
      else if (brzina > 0.7) cilj = otvoren;
      stavi(cilj, "transform 0.42s ease");
    }

    list.addEventListener("touchend", pusti);
    list.addEventListener("touchcancel", pusti);
  }

  function napuni(dan, tijelo) {
    if (dan.tip === "pismo") return pismo(dan, tijelo);
    if (dan.tip === "lista") return lista(dan, tijelo);
    if (dan.tip === "slika") return slika(dan, tijelo);
    if (dan.tip === "audio") return audio(dan, tijelo);
    if (dan.tip === "video") return video(dan, tijelo);
    if (dan.tip === "vauzer") return vauzer(dan, tijelo);
    var p = document.createElement("p");
    p.textContent = "Ovaj dan nema tip. U konfiguraciji stavi pismo, lista, slika, audio, video ili vauzer.";
    tijelo.appendChild(p);
  }

  function tekst(el, s) {
    String(s || "").split("\n").forEach(function (linija, i) {
      if (i) el.appendChild(document.createElement("br"));
      el.appendChild(document.createTextNode(linija));
    });
  }

  function pismo(dan, tijelo) {
    var p = document.createElement("p");
    p.className = "pismo";
    tekst(p, dan.tekst);
    tijelo.appendChild(p);
    if (dan.fusnota) fusnota(dan, tijelo);
    if (dan.kartica) kartica(dan, tijelo);
  }

  function fusnota(dan, tijelo) {
    var f = document.createElement("p");
    f.className = "fusnota";
    f.textContent = dan.fusnota;
    tijelo.appendChild(f);
  }

  function kartica(dan, tijelo) {
    var img = document.createElement("img");
    img.className = "vauzer-slika";
    img.alt = "Obećanje. Zauvijek zajedno. Potpis: Vrle";
    var hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Drži sliku prstom da je sačuvaš u Fotografije.";
    tijelo.append(img, hint);
    var spremno = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    spremno.catch(function () {}).then(function () { return ucitajCirilicu(); }).then(function () {
      img.src = crtajZajedno(dan.kartica);
    });
  }

  function lista(dan, tijelo) {
    var ul = document.createElement("ul");
    ul.className = "lista";
    (dan.stavke || []).forEach(function (stavka) {
      var li = document.createElement("li");
      li.textContent = stavka;
      ul.appendChild(li);
    });
    tijelo.appendChild(ul);
  }

  function slika(dan, tijelo) {
    var okvir = document.createElement("figure");
    okvir.className = "polaroid";
    var img = document.createElement("img");
    img.alt = dan.naslov || "Slika";
    img.src = dan.src || "";
    var prazno = document.createElement("div");
    prazno.className = "prazan-okvir";
    prazno.hidden = true;
    var praznoTekst = document.createElement("p");
    praznoTekst.className = "prazno-tekst";
    praznoTekst.textContent = "Slika još nije tu.";
    prazno.appendChild(praznoTekst);
    img.addEventListener("load", function () {
      fajl.hidden = true;
    });
    img.addEventListener("error", function () {
      img.remove();
      prazno.hidden = false;
      fajl.hidden = false;
    });
    var potpis = document.createElement("figcaption");
    potpis.className = "potpis";
    potpis.textContent = dan.tekst || "";
    var fajl = document.createElement("p");
    fajl.className = "fajl";
    fajl.textContent = dan.src || "";
    okvir.append(img, prazno, potpis, fajl);
    tijelo.appendChild(okvir);
    if (!dan.src) img.dispatchEvent(new Event("error"));
  }

  function audio(dan, tijelo) {
    if (dan.yt && /^[A-Za-z0-9_-]{6,}$/.test(dan.yt)) {
      var film = document.createElement("div");
      film.className = "yt";
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + dan.yt + "?rel=0&playsinline=1";
      frame.title = dan.naslov || "Pjesma";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true;
      frame.setAttribute("allowfullscreen", "");
      film.appendChild(frame);
      var o = document.createElement("p");
      o.className = "potpis";
      tekst(o, dan.tekst);
      tijelo.append(film, o);
      return;
    }
    var kutija = document.createElement("div");
    var prazno = document.createElement("div");
    prazno.className = "glas-prazno";
    var krug = document.createElement("span");
    krug.className = "krug";
    krug.textContent = "♪";
    var kolona = document.createElement("div");
    var t = document.createElement("p");
    t.className = "potpis";
    t.textContent = "Snimak još nije tu.";
    var f = document.createElement("p");
    f.className = "fajl";
    f.textContent = dan.src || "";
    kolona.append(t, f);
    prazno.append(krug, kolona);

    var zvuk = document.createElement("div");
    zvuk.className = "zvuk";
    zvuk.hidden = true;

    var dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "sviraj";
    dugme.textContent = "Pusti";

    var traka = document.createElement("div");
    traka.className = "traka";
    var napred = document.createElement("div");
    napred.className = "napred";
    traka.appendChild(napred);

    var vrijeme = document.createElement("span");
    vrijeme.className = "vrijeme";
    vrijeme.textContent = "0:00";

    var player = document.createElement("audio");
    player.preload = "metadata";
    player.src = dan.src || "";

    zvuk.append(dugme, traka, vrijeme, player);

    var opis = document.createElement("p");
    opis.className = "potpis";
    opis.textContent = dan.tekst || "";

    function minuti(s) {
      if (!isFinite(s)) return "0:00";
      var m = Math.floor(s / 60);
      var sec = Math.floor(s % 60);
      return m + ":" + (sec < 10 ? "0" : "") + sec;
    }

    player.addEventListener("loadedmetadata", function () {
      prazno.hidden = true;
      zvuk.hidden = false;
      vrijeme.textContent = minuti(player.duration);
    });
    player.addEventListener("error", function () {
      zvuk.hidden = true;
      prazno.hidden = false;
    });
    player.addEventListener("timeupdate", function () {
      var d = player.duration || 0;
      napred.style.width = (d ? (player.currentTime / d) * 100 : 0) + "%";
      vrijeme.textContent = minuti(player.currentTime);
    });
    player.addEventListener("ended", function () {
      dugme.textContent = "Pusti";
    });
    dugme.addEventListener("click", function () {
      if (player.paused) {
        player.play().then(function () { dugme.textContent = "Pauza"; }).catch(function () {});
      } else {
        player.pause();
        dugme.textContent = "Pusti";
      }
    });
    traka.addEventListener("click", function (e) {
      var rect = traka.getBoundingClientRect();
      var d = player.duration;
      if (!d) return;
      player.currentTime = ((e.clientX - rect.left) / rect.width) * d;
    });

    kutija.append(prazno, zvuk, opis);
    tijelo.appendChild(kutija);
    if (dan.fusnota) fusnota(dan, tijelo);
    if (!dan.src) player.dispatchEvent(new Event("error"));
  }

  function video(dan, tijelo) {
    var okvir = document.createElement("div");
    okvir.className = "video-okvir";
    var prazno = document.createElement("div");
    prazno.className = "video-prazno";
    var t = document.createElement("p");
    t.className = "potpis";
    t.style.color = "#f7f3ea";
    t.textContent = "Video još nije tu.";
    var f = document.createElement("p");
    f.className = "fajl";
    f.style.color = "rgba(247,243,234,.8)";
    f.textContent = dan.src || "";
    prazno.append(t, f);

    var v = document.createElement("video");
    v.controls = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.preload = "metadata";
    v.src = dan.src || "";
    if (dan.src) okvir.classList.add("ima-video");
    v.addEventListener("error", function () {
      okvir.classList.remove("ima-video");
    });

    var opis = document.createElement("p");
    opis.className = "potpis";
    opis.textContent = dan.tekst || "";
    okvir.append(prazno, v);
    tijelo.append(okvir, opis);
  }

  function vauzer(dan, tijelo) {
    var img = document.createElement("img");
    img.className = "vauzer-slika";
    img.alt = (dan.naslov || "Vaučer") + ". Važi do " + (K.vaziDo || "") + " Potpis: Vrle";
    var hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Drži sliku prstom da je sačuvaš u Fotografije.";
    tijelo.append(img, hint);
    slikaVauzera(dan).then(function (url) { img.src = url; });
  }

  function slikaVauzera(dan) {
    var spremno = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return spremno.catch(function () {}).then(function () { return crtajVauzer(dan); });
  }

  function crtajVauzer(dan) {
    var w = 800;
    var h = 1100;
    var c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    var g = c.getContext("2d");
    g.scale(2, 2);

    g.fillStyle = "#fff6f8";
    g.fillRect(0, 0, w, h);

    g.strokeStyle = "#c45b78";
    g.lineWidth = 3;
    okvir(g, 36, 36, w - 72, h - 72, 22);
    g.stroke();
    g.lineWidth = 1;
    okvir(g, 50, 50, w - 100, h - 100, 14);
    g.stroke();

    zaglavljeObecanja(g, w);

    g.fillStyle = "#4a2030";
    g.font = "640 56px Fraunces, Georgia, serif";
    g.textAlign = "center";
    var naslovLinije = prelomi(g, dan.naslov || "", 620);
    var y = 400;
    naslovLinije.forEach(function (linija) {
      g.fillText(linija, w / 2, y);
      y += 68;
    });

    g.font = "italic 520 32px Fraunces, Georgia, serif";
    g.fillStyle = "#4a2030";
    var tijeloY = y + 36;
    String(dan.tekst || "").split("\n").forEach(function (pasus) {
      prelomi(g, pasus, 600).forEach(function (linija) {
        g.fillText(linija, w / 2, tijeloY);
        tijeloY += 46;
      });
      tijeloY += 8;
    });

    g.strokeStyle = "#e7b4c4";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(160, 820);
    g.lineTo(w - 160, 820);
    g.stroke();

    g.fillStyle = "#8e3a52";
    g.font = "500 26px Outfit, sans-serif";
    g.fillText("Važi do " + (K.vaziDo || ""), w / 2, 890);

    potpisVrle(g, w / 2, 980);

    return c.toDataURL("image/png");
  }

  function zaglavljeObecanja(g, w) {
    bijeloSrce(g, w / 2, 108, 1);
    g.fillStyle = "#8e3a52";
    g.textAlign = "left";
    g.font = "54px 'Great Vibes', cursive";
    var obecanje = "Obećanje";
    var sirinaObecanja = g.measureText(obecanje).width;
    g.font = "500 22px Outfit, sans-serif";
    var od = "od Vrleta";
    var sirinaOd = g.measureText(od).width;
    var razmak = 12;
    var pocetak = (w - sirinaObecanja - razmak - sirinaOd) / 2;
    g.font = "54px 'Great Vibes', cursive";
    g.fillText(obecanje, pocetak, 184);
    g.font = "500 22px Outfit, sans-serif";
    g.fillText(od, pocetak + sirinaObecanja + razmak, 176);
    g.textAlign = "center";
    g.font = "640 30px Fraunces, Georgia, serif";
    g.fillText("za Valentinu", w / 2, 228);
    g.fillStyle = "#c45b78";
    g.textAlign = "left";
    g.font = "42px 'Great Vibes', cursive";
    var bebica = "moju bebicu";
    var sirinaBebice = g.measureText(bebica).width;
    var srce = 26;
    var lijevo = (w - sirinaBebice - 12 - srce) / 2;
    g.fillText(bebica, lijevo, 274);
    bijeloSrce(g, lijevo + sirinaBebice + 12 + srce / 2, 264, 0.58);
    g.textAlign = "center";
  }

  function potpisVrle(g, x, y) {
    g.fillStyle = "#4a2030";
    g.font = "54px 'Great Vibes', cursive";
    g.textAlign = "center";
    var ime = "Vrle";
    g.fillText(ime, x, y);
    var sirina = g.measureText(ime).width;
    g.strokeStyle = "#4a2030";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - sirina / 2, y + 10);
    g.lineTo(x + sirina / 2, y + 10);
    g.stroke();
  }

  function crtajZajedno(kartica) {
    var w = 800;
    var h = 1200;
    var c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    var g = c.getContext("2d");
    g.scale(2, 2);

    var pozadina = g.createLinearGradient(0, 0, 0, h);
    pozadina.addColorStop(0, "#fff7f4");
    pozadina.addColorStop(0.45, "#ffe4ec");
    pozadina.addColorStop(1, "#f8d7a8");
    g.fillStyle = pozadina;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = "#c45b78";
    g.lineWidth = 4;
    okvir(g, 28, 28, w - 56, h - 56, 28);
    g.stroke();
    g.strokeStyle = "#e2c27a";
    g.lineWidth = 2;
    okvir(g, 44, 44, w - 88, h - 88, 20);
    g.stroke();
    g.strokeStyle = "#e7b4c4";
    g.lineWidth = 1;
    okvir(g, 56, 56, w - 112, h - 112, 14);
    g.stroke();

    [90, w - 90].forEach(function (x) {
      [90, h - 90].forEach(function (y) {
        bijeloSrce(g, x, y, 0.55);
      });
    });

    zaglavljeObecanja(g, w);

    g.textAlign = "center";
    g.fillStyle = "#4a2030";
    g.font = "74px 'Great Vibes', cursive";
    g.fillText(kartica.naslov || "", w / 2, 408);

    g.font = "italic 520 26px Fraunces, Georgia, serif";
    var y = 468;
    String(kartica.recenica || "").split("\n").forEach(function (pasus) {
      prelomi(g, pasus, 720).forEach(function (linija) {
        g.fillText(linija, w / 2, y);
        y += 38;
      });
    });

    g.strokeStyle = "#e2c27a";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(220, y + 16);
    g.lineTo(w - 220, y + 16);
    g.stroke();
    bijeloSrce(g, w / 2, y + 16, 0.42);

    y += 36;
    (kartica.chat || []).forEach(function (osoba) {
      y = chatOsoba(g, w, y, osoba);
      y += 18;
    });

    var dno = Math.max(y + 36, h - 170);
    g.textAlign = "center";
    g.fillStyle = "#8e3a52";
    g.font = "500 24px Outfit, sans-serif";
    g.fillText("Važi uvijek.", w / 2, dno);
    potpisVrle(g, w / 2, dno + 70);

    return c.toDataURL("image/png");
  }

  function ucitajCirilicu() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var slova = "александар беба Управу сииии 🫠";
    var probe = document.createElement("span");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;left:-9999px;font:600 18px Outfit,sans-serif";
    probe.textContent = slova;
    document.body.appendChild(probe);
    return Promise.all([
      document.fonts.load("600 18px Outfit", slova),
      document.fonts.load("500 22px Fraunces", slova)
    ]).catch(function () {});
  }

  function chatOsoba(g, w, y, osoba) {
    var desno = osoba.strana !== "lijevo";
    var rub = 78;
    var maxW = 430;
    g.font = "600 16px Outfit, sans-serif";
    g.fillStyle = "#8e3a52";
    g.textAlign = desno ? "right" : "left";
    g.fillText((osoba.ko || "") + "  ·  Pinned", desno ? w - rub : rub, y);
    y += 14;
    (osoba.reci || []).forEach(function (rec) {
      y += mjehur(g, rec, desno ? w - rub - maxW : rub, y, maxW, desno) + 8;
    });
    g.textAlign = "center";
    return y;
  }

  function mjehur(g, tekst, x, y, maxW, desno) {
    g.font = "500 22px Fraunces, Georgia, serif";
    g.textAlign = "left";
    var linije = prelomi(g, tekst, maxW - 32);
    var sirina = 0;
    linije.forEach(function (l) {
      sirina = Math.max(sirina, g.measureText(l).width);
    });
    sirina = Math.min(maxW, Math.max(sirina + 32, 72));
    var visina = linije.length * 28 + 20;
    var bx = desno ? x + maxW - sirina : x;
    g.fillStyle = desno ? "#fffdfb" : "#fff0f4";
    okvir(g, bx, y, sirina, visina, 16);
    g.fill();
    g.strokeStyle = desno ? "#e7b4c4" : "#e2c27a";
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = "#4a2030";
    linije.forEach(function (l, i) {
      g.fillText(l, bx + 16, y + 26 + i * 28);
    });
    return visina;
  }

  function prelomi(g, tekst, max) {
    var rijeci = String(tekst || "").split(/\s+/).filter(Boolean);
    var linije = [];
    var trenutna = "";
    rijeci.forEach(function (r) {
      var probaj = trenutna ? trenutna + " " + r : r;
      if (g.measureText(probaj).width > max && trenutna) {
        linije.push(trenutna);
        trenutna = r;
      } else {
        trenutna = probaj;
      }
    });
    if (trenutna) linije.push(trenutna);
    if (!linije.length) linije.push("");
    return linije;
  }

  function okvir(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function bijeloSrce(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.beginPath();
    g.moveTo(0, 18);
    g.bezierCurveTo(-22, 4, -18, -16, 0, -6);
    g.bezierCurveTo(18, -16, 22, 4, 0, 18);
    g.closePath();
    g.fillStyle = "#fff";
    g.strokeStyle = "#e07a96";
    g.lineWidth = 1.4;
    g.fill();
    g.stroke();
    g.restore();
  }

  function zatvoriList() {
    if (zakljucan) return;
    var zavjesa = document.getElementById("zavjesa");
    var zvuk = zavjesa.querySelector("audio");
    var film = zavjesa.querySelector("video");
    if (zvuk) zvuk.pause();
    if (film) film.pause();
    zavjesa.hidden = true;
    zavjesa.classList.remove("za-zadatak");
    zavjesa.replaceChildren();
    document.body.classList.remove("list-otvoren");
    if (zadnjeFokus) zadnjeFokus.focus();
  }

  document.getElementById("zavjesa").addEventListener("click", function (e) {
    if (zakljucan || Date.now() < neBjeziDo) return;
    if (e.target.id === "zavjesa") zatvoriList();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || zakljucan) return;
    var up = document.querySelector(".upozorenje");
    if (up) { up.remove(); return; }
    zatvoriList();
  });

  var trakaPregled = document.getElementById("pregled");
  if (testZatvoreno) {
    trakaPregled.hidden = false;
    trakaPregled.textContent = "Test zatvorenih kutija. Teške traže više klikova.";
  } else if (testOtvoreno) {
    trakaPregled.hidden = false;
    trakaPregled.textContent = "Test. Bez ?t=1 kutije idu po danu.";
  } else if (otkljucano) {
    trakaPregled.hidden = false;
    trakaPregled.textContent = "Sve kutije su otključane dok uređuješ. Kad završiš, stavi otkljucano: false.";
  }

  function juceIso() {
    var p = dijelovi(danasIso());
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1));
    return dt.toISOString().slice(0, 10);
  }

  function kutijaNaDatum(iso) {
    var lista = dani();
    for (var i = 0; i < lista.length; i++) {
      if (datumVrata(lista[i].dan) === iso) return lista[i];
    }
    return null;
  }

  function preskocilaJuce() {
    var juce = kutijaNaDatum(juceIso());
    if (!juce) return false;
    return !procitaj().has(juce.dan);
  }

  function prikaziUpozorenje() {
    if (test || !preskocilaJuce()) return;
    var sloj = document.createElement("div");
    sloj.className = "upozorenje";
    sloj.setAttribute("role", "dialog");
    sloj.setAttribute("aria-modal", "true");
    sloj.setAttribute("aria-label", "Znam da si preskočila jučerašnji dan.");

    var kartica = document.createElement("div");
    kartica.className = "upozorenje-kartica";

    var lice = document.createElement("p");
    lice.className = "upozorenje-lice";
    lice.setAttribute("aria-hidden", "true");
    lice.textContent = "😠";

    var recenica = document.createElement("p");
    recenica.textContent = "Znam da si preskočila jučerašnji dan.";

    var dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "zatvori";
    dugme.textContent = "Dobro";
    dugme.addEventListener("click", function () { sloj.remove(); });

    sloj.addEventListener("click", function (e) {
      if (e.target === sloj) sloj.remove();
    });

    kartica.append(lice, recenica, dugme);
    sloj.appendChild(kartica);
    document.body.appendChild(sloj);
    dugme.focus();
  }

  function samostalno() {
    return window.navigator.standalone === true ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  }

  function ponudiEkran() {
    if (samostalno()) return;
    if (!/iPhone|iPad|iPod/i.test(navigator.userAgent || "")) return;
    if (document.querySelector(".upozorenje")) return;
    var kljuc = "advent-valentina-ekran";
    try {
      if (localStorage.getItem(kljuc)) return;
    } catch (e) {
      return;
    }

    var sloj = document.createElement("div");
    sloj.className = "ekran";
    sloj.setAttribute("role", "dialog");
    sloj.setAttribute("aria-label", "Dodaj na početni ekran");

    var kartica = document.createElement("div");
    kartica.className = "ekran-kartica";

    var naslov = document.createElement("p");
    naslov.className = "ekran-naslov";
    naslov.textContent = "Stavi je na ekran";

    var tekst = document.createElement("p");
    tekst.textContent = "U Safariju: Dijeli, pa Dodaj na početni ekran. Onda je ikonica tu.";

    var dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "zatvori";
    dugme.textContent = "U redu";
    dugme.addEventListener("click", function () {
      try { localStorage.setItem(kljuc, "1"); } catch (e) {}
      sloj.remove();
    });

    kartica.append(naslov, tekst, dugme);
    sloj.appendChild(kartica);
    document.body.appendChild(sloj);
  }

  zaglavlje();
  nacrtaj();
  prikaziUpozorenje();
  ponudiEkran();
})();
