"""Salin playbook dari C:\\Claude ai\\playbook ke folder files/ portofolio,
lalu tulis ulang rak di playbooks/index.html (kartu dan daftar materi).

Jalankan ulang setiap kali sebuah playbook diperbarui (butuh beautifulsoup4):
    python playbooks/sinkron.py

Enam playbook berbasis lipatan (details) tidak membaca #bab saat dibuka,
jadi skrip ini menyisipkan pembantu kecil yang "menekan" tautan daftar isi
milik playbook itu sendiri. Playbook lain sudah mendukung #bab sendiri.
File sumber tidak diubah.
"""
import html
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

SUMBER = Path(r"C:\Claude ai\playbook")
TUJUAN = Path(__file__).resolve().parent / "files"

# slug: (nama file sumber, perlu pembantu tautan bab?)
PLAYBOOK = {
    "marketing-sales": ("Playbook Marketing & Sales.html", False),
    "akuntansi-pajak": ("Playbook-Akuntansi-Pajak.html", False),
    "berpikir-kritis": ("Playbook-Berpikir-Kritis.html", True),
    "digital-marketing": ("Playbook-Digital-Marketing.html", False),
    "finance": ("Playbook-Finance.html", False),
    "makro-mikro-ekonomi": ("Playbook-Makro-Mikro-Ekonomi.html", False),
    "leader-speaker": ("Playbook-Leader-Speaker.html", False),
    "matematika-dunia-kerja": ("Playbook-Matematika-Dunia-Kerja.html", True),
    "psikologi-digital": ("Playbook-Psikologi-Digital.html", False),
    "strategi": ("Playbook-Strategi.html", True),
    "administrasi-bisnis": ("playbook-administrasi-bisnis.html", True),
    "hr": ("playbook-hr.html", True),
    "manajemen-operasi": ("playbook-manajemen-operasi.html", False),
    "ai": ("Playbook-AI.html", False),
    "psikotes": ("Playbook-Psikotes.html", False),
    "ielts": ("Playbook-IELTS.html", False),
    "data": ("Playbook-Data.html", True),
}

PEMBANTU = """<script>/* Rak Playbook portofolio: buka langsung bab dari #id */
(function () {
  function buka() {
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (!id) return;
    /* Lewati tombol khusus seperti "Mulai membaca" (data-ke="__lanjut") yang membuka halaman terakhir */
    var pilih = ['a[href="#' + id + '"]:not([data-ke^="__"])', '[data-ke="' + id + '"]', '[data-go="' + id + '"]'];
    for (var i = 0; i < pilih.length; i++) {
      var c = null;
      try { c = document.querySelector(pilih[i]); } catch (e) {}
      if (c) { c.click(); return; }
    }
    var el = document.getElementById(id);
    if (!el) return;
    for (var p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    el.scrollIntoView();
  }
  if (document.readyState === 'complete') setTimeout(buka, 0);
  else window.addEventListener('load', function () { setTimeout(buka, 0); });
})();
</script>
"""


