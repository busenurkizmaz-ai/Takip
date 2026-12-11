let kayitlar = JSON.parse(localStorage.getItem("kiloVerileri")) || [];
let hedefKilo = parseFloat(localStorage.getItem("hedefKilo")) || null;
let sifirlananAcikToplami = parseFloat(localStorage.getItem("sifirlananAcikToplami")) || 0;

const KALORI_HEDEF = 1500;
const SU_HEDEF = 2;
const ADIM_HEDEF = 10000;
const DONUM_ACIK_ESIGI = 7700;

// Hedef elemanlari
const hedefAyarKutusu = document.getElementById("hedefAyarKutusu");
const hedefOzetKutusu = document.getElementById("hedefOzetKutusu");
const hedefKiloInput = document.getElementById("hedefKiloInput");
const hedefKaydetBtn = document.getElementById("hedefKaydetBtn");
const hedefDegistirBtn = document.getElementById("hedefDegistirBtn");
const hedefBaslik = document.getElementById("hedefBaslik");
const hedefDurumu = document.getElementById("hedefDurumu");

// Gunluk giris elemanlari
const kayitTavsanBanner = document.getElementById("kayitTavsanBanner");
const kiloInput = document.getElementById("kiloInput");
const kaloriInput = document.getElementById("kaloriInput");
const proteinInput = document.getElementById("proteinInput");
const suInput = document.getElementById("suInput");
const adimInput = document.getElementById("adimInput");
const sporSecim = document.getElementById("sporSecim");
const kaydetButton = document.getElementById("kaydetButton");
const kayitMesaji = document.getElementById("kayitMesaji");

// Giris yani tavsan rozetleri
const kaloriTavsanRozet = document.getElementById("kaloriTavsanRozet");
const suTavsanRozet = document.getElementById("suTavsanRozet");
const adimTavsanRozet = document.getElementById("adimTavsanRozet");

// Grafik yani tavsan rozetleri
const grafikKaloriTavsan = document.getElementById("grafikKaloriTavsan");
const grafikSuTavsan = document.getElementById("grafikSuTavsan");
const grafikAdimTavsan = document.getElementById("grafikAdimTavsan");

// Tavsan kutusu, ilerleme cubugu ve ozet metni
const donumAnimasyonKutusu = document.getElementById("donumAnimasyonKutusu");
const donumAnimasyonMetni = document.getElementById("donumAnimasyonMetni");
const donumKapatBtn = document.getElementById("donumKapatBtn");
const acikOzetMetni = document.getElementById("acikOzetMetni");
const acikIlerlemeBar = document.getElementById("acikIlerlemeBar");
const acikYuzdeMetni = document.getElementById("acikYuzdeMetni");

// Liste ve grafik elemanlari
const kayitListesi = document.getElementById("kayitListesi");
const kiloCanvas = document.getElementById("kiloGrafik");
const kiloGrafikNotu = document.getElementById("kiloGrafikNotu");
const kaloriCanvas = document.getElementById("kaloriGrafik");
const kaloriGrafikNotu = document.getElementById("kaloriGrafikNotu");
const acikCanvas = document.getElementById("acikGrafik");
const acikGrafikNotu = document.getElementById("acikGrafikNotu");
const suCanvas = document.getElementById("suGrafik");
const suGrafikNotu = document.getElementById("suGrafikNotu");
const adimCanvas = document.getElementById("adimGrafik");
const adimGrafikNotu = document.getElementById("adimGrafikNotu");

let tavsanGizleZamanlayici = null;

function bakOlleySeslendir() {
  let melodiCalindi = false;

  const yedekMelodi = () => {
    if (melodiCalindi) return;
    melodiCalindi = true;
    neseliSesCal();
  };

  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const ifade = new SpeechSynthesisUtterance("Bak! Olley!");
      const sesler = window.speechSynthesis.getVoices() || [];
      const turkceSes = sesler.find((s) => s.lang && s.lang.toLowerCase().startsWith("tr"));
      if (turkceSes) {
        ifade.voice = turkceSes;
      }
      ifade.lang = "tr-TR";
      ifade.pitch = 1.35;
      ifade.rate = 1.08;

      ifade.onend = () => {
        melodiCalindi = true;
      };
      ifade.onerror = yedekMelodi;

      window.speechSynthesis.speak(ifade);

      setTimeout(yedekMelodi, 900);
      return;
    }
  } catch (e) {
    // Hata durumunda yedek melodiye gec
  }

  yedekMelodi();
}