# Kartu di rak: judul, deskripsi (ID, EN). Urutan di sini = urutan di rak.
KARTU = {
    "marketing-sales": ("Marketing & Sales",
        "Dari psikologi konsumen sampai negosiasi, pipeline, dan unit economics, lengkap dengan diagnosa dan kalkulator.",
        "From consumer psychology to negotiation, pipeline and unit economics, with a diagnostic and calculators."),
    "digital-marketing": ("Digital Marketing",
        "Untuk pemula: funnel, konten, SEO, iklan Meta, Google, dan TikTok, sampai AI dan analisis kampanye.",
        "For beginners: funnels, content, SEO, Meta, Google and TikTok ads, through to AI and campaign analysis."),
    "psikologi-digital": ("Psikologi Digital",
        "Psikologi dasar, ekonomi perhatian, persuasi digital, dark patterns, dan kesejahteraan digital.",
        "Core psychology, the attention economy, digital persuasion, dark patterns and digital wellbeing."),
    "ai": ("AI untuk Profesional",
        "Dari cara kerja LLM dan istilah penting sampai prompting, AI agent, multi-agent, keamanan, dan regulasi, dengan 8 alat interaktif.",
        "From how LLMs work and key terms to prompting, AI agents, multi-agent systems, security and regulation, with 8 interactive tools."),
    "data": ("Data: 3 Jalur Karier",
        "Data Analyst, Data Scientist, dan Data Engineer dari pemula sampai expert: SQL, Python, statistik, machine learning, dan pipeline, dengan 97 bab, 7 alat interaktif, dan file latihan.",
        "Data Analyst, Data Scientist and Data Engineer paths from beginner to expert: SQL, Python, statistics, machine learning and pipelines, with 97 chapters, 7 interactive tools and practice files. Written in Indonesian."),
    "psikotes": ("Psikotes",
        "Persiapan tes CPNS, kedinasan, BUMN, dan perusahaan swasta: bank 5.000 soal dengan pembahasan, 5 simulasi berwaktu, Kraepelin digital, dan rencana belajar.",
        "Prep for Indonesian civil service, state-owned and private company aptitude tests: a bank of 5,000 explained questions, 5 timed simulations, a digital Kraepelin test and study plans."),
    "ielts": ("IELTS",
        "Jalur belajar 80 bab dari dasar bahasa Inggris sampai Writing dan Speaking IELTS, dengan 673 soal, simulasi tes berwaktu, dan 3.000 kata bersuara British.",
        "An 80-chapter path from basic English to IELTS Writing and Speaking, with 673 questions, a timed mock test and 3,000 words with British audio. Explained in Indonesian."),
    "strategi": ("Strategi Bisnis",
        "Strategi tingkat MBA untuk Indonesia: analisis industri, posisi bersaing, platform, dan eksekusi.",
        "MBA-level strategy for Indonesia: industry analysis, competitive position, platforms and execution."),
    "berpikir-kritis": ("Berpikir Kritis",
        "Cara berpikir konsultan: MECE, pohon masalah, bias, dan memo satu halaman, dengan kasus latihan.",
        "Think like a consultant: MECE, issue trees, biases and one-page memos, with guided cases."),
    "leader-speaker": ("Leader & Public Speaker",
        "Public speaking dan kepemimpinan, dengan alat latihan, diagnosa, dan program praktik 90 hari.",
        "Public speaking and leadership, with practice tools, a diagnostic and a 90-day programme."),
    "finance": ("Finance",
        "Sepuluh level dari mindset uang dan keuangan pribadi sampai valuasi, financial modeling, dan karier.",
        "Ten levels from money mindset and personal finance to valuation, financial modelling and careers."),
    "makro-mikro-ekonomi": ("Makro & Mikro Ekonomi",
        "Sepuluh level dari pasar dan harga sampai teori permainan, kebijakan moneter, krisis, dan penerapan bisnis, dengan 17 alat hitung.",
        "Ten levels from markets and prices to game theory, monetary policy, crises and business applications, with 17 calculators."),
    "akuntansi-pajak": ("Akuntansi & Pajak",
        "Dari jurnal pertama sampai Brevet A dan B: SAK, laporan keuangan, PPh, PPN, dan Coretax.",
        "From the first journal entry to Brevet A and B: Indonesian GAAP, statements, income tax, VAT and Coretax."),
    "administrasi-bisnis": ("Administrasi Bisnis",
        "Menjalankan usaha di Indonesia: legalitas, SOP, kas, pajak, kontrak, dan kearsipan, dengan Pusat Diagnosa.",
        "Running a business in Indonesia: legal setup, SOPs, cash, tax, contracts and records, with diagnostics."),
    "hr": ("Manajemen SDM (HR)",
        "Rekrutmen, kinerja, payroll dan BPJS, hukum ketenagakerjaan, dan HR analytics, dengan Pusat Diagnosa.",
        "Recruitment, performance, payroll and BPJS, labour law and HR analytics, with diagnostics."),
    "manajemen-operasi": ("Manajemen Operasi",
        "Metode perbaikan operasi dari Lean, Six Sigma, dan TOC sampai FMEA, SPC, dan supply chain.",
        "Operational improvement methods from Lean, Six Sigma and TOC to FMEA, SPC and supply chain."),
    "matematika-dunia-kerja": ("Matematika Dunia Kerja",
        "Rumus yang benar-benar dipakai di 12 bidang pekerjaan, dengan kalkulator dan latihan.",
        "The formulas actually used in 12 fields of work, with calculators and practice."),
}