function kayitSonrasiTavsanGoster() {
  if (!kayitTavsanBanner) return;

  kayitTavsanBanner.style.display = "flex";
  kayitTavsanBanner.classList.remove("kayit-tavsan-aktif");
  void kayitTavsanBanner.offsetWidth;
  kayitTavsanBanner.classList.add("kayit-tavsan-aktif");

  bakOlleySeslendir();

  if (tavsanGizleZamanlayici) {
    clearTimeout(tavsanGizleZamanlayici);
  }

  tavsanGizleZamanlayici = setTimeout(() => {
    kayitTavsanBanner.classList.remove("kayit-tavsan-aktif");
    kayitTavsanBanner.style.display = "none";
  }, 4200);
}

function tavsanRozetAyarla(rozetElemani, kosulSaglandi, gulenMesaj = "Harika!") {
  if (!rozetElemani) return;

  const yuzSpan = rozetElemani.querySelector(".tavsan-yuz");
  const notSpan = rozetElemani.querySelector(".tavsan-not");

  if (kosulSaglandi) {
    rozetElemani.classList.remove("tavsan-duz");
    rozetElemani.classList.add("tavsan-gulen");
    if (yuzSpan) yuzSpan.textContent = "🐰";
    if (notSpan) notSpan.textContent = gulenMesaj;
  } else {
    rozetElemani.classList.remove("tavsan-gulen");
    rozetElemani.classList.add("tavsan-duz");
    if (yuzSpan) yuzSpan.textContent = "😐";
    if (notSpan) notSpan.textContent = "Daha iyisini yapabilirsin!";
  }
}

function girisTavsanlariniGuncelle() {
  const girilenKalori = parseFloat(kaloriInput?.value);
  const girilenSu = parseFloat(suInput?.value);
  const girilenAdim = parseFloat(adimInput?.value);

  const sonKayit = kayitlar[0] || null;

  const aktifKalori = !Number.isNaN(girilenKalori) && kaloriInput.value !== ""
    ? girilenKalori
    : sonKayit ? Number(sonKayit.kalori ?? 0) : null;

  const aktifSu = !Number.isNaN(girilenSu) && suInput.value !== ""
    ? girilenSu
    : sonKayit ? Number(sonKayit.su ?? 0) : null;

  const aktifAdim = !Number.isNaN(girilenAdim) && adimInput.value !== ""
    ? girilenAdim
    : sonKayit ? Number(sonKayit.adim ?? 0) : null;

  tavsanRozetAyarla(
    kaloriTavsanRozet,
    aktifKalori !== null && aktifKalori > 0 && aktifKalori < KALORI_HEDEF,
    "1500 altı!"
  );

  tavsanRozetAyarla(
    suTavsanRozet,
    aktifSu !== null && aktifSu > SU_HEDEF,
    "2 L üstü!"
  );

  tavsanRozetAyarla(
    adimTavsanRozet,
    aktifAdim !== null && aktifAdim > ADIM_HEDEF,
    "10 bin üstü!"
  );
}

function grafikTavsanlariniGuncelle() {
  const sonKayit = kayitlar[0] || null;

  const sonKalori = sonKayit ? Number(sonKayit.kalori ?? 0) : null;
  const sonSu = sonKayit ? Number(sonKayit.su ?? 0) : null;
  const sonAdim = sonKayit ? Number(sonKayit.adim ?? 0) : null;

  tavsanRozetAyarla(
    grafikKaloriTavsan,
    sonKalori !== null && sonKalori > 0 && sonKalori < KALORI_HEDEF,
    "Açık harika!"
  );

  tavsanRozetAyarla(
    grafikSuTavsan,
    sonSu !== null && sonSu > SU_HEDEF,
    "2 L üstü!"
  );

  tavsanRozetAyarla(
    grafikAdimTavsan,
    sonAdim !== null && sonAdim > ADIM_HEDEF,
    "10 bin üstü!"
  );
}

function neseliSesCal() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notalar = [
      { frekans: 523.25, baslangic: 0.0, sure: 0.12 },
      { frekans: 659.25, baslangic: 0.12, sure: 0.12 },
      { frekans: 783.99, baslangic: 0.24, sure: 0.12 },
      { frekans: 1046.5, baslangic: 0.36, sure: 0.28 }
    ];

    notalar.forEach((nota) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(nota.frekans, ctx.currentTime + nota.baslangic);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + nota.baslangic);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + nota.baslangic + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + nota.baslangic + nota.sure);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + nota.baslangic);
      osc.stop(ctx.currentTime + nota.baslangic + nota.sure + 0.02);
    });
  } catch (e) {
    // Tarayici ses izni vermediyse sessizce gec
  }
}

function hamToplamAcikHesapla() {
  return kayitlar.reduce((toplam, item) => {
    const kal = Number(item.kalori ?? 0);
    return toplam + (KALORI_HEDEF - kal);
  }, 0);
}

function aktifBirikenAcikHesapla() {
  return hamToplamAcikHesapla() - sifirlananAcikToplami;
}

function acikOzetiniGuncelle() {
  if (!acikOzetMetni) return;

  if (kayitlar.length === 0) {
    acikOzetMetni.textContent = "Henüz kayıt yok.";
    if (acikIlerlemeBar) acikIlerlemeBar.style.width = "0%";
    if (acikYuzdeMetni) acikYuzdeMetni.textContent = "%0 doldu";
    return;
  }

  const biriken = Math.round(aktifBirikenAcikHesapla());
  const guvenliBiriken = Math.max(0, biriken);
  const kalan = Math.max(0, DONUM_ACIK_ESIGI - guvenliBiriken);
  const yuzde = Math.min(100, Math.max(0, Math.round((guvenliBiriken / DONUM_ACIK_ESIGI) * 100)));

  acikOzetMetni.textContent = `Biriken açık: ${biriken} kcal / ${DONUM_ACIK_ESIGI} kcal • Tavşana kalan: ${kalan} kcal`;

  if (acikIlerlemeBar) {
    acikIlerlemeBar.style.width = `${yuzde}%`;
  }
  if (acikYuzdeMetni) {
    acikYuzdeMetni.textContent = `%${yuzde} doldu`;
  }
}

function donumNoktasiKontrolEt() {
  const hamToplam = hamToplamAcikHesapla();

  if (hamToplam < sifirlananAcikToplami) {
    const gecerliDilim = Math.max(0, Math.floor(hamToplam / DONUM_ACIK_ESIGI));
    sifirlananAcikToplami = gecerliDilim * DONUM_ACIK_ESIGI;
    localStorage.setItem("sifirlananAcikToplami", String(sifirlananAcikToplami));
  }

  let biriken = aktifBirikenAcikHesapla();
  let kutlamaSayisi = 0;

  while (biriken >= DONUM_ACIK_ESIGI) {
    biriken -= DONUM_ACIK_ESIGI;
    sifirlananAcikToplami += DONUM_ACIK_ESIGI;
    kutlamaSayisi += 1;
  }

  if (kutlamaSayisi > 0) {
    localStorage.setItem("sifirlananAcikToplami", String(sifirlananAcikToplami));

    if (donumAnimasyonKutusu && donumAnimasyonMetni) {
      const kalanYeniAcik = Math.round(biriken);
      donumAnimasyonMetni.textContent = `7.700 kcal açık doldu! Tavşan seni alkışlıyor! Açık havuzu sıfırlandı (yeni turda biriken: ${kalanYeniAcik} kcal).`;
      donumAnimasyonKutusu.style.display = "flex";
      donumAnimasyonKutusu.classList.remove("donum-aktif");
      void donumAnimasyonKutusu.offsetWidth;
      donumAnimasyonKutusu.classList.add("donum-aktif");
    }

    neseliSesCal();
  }

  acikOzetiniGuncelle();
}

if (donumKapatBtn && donumAnimasyonKutusu) {
  donumKapatBtn.addEventListener("click", () => {
    donumAnimasyonKutusu.style.display = "none";
  });
}