# Nama kelompok materi (ID, EN)
KELOMPOK = {
    "bab": ("Bab", "Chapters"), "modul": ("Modul", "Modules"), "alat": ("Alat", "Tools"),
    "diagnosa": ("Diagnosa", "Diagnostics"), "lampiran": ("Lampiran", "Appendices"),
    "lainnya": ("Lainnya", "More"), "bidang": ("Bidang pekerjaan", "Fields of work"),
    "topik": ("Topik matematika", "Maths topics"),
    "kelas": ("Kelas kata", "Parts of speech"), "kata": ("Topik kata", "Word topics"), "panduan": ("Panduan", "Guides"), "dasar": ("Dasar bahasa Inggris", "English basics"), "ucap": ("Pengucapan", "Pronunciation"), "paham": ("Memahami bacaan dan ucapan", "Comprehension"), "tata": ("Tata bahasa untuk IELTS", "Grammar for IELTS"), "jenis": ("Jenis soal", "Question types"), "kriteria": ("Kriteria penilaian", "Band criteria"), "writing": ("Writing", "Writing"), "speaking": ("Speaking", "Speaking"),
    "latihan": ("Latihan", "Practice sets"), "simulasi": ("Simulasi", "Timed simulations"),
}


def _teks(el):
    h = el.find(["h1", "h2"]) or el.find("summary") or el.find("h3")
    return re.sub(r"\s+", " ", h.get_text(" ", strip=True)) if h else el.get("id", "")


def _pecah(judul):
    """'Bab 5 Pohon Masalah' -> ('5', 'Pohon Masalah')."""
    m = re.match(r"^(?:Bab|Modul|Lampiran)\s+(\w+)\s*:?\s+(.*)$", judul)
    return (m.group(1), m.group(2)) if m else ("", judul)


def _halaman(soup, tag, kelas):
    return [e for e in soup.find_all(tag, id=True) if kelas in (e.get("class") or [])]


def materi(slug, soup):
    """Daftar [(kunci kelompok atau (id, en), [(nomor, judul, hash)])] untuk satu playbook."""
    g = {}

    def tambah(kel, no, judul, hsh):
        g.setdefault(kel, []).append((no, judul, hsh))

    if slug in ("marketing-sales", "manajemen-operasi"):
        for e in _halaman(soup, "section", "view"):
            i = e["id"][2:]
            if re.match(r"^(m\d|bab\d)", i):
                no = re.sub(r"^(m|bab)", "", i)
                tambah("modul" if slug == "marketing-sales" else "bab", no, _teks(e), i)
            elif i in ("diagnosa", "kalkulator", "istilah", "alat", "templat", "simulasi"):
                tambah("alat", "", _teks(e), i)
    elif slug == "akuntansi-pajak":
        for e in _halaman(soup, "section", "hal"):
            i = e["id"][2:]
            if i.startswith("modul-"):
                tambah("modul", i[6:].lstrip("0"), _teks(e), i)
            elif i in ("kamus-akun", "praktik-siklus", "glosarium", "dasar-hukum"):
                tambah("lampiran", "", _teks(e), i)
    elif slug == "psikologi-digital":
        for e in _halaman(soup, "section", "hal"):
            i = e["id"][4:]
            if i.startswith("modul-"):
                tambah("modul", str(int(i[6:])), _teks(e), i)
            elif i in ("diagnosa", "glosarium", "daftar-pustaka", "kuis-akhir"):
                tambah("lainnya", "", _teks(e), i)
    elif slug == "digital-marketing":
        lihat = set()
        for e in soup.select("[data-buka]"):
            i = e["data-buka"]
            if re.match(r"^m\d\d$", i) and i not in lihat:
                lihat.add(i)
                t = re.sub(r"\s+", " ", e.get_text(" ", strip=True))
                t = re.sub(r"^\d+\s+", "", re.sub(r"\s+\d+\s+menit$", "", t))
                tambah("modul", str(int(i[1:])), t, i)
        for i, t in (("gl", "Glosarium A-Z"), ("cap", "Capstone Project"),
                     ("templat", "Template & Checklist"), ("alat", "Alat hitung")):
            tambah("lampiran", "", t, i)
    elif slug in ("finance", "makro-mikro-ekonomi"):
        level = {str(n): soup.find(id=f"sisi-level-{n}") for n in range(10)}
        for e in _halaman(soup, "section", "hal"):
            i = e["id"]
            m = re.match(r"^b(\d)-(\d+)$", i)
            if m:
                ringkas = level[m.group(1)].find("summary").get_text(" ", strip=True)
                nama = re.sub(r"\s*\d+/\d+$", "", ringkas)
                nama = re.sub(r"^\d+\s+", "", nama)
                kel = (f"Level {m.group(1)} · {nama}", f"Level {m.group(1)} · {nama}")
                tambah(kel, f"{m.group(1)}.{m.group(2)}", _teks(e), i)
            elif i.startswith("alat-") and i != "alat-template":
                tambah("alat", "", _teks(e), i)
            elif i in ("diagnosa", "glosarium", "sumber", "alat-template"):
                tambah("lainnya", "", _teks(e), i)
    elif slug == "leader-speaker":
        for e in _halaman(soup, "section", "hal"):
            i = e["id"]
            if re.match(r"^m\d\d$", i):
                tambah("modul", str(int(i[1:])), _teks(e), i)
            elif i.startswith("alat-"):
                tambah("alat", "", _teks(e), i)
            elif i == "diagnosa" or i.startswith("lamp-") or i in ("pustaka", "kuis-akhir"):
                tambah("lampiran", "", _teks(e), i)
    elif slug == "matematika-dunia-kerja":
        for e in _halaman(soup, "details", "page"):
            i = e["id"]
            t = re.sub(r"^[^\w(]+\s*", "", _teks(e))
            if re.match(r"^b-\w$", i):
                tambah("bidang", "", t, i)
            elif re.match(r"^t-\w+$", i):
                tambah("topik", "", t, i)
            elif i in ("diagnosa", "satuan", "lembar"):
                tambah("lainnya", "", t, i)
    elif slug == "psikotes":
        for e in _halaman(soup, "details", "hal"):
            i = e["id"]
            judul = re.sub(r"\s+", " ", e.find("summary").get_text(" ", strip=True))
            m = re.match(r"^bab-(\d+)$", i)
            if m:
                tambah("bab", m.group(1), re.sub(r"^Bab \d+\.\s*", "", judul), i)
            elif i.startswith("lat-"):
                t = re.sub(r"^Latihan ", "", judul)
                tambah("latihan", "", t[0].upper() + t[1:], i)
            elif i.startswith("sim-"):
                tambah("simulasi", "", re.sub(r"^Simulasi ", "", judul), i)
            elif i.startswith("alat-") or i in ("bank", "ulang", "diagnosa", "rencana"):
                tambah("alat", "", "Diagnosa masalah" if i == "diagnosa" else judul, i)
            elif i.startswith("lamp-"):
                tambah("lampiran", "", judul, i)
    elif slug == "ielts":
        db = json.loads(soup.find("script", id="db").string)
        for k, t in (("n", "Noun"), ("v", "Verb"), ("adj", "Adjective"), ("adv", "Adverb"), ("pv", "Phrasal verb"),
                     ("phr", "Frasa dan idiom"), ("pc", "Kata depan dan penghubung")):
            tambah("kelas", "", t, "kelas-" + k)
        for n, t in enumerate(db["t"], 1):
            tambah("kata", str(n), t["n"], f"topik-{n:02d}")
        for e in soup.select("details.bab[id]"):
            tambah("panduan", "", re.sub(r"\s+", " ", e.find("summary").b.get_text(" ", strip=True)), e["id"])
        for o in db["l"]:
            kel = {"a": "dasar", "b": "ucap", "c": "paham", "t": "tata", "d": "jenis", "e": "kriteria", "f": "writing", "g": "speaking", "w": "simulasi"}.get(o["id"][0], "latihan")
            jenis = {"u": "Reading: ", "v": "Listening: "}.get(o["id"][0], "")
            tambah(kel, "", jenis + o["j"], "l-" + o["id"])
        tambah("alat", "", "Kartu hafalan", "kartu")
        tambah("alat", "", "Kuis kosakata", "kuis")
    elif slug == "data":
        tingkat = {"Pemula": "Beginner", "Menengah": "Intermediate", "Mahir": "Advanced", "Expert": "Expert"}
        inggris = {"Bagian 0. Pembuka": "Part 0. Introduction", "Bagian 1. Fondasi bersama": "Part 1. Shared foundations",
                   "Bagian 5. Praktik dan karier": "Part 5. Practice and career"}
        for s in soup.select("#daftar section.bagian"):
            nama = s.h3.get_text(" ", strip=True)
            peran, _, lv = nama.partition(" · ")
            kel = (nama, f"{peran} · {tingkat[lv]}" if lv else inggris[nama])
            for a in s.select("a.bab-l"):
                no, judul = (x.get_text(" ", strip=True) for x in a.find_all("span", recursive=False))
                tambah(kel, no, judul, a["data-ke"])
        for e in _halaman(soup, "details", "hal"):
            i, judul = e["id"], e.find("summary").get_text(" ", strip=True)
            if i.startswith("alat-") or i == "diagnosa":
                tambah("alat", "", judul, i)
            elif i in ("unduhan", "glosarium", "contekan-sql", "contekan-python", "sumber"):
                tambah("lampiran", "", judul, i)
    elif slug == "ai":
        for e in _halaman(soup, "details", "hal"):
            i = e["id"]
            judul = re.sub(r"\s+", " ", e.find("summary").get_text(" ", strip=True))
            m = re.match(r"^bab-(\d+)$", i)
            if m:
                tambah("bab", m.group(1), re.sub(r"^Bab \d+\.\s*", "", judul), i)
            elif i.startswith("alat-"):
                tambah("alat", "", judul, i)
            elif i.startswith("lamp-"):
                tambah("lampiran", "", judul, i)
    else:  # berpikir-kritis, strategi, administrasi-bisnis, hr
        for e in _halaman(soup, "details", "hal"):
            i = e["id"]
            j = i[2:] if i.startswith("h-") else i
            if re.match(r"^bab-\d+$", j):
                no, t = _pecah(_teks(e))
                tambah("bab", no or str(int(j[4:])), t, i)
            elif j.startswith("diagnosa-") or j.startswith("d-"):
                tambah("diagnosa", "", _teks(e), i)
            elif j.startswith("alat-"):
                tambah("alat", "", _teks(e), i)
            elif j.startswith("lampiran-") or j.startswith("lamp-"):
                tambah("lampiran", "", _teks(e), i)
    urutan = ["bab", "modul", "bidang", "topik", "dasar", "ucap", "paham", "tata", "jenis", "kriteria", "writing", "speaking", "latihan", "simulasi", "kelas", "kata", "panduan", "diagnosa", "alat", "lampiran", "lainnya"]
    return sorted(g.items(), key=lambda kv: -1 if isinstance(kv[0], tuple) else urutan.index(kv[0]))