function hedefGorunumunuGuncelle() {
  if (!hedefAyarKutusu || !hedefOzetKutusu) return;

  if (hedefKilo && hedefKilo > 0) {
    hedefAyarKutusu.style.display = "none";
    hedefOzetKutusu.style.display = "block";
    hedefBaslik.textContent = `Hedef Kilo: ${hedefKilo} kg`;

    if (kayitlar.length === 0) {
      hedefDurumu.textContent = "İlk kilo kaydını girdiğinde kalan fark hesaplanacak.";
      return;
    }

    const guncelKilo = kayitlar[0].kilo;
    const fark = (guncelKilo - hedefKilo).toFixed(1);

    if (Number(fark) > 0) {
      hedefDurumu.textContent = `Güncel: ${guncelKilo} kg • Hedefe kalan: ${fark} kg`;
    } else if (Number(fark) < 0) {
      hedefDurumu.textContent = `Güncel: ${guncelKilo} kg • Hedefin ${Math.abs(fark)} kg altında`;
    } else {
      hedefDurumu.textContent = `Tebrikler! ${hedefKilo} kg hedefine ulaştın.`;
    }
  } else {
    hedefAyarKutusu.style.display = "block";
    hedefOzetKutusu.style.display = "none";
    if (hedefKiloInput) hedefKiloInput.value = "";
  }
}