def _esc(t):
    return html.escape(t, quote=True)


RINGKAS = {}  # slug -> ((jumlah utama, kunci satuan), total materi), diisi tulis_rak()

SATUAN = {"modul": ("modul", "modules"), "bab": ("bab", "chapters"),
          "subbab": ("subbab", "lessons"), "bidang": ("bidang", "fields"),
          "kata": ("topik kata", "word topics")}


TAHAP_IELTS = ("dasar", "ucap", "paham", "tata", "jenis", "kriteria", "writing", "speaking")


def ringkas(daftar):
    """Jumlah isi utama playbook dan kunci satuannya (modul/bab/subbab/bidang)."""
    pertama = daftar[0][0]
    if isinstance(pertama, tuple):
        satuan = "bab" if pertama[0].startswith("Bagian 0") else "subbab"  # Playbook Data: bab per jalur
        return sum(len(v) for k, v in daftar if isinstance(k, tuple)), satuan
    if pertama == "dasar":  # IELTS: delapan tahap belajar dihitung sebagai bab
        return sum(len(v) for k, v in daftar if k in TAHAP_IELTS), "bab"
    return len(daftar[0][1]), pertama


def kartu_html(n, slug, daftar):
    judul, d_id, d_en = KARTU[slug]
    total = sum(len(v) for _, v in daftar)
    utama, kunci = ringkas(daftar)
    label_utama = KELOMPOK.get(kunci, ("Subbab", "Lessons"))
    out = []
    out.append(f'<li class="pb" id="{slug}" data-cari="{_esc((judul + " " + d_id + " " + d_en).lower())}">')
    out.append('  <article class="pb__card">')
    out.append('    <div class="pb__head">')
    out.append(f'      <span class="pb__no" aria-hidden="true">{n:02d}</span>')
    out.append(f'      <h2 class="pb__title"><a href="files/{slug}.html" target="_blank" rel="noopener">{_esc(judul)}</a></h2>')
    out.append(f'      <p class="pb__desc"><span lang="id">{_esc(d_id)}</span><span lang="en">{_esc(d_en)}</span></p>')
    out.append(f'      <p class="pb__meta"><span><b>{utama}</b> <span lang="id">{label_utama[0].lower()}</span><span lang="en">{label_utama[1].lower()}</span></span>'
               f'<span><b>{total}</b> <span lang="id">materi</span><span lang="en">topics</span></span></p>')
    out.append(f'      <a class="btn btn--primary btn--sm pb__open" href="files/{slug}.html" target="_blank" rel="noopener">'
               '<span lang="id">Buka playbook</span><span lang="en">Open playbook</span>'
               '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></a>')
    out.append('    </div>')
    out.append('    <details class="pb__toc">')
    out.append(f'      <summary><span lang="id">Daftar materi</span><span lang="en">All topics</span> <span class="pb__count">{total}</span></summary>')
    for kel, isi in daftar:
        nama = kel if isinstance(kel, tuple) else KELOMPOK[kel]
        out.append('      <div class="pb__group">')
        if nama[0] == nama[1]:
            out.append(f'        <h3 class="pb__gtitle">{_esc(nama[0])}</h3>')
        else:
            out.append(f'        <h3 class="pb__gtitle"><span lang="id">{_esc(nama[0])}</span><span lang="en">{_esc(nama[1])}</span></h3>')
        out.append('        <ol class="pb__list">')
        for no, t, hsh in isi:
            nomor = f'<span class="pb__n">{_esc(no)}</span>' if no else '<span class="pb__n pb__n--dot" aria-hidden="true"></span>'
            out.append(f'          <li><a href="files/{slug}.html#{_esc(hsh)}" target="_blank" rel="noopener">{nomor}<span class="pb__t">{_esc(t)}</span></a></li>')
        out.append('        </ol>')
        out.append('      </div>')
    out.append('    </details>')
    out.append('  </article>')
    out.append('</li>')
    return "\n".join(out), total