function cizgiGrafikCiz({ canvas, notElemani, alanAdi, renk, hedefDeger, ondalik }) {
  if (!canvas || !notElemani) return;

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const genislik = rect.width || 400;
  const yukseklik = rect.height || 220;

  canvas.width = genislik * dpr;
  canvas.height = yukseklik * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, genislik, yukseklik);

  const seri = [...kayitlar].reverse();

  if (seri.length < 2) {
    notElemani.textContent = "Grafik için en az 2 kayıt gir.";
    return;
  }

  const degerler = seri.map((item) => Number(item[alanAdi] ?? 0));
  let minDeger = Math.min(...degerler);
  let maxDeger = Math.max(...degerler);

  if (hedefDeger && hedefDeger > 0) {
    minDeger = Math.min(minDeger, hedefDeger);
  }

  const paddingAlt = 28;
  const paddingUst = 22;
  const paddingSol = 50;
  const paddingSag = 18;

  const grafikGenislik = genislik - paddingSol - paddingSag;
  const grafikYukseklik = yukseklik - paddingUst - paddingAlt;

  const farkAraligi = maxDeger - minDeger;
  const minTampon = alanAdi === "kalori" ? 100 : alanAdi === "adim" ? 1000 : alanAdi === "su" ? 0.5 : 1;
  const aralik = farkAraligi < 0.2 ? minTampon : farkAraligi * 1.15;
  const altSinir = Math.max(0, minDeger - (aralik - farkAraligi) / 2);
  const ustSinir = altSinir + aralik;

  function xKoordinat(index) {
    return paddingSol + (index / (seri.length - 1)) * grafikGenislik;
  }

  function yKoordinat(deger) {
    const oran = (deger - altSinir) / (ustSinir - altSinir);
    return paddingUst + (1 - oran) * grafikYukseklik;
  }

  ctx.font = "11px sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 3; i++) {
    const oran = i / 3;
    const yDeger = altSinir + oran * (ustSinir - altSinir);
    const yPos = yKoordinat(yDeger);

    ctx.strokeStyle = "rgba(248, 250, 252, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(paddingSol, yPos);
    ctx.lineTo(genislik - paddingSag, yPos);
    ctx.stroke();

    ctx.fillStyle = "rgba(248, 250, 252, 0.8)";
    ctx.fillText(yDeger.toFixed(ondalik), paddingSol - 6, yPos);
  }

  if (hedefDeger && hedefDeger >= altSinir && hedefDeger <= ustSinir) {
    const hedefY = yKoordinat(hedefDeger);
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(paddingSol, hedefY);
    ctx.lineTo(genislik - paddingSag, hedefY);
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = renk;
  ctx.lineWidth = 3;
  ctx.beginPath();
  seri.forEach((item, idx) => {
    const x = xKoordinat(idx);
    const y = yKoordinat(Number(item[alanAdi] ?? 0));
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  seri.forEach((item, idx) => {
    const x = xKoordinat(idx);
    const y = yKoordinat(Number(item[alanAdi] ?? 0));

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();

    if (idx === 0 || idx === seri.length - 1 || seri.length <= 5) {
      const kisaTarih = item.tarih.slice(0, 5);
      ctx.fillStyle = "rgba(248, 250, 252, 0.8)";
      ctx.fillText(kisaTarih, x, yukseklik - paddingAlt + 6);
    }
  });

  if (alanAdi === "kilo") {
    const degisim = (degerler[degerler.length - 1] - degerler[0]).toFixed(1);
    notElemani.textContent =
      Number(degisim) < 0
        ? `İlk kayda göre ${Math.abs(degisim)} kg azalış sağladın.`
        : `İlk kayda göre fark: ${degisim} kg.`;
  } else if (alanAdi === "kalori") {
    const ortalama = Math.round(degerler.reduce((a, b) => a + b, 0) / degerler.length);
    notElemani.textContent = `Günlük ortalama alım: ${ortalama} kcal`;
  } else if (alanAdi === "su") {
    const ortalamaSu = (degerler.reduce((a, b) => a + b, 0) / degerler.length).toFixed(1);
    notElemani.textContent = `Günlük ortalama su: ${ortalamaSu} L`;
  } else if (alanAdi === "adim") {
    const ortalamaAdim = Math.round(degerler.reduce((a, b) => a + b, 0) / degerler.length);
    notElemani.textContent = `Günlük ortalama adım: ${ortalamaAdim.toLocaleString("tr-TR")}`;
  }
}

function acikSutunGrafigiCiz() {
  if (!acikCanvas || !acikGrafikNotu) return;

  const ctx = acikCanvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = acikCanvas.getBoundingClientRect();
  const genislik = rect.width || 400;
  const yukseklik = rect.height || 220;

  acikCanvas.width = genislik * dpr;
  acikCanvas.height = yukseklik * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, genislik, yukseklik);

  const seri = [...kayitlar].reverse();

  if (seri.length === 0) {
    acikGrafikNotu.textContent = "Grafik için en az 1 kayıt gir.";
    return;
  }

  const aciklar = seri.map((item) => KALORI_HEDEF - Number(item.kalori ?? 0));
  const maxMutlak = Math.max(200, ...aciklar.map((v) => Math.abs(v))) * 1.15;

  const paddingAlt = 28;
  const paddingUst = 20;
  const paddingSol = 48;
  const paddingSag = 18;

  const grafikGenislik = genislik - paddingSol - paddingSag;
  const grafikYukseklik = yukseklik - paddingUst - paddingAlt;
  const sifirY = paddingUst + grafikYukseklik / 2;

  ctx.strokeStyle = "rgba(248, 250, 252, 0.35)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(paddingSol, sifirY);
  ctx.lineTo(genislik - paddingSag, sifirY);
  ctx.stroke();

  ctx.font = "11px sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
  ctx.fillText("0", paddingSol - 6, sifirY);
  ctx.fillText(`+${Math.round(maxMutlak)}`, paddingSol - 6, paddingUst);
  ctx.fillText(`-${Math.round(maxMutlak)}`, paddingSol - 6, paddingUst + grafikYukseklik);

  const adimGenislik = grafikGenislik / seri.length;
  const sutunGenislik = Math.min(36, Math.max(10, adimGenislik * 0.58));

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  aciklar.forEach((acik, idx) => {
    const merkezX = paddingSol + adimGenislik * idx + adimGenislik / 2;
    const x = merkezX - sutunGenislik / 2;
    const yukseklikOran = Math.abs(acik) / maxMutlak;
    const sutunBoyu = yukseklikOran * (grafikYukseklik / 2);

    if (acik >= 0) {
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(x, sifirY - sutunBoyu, sutunGenislik, sutunBoyu);
    } else {
      ctx.fillStyle = "#fb923c";
      ctx.fillRect(x, sifirY, sutunGenislik, sutunBoyu);
    }

    ctx.save();
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tavsanEmoji = acik >= 0 ? "🐰" : "😐";
    const tavsanY = acik >= 0
      ? Math.max(paddingUst + 8, sifirY - sutunBoyu - 9)
      : Math.min(paddingUst + grafikYukseklik - 8, sifirY + sutunBoyu + 9);
    ctx.fillText(tavsanEmoji, merkezX, tavsanY);
    ctx.restore();

    if (idx === 0 || idx === aciklar.length - 1 || aciklar.length <= 5) {
      const kisaTarih = seri[idx].tarih.slice(0, 5);
      ctx.fillStyle = "rgba(248, 250, 252, 0.8)";
      ctx.fillText(kisaTarih, merkezX, yukseklik - paddingAlt + 6);
    }
  });

  const ortalamaAcik = Math.round(aciklar.reduce((a, b) => a + b, 0) / aciklar.length);
  acikGrafikNotu.textContent =
    ortalamaAcik >= 0
      ? `1500 kcal bazlı ortalama açık: ${ortalamaAcik} kcal`
      : `1500 kcal bazlı ortalama fazla: ${Math.abs(ortalamaAcik)} kcal`;
}

function tumGrafikleriCiz() {
  cizgiGrafikCiz({
    canvas: kiloCanvas,
    notElemani: kiloGrafikNotu,
    alanAdi: "kilo",
    renk: "#CA7558",
    hedefDeger: hedefKilo,
    ondalik: 1
  });

  cizgiGrafikCiz({
    canvas: kaloriCanvas,
    notElemani: kaloriGrafikNotu,
    alanAdi: "kalori",
    renk: "#38bdf8",
    hedefDeger: KALORI_HEDEF,
    ondalik: 0
  });

  acikSutunGrafigiCiz();

  cizgiGrafikCiz({
    canvas: suCanvas,
    notElemani: suGrafikNotu,
    alanAdi: "su",
    renk: "#2dd4bf",
    hedefDeger: null,
    ondalik: 1
  });

  cizgiGrafikCiz({
    canvas: adimCanvas,
    notElemani: adimGrafikNotu,
    alanAdi: "adim",
    renk: "#facc15",
    hedefDeger: null,
    ondalik: 0
  });

  grafikTavsanlariniGuncelle();
}

function kaydiSil(silinecekIndex) {
  kayitlar.splice(silinecekIndex, 1);
  localStorage.setItem("kiloVerileri", JSON.stringify(kayitlar));
  ekraniGuncelle(false);
  donumNoktasiKontrolEt();
}

function ekraniGuncelle(animasyonluIlkKayit = false) {
  if (kayitListesi) {
    kayitListesi.innerHTML = "";

    kayitlar.forEach((item, index) => {
      const li = document.createElement("li");
      li.classList.add("kayit-satiri");

      const kaloriDegeri = item.kalori ?? 0;
      const proteinDegeri = item.protein ?? 0;
      const suDegeri = item.su ?? 0;
      const adimDegeri = item.adim ?? 0;
      const sporDurumu = item.spor ?? "Yapmadım";

      const metinSpan = document.createElement("span");
      metinSpan.textContent = `${item.tarih} — ${item.kilo} kg (${kaloriDegeri} kcal • ${proteinDegeri}g protein • ${suDegeri} L su • ${adimDegeri.toLocaleString("tr-TR")} adım • Spor: ${sporDurumu})`;

      const silBtn = document.createElement("button");
      silBtn.type = "button";
      silBtn.textContent = "Sil";
      silBtn.classList.add("sil-btn");
      silBtn.addEventListener("click", () => kaydiSil(index));

      li.appendChild(metinSpan);
      li.appendChild(silBtn);

      if (animasyonluIlkKayit && index === 0) {
        li.classList.add("yeni-kayit");
      }

      kayitListesi.appendChild(li);
    });
  }

  hedefGorunumunuGuncelle();
  girisTavsanlariniGuncelle();
  acikOzetiniGuncelle();
  tumGrafikleriCiz();
}

if (kaloriInput) kaloriInput.addEventListener("input", girisTavsanlariniGuncelle);
if (suInput) suInput.addEventListener("input", girisTavsanlariniGuncelle);
if (adimInput) adimInput.addEventListener("input", girisTavsanlariniGuncelle);

if (hedefKaydetBtn) {
  hedefKaydetBtn.addEventListener("click", () => {
    const deger = parseFloat(hedefKiloInput.value);
    if (!deger || deger <= 0) {
      alert("Lütfen geçerli bir hedef kilo gir.");
      return;
    }
    hedefKilo = deger;
    localStorage.setItem("hedefKilo", deger);
    hedefGorunumunuGuncelle();
    tumGrafikleriCiz();
  });
}

if (hedefDegistirBtn) {
  hedefDegistirBtn.addEventListener("click", () => {
    hedefAyarKutusu.style.display = "block";
    hedefOzetKutusu.style.display = "none";
    hedefKiloInput.value = hedefKilo || "";
  });
}

if (kaydetButton) {
  kaydetButton.addEventListener("click", () => {
    const kilo = parseFloat(kiloInput.value);
    const kalori = parseInt(kaloriInput.value, 10);
    const protein = parseFloat(proteinInput.value);
    const su = parseFloat(suInput.value);
    const adim = parseInt(adimInput.value, 10