def tulis_rak():
    halaman = Path(__file__).resolve().parent / "index.html"
    teks = halaman.read_bytes().decode("utf-8")
    a, b = "<!-- RAK:MULAI -->", "<!-- RAK:SELESAI -->"
    if a not in teks or b not in teks:
        raise SystemExit("index.html: penanda RAK tidak ditemukan")
    bagian, semua = [], 0
    for n, slug in enumerate(KARTU, 1):
        soup = BeautifulSoup((TUJUAN / f"{slug}.html").read_bytes().decode("utf-8"), "html.parser")
        daftar = materi(slug, soup)
        if not daftar:
            raise SystemExit(f"{slug}: daftar materi kosong")
        h, total = kartu_html(n, slug, daftar)
        RINGKAS[slug] = (ringkas(daftar), total)
        bagian.append(h)
        semua += total
        print(f"  rak {slug:24} {total:4} materi")
    isi = "\n".join(bagian)
    teks = teks[: teks.index(a) + len(a)] + "\n" + isi + "\n" + teks[teks.index(b):]
    teks = re.sub(r'data-total-materi="\d*"', f'data-total-materi="{semua}"', teks)
    teks = re.sub(r'<span><b>\d+</b> playbook</span>', f'<span><b>{len(KARTU)}</b> playbook</span>', teks)
    teks = re.sub(r'(<b class="rak__total">)\d*(</b>)', rf"\g<1>{semua}\g<2>", teks)
    halaman.write_bytes(teks.encode("utf-8"))
    print(f"rak: {len(KARTU)} playbook, {semua} materi")


def _ganti(teks, a, b, isi, nama):
    if a not in teks or b not in teks:
        raise SystemExit(f"{nama}: penanda {a} tidak ditemukan")
    return teks[: teks.index(a) + len(a)] + "\n" + isi + teks[teks.index(b):]


def tulis_beranda():
    """Kartu playbook di halaman utama portofolio (bagian #playbooks) dan teks Indonesianya."""
    akar = Path(__file__).resolve().parent.parent
    # Warna sampul tiap buku (sama dengan adegan 3D di hero)
    # Empat warna seperti pelat sakelar Nataraga: arang, slate, sampanye, gading
    # (latar terang, latar gelap, tinta, tinta kecil, garis, punggung)
    warna = [("#3A3D45", "#22242A", "#EFEDE6", "rgba(201,194,174,0.95)", "#C9C2AE", "#1C1E23"),
             ("#7C8085", "#5C6065", "#F4F2EC", "rgba(239,237,230,0.85)", "#E1DBCA", "#4A4D52"),
             ("#D6CFBC", "#B8B09A", "#2B2E36", "rgba(43,46,54,0.72)", "#2B2E36", "#9E967F"),
             ("#F7F5EF", "#E0DDD3", "#2B2E36", "rgba(43,46,54,0.62)", "#A0946F", "#C9C5B8")]
    kartu, semua = [], 0
    for n, slug in enumerate(KARTU, 1):
        judul, d_id, d_en = KARTU[slug]
        (utama, kunci), total = RINGKAS[slug]
        semua += total
        c1, c2, tinta, kecil, garis, punggung = warna[(n - 1) % len(warna)]
        kartu.append(
            f'          <li class="book" style="--i:{n - 1};--c1:{c1};--c2:{c2};--ink:{tinta};--sub:{kecil};--rule:{garis};--edge:{punggung}">\n'
            f'            <a class="book__link" href="playbooks/files/{slug}.html" target="_blank" rel="noopener">\n'
            f'              <span class="book__3d" aria-hidden="true">\n'
            f'                <span class="book__face book__cover"><span class="book__kicker">PLAYBOOK <i>{n:02d}</i></span>'
            f'<span class="book__title">{_esc(judul)}</span><span class="book__rule"></span><span class="book__author">Naufal Kaffah</span></span>\n'
            f'                <span class="book__face book__spine"><span>{_esc(judul)}</span></span>\n'
            f'                <span class="book__face book__pages"></span>\n'
            f'                <span class="book__face book__top"></span>\n'
            f'                <span class="book__face book__back"></span>\n'
            f'              </span>\n'
            f'              <span class="book__info">\n'
            f'                <b class="book__name">{_esc(judul)}</b>\n'
            f'                <span class="book__desc" data-i18n="works.d.{slug}">{_esc(d_en)}</span>\n'
            f'                <span class="book__meta"><b>{utama}</b> <span data-i18n="works.u.{kunci}">{SATUAN[kunci][1]}</span>'
            f' · <b>{total}</b> <span data-i18n="works.topics">topics</span></span>\n'
            f'              </span>\n'
            f'            </a>\n'
            f'          </li>')
    halaman = akar / "index.html"
    teks = halaman.read_bytes().decode("utf-8")
    teks = _ganti(teks, "<!-- KARYA:MULAI -->", "<!-- KARYA:SELESAI -->", "\n".join(kartu) + "\n", "index.html")
    teks = re.sub(r'(<b class="works__total">)\d*(</b>)', rf"\g<1>{semua}\g<2>", teks)
    halaman.write_bytes(teks.encode("utf-8"))

    i18n = akar / "js" / "i18n.js"
    teks = i18n.read_bytes().decode("utf-8")
    baris = [f'      "works.d.{slug}": {json.dumps(KARTU[slug][1], ensure_ascii=False)},' for slug in KARTU]
    baris += [f'      "works.u.{k}": "{v[0]}",' for k, v in SATUAN.items()]
    baris.append('      "works.topics": "materi",')
    teks = _ganti(teks, "// KARYA:MULAI (ditulis oleh playbooks/sinkron.py)", "      // KARYA:SELESAI",
                  "\n".join(baris) + "\n", "i18n.js")
    teks = re.sub(r'(<b class=\\"works__total\\">)\d*(</b>)', rf"\g<1>{semua}\g<2>", teks)
    i18n.write_bytes(teks.encode("utf-8"))
    print(f"beranda: {len(KARTU)} kartu, {semua} materi")

ANGKA_EN = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven",
            "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"]
ANGKA_ID = ["Nol", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh",
            "Sebelas", "Dua belas", "Tiga belas", "Empat belas", "Lima belas", "Enam belas", "Tujuh belas",
            "Delapan belas", "Sembilan belas", "Dua puluh"]


def tulis_jumlah():
    """Tulis jumlah playbook dalam kata ("Thirteen playbooks", "Tiga belas playbook") di semua teks situs."""
    n = len(KARTU)
    if n >= len(ANGKA_EN):
        raise SystemExit(f"jumlah playbook {n}: tambahkan kata angkanya di ANGKA_EN/ANGKA_ID")
    en = "|".join(sorted(ANGKA_EN, key=len, reverse=True))
    idn = "|".join(sorted(ANGKA_ID, key=len, reverse=True))
    akar = Path(__file__).resolve().parent.parent
    for f in (akar / "index.html", akar / "js" / "i18n.js", akar / "playbooks" / "index.html"):
        teks = f.read_bytes().decode("utf-8")
        baru = re.sub(rf"\b(?:{en})(?= (?:free, )?(?:interactive )?playbooks\b)", ANGKA_EN[n], teks)
        baru = re.sub(rf"\b(?:{idn})(?= playbook\b)", ANGKA_ID[n], baru)
        if baru != teks:
            f.write_bytes(baru.encode("utf-8"))
    print(f"jumlah: {ANGKA_EN[n]} / {ANGKA_ID[n]}")

SITUS = "https://naufal-kaffah-digital-portofolio.nk02.workers.dev"


def tulis_peta():
    """sitemap.xml di akar situs: beranda, rak, dan tiap playbook (alamat tanpa .html, seperti yang disajikan Cloudflare)."""
    import datetime
    akar = Path(__file__).resolve().parent.parent
    hari = datetime.date.today().isoformat()
    alamat = [(f"{SITUS}/", "1.0"), (f"{SITUS}/playbooks/", "0.8")]
    alamat += [(f"{SITUS}/playbooks/files/{slug}", "0.6") for slug in KARTU]
    isi = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    isi += [f"  <url><loc>{u}</loc><lastmod>{hari}</lastmod><priority>{p}</priority></url>" for u, p in alamat]
    isi.append("</urlset>")
    (akar / "sitemap.xml").write_bytes(("\n".join(isi) + "\n").encode("utf-8"))
    print(f"sitemap: {len(alamat)} alamat")


def main():
    TUJUAN.mkdir(exist_ok=True)
    for slug, (nama, pembantu) in PLAYBOOK.items():
        teks = (SUMBER / nama).read_bytes().decode("utf-8")
        if pembantu:
            i = teks.rfind("</body>")
            if i == -1:
                raise SystemExit(f"{nama}: tidak ada </body>")
            teks = teks[:i] + PEMBANTU + teks[i:]
        (TUJUAN / f"{slug}.html").write_bytes(teks.encode("utf-8"))
        print(f"{slug:24} <- {nama}{'  (+pembantu bab)' if pembantu else ''}")
    tulis_rak()
    tulis_beranda()
    tulis_jumlah()
    tulis_peta()


if __name__ == "__main__":
    main()
