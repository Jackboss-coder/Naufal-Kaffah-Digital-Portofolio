/*
  TERJEMAHAN — English (sumber) dan Bahasa Indonesia.

  ui   : label yang dibuat oleh js/main.js (tombol, judul bagian modal, filter, aria-label).
         Isi keduanya: en dan id, dengan kunci yang sama.
  page : terjemahan Indonesia untuk teks di index.html.
         Teks Inggrisnya TIDAK ditulis di sini: teks Inggris dibaca langsung dari index.html.
         Setiap elemen yang bisa diterjemahkan punya atribut data-i18n="kunci" (isi elemen)
         atau data-i18n-attr="atribut:kunci" (mis. alt, aria-label, content), dan kunci itu
         dicari di page.id. Kunci yang tidak ada di page.id tetap tampil dalam bahasa Inggris.
         Boleh memakai HTML sederhana (<br>, <strong>, &amp;) seperti di index.html.

  Teks kartu proyek ada di js/projects.js (kolom berbentuk { en: "...", id: "..." }).
*/
window.I18N = {
  ui: {
    en: {
      "lang.switch": "Switch language to Bahasa Indonesia",
      "theme.toDark": "Switch to dark mode",
      "theme.toLight": "Switch to light mode",
      "menu.open": "Open menu",
      "menu.close": "Close menu",
      "filter.all": "All",
      "cat.AI & Automation": "AI & Automation",
      "cat.Data & Analysis": "Data & Analysis",
      "cat.Content Design": "Content Design",
      "card.video": "Video demo",
      "card.more": "Read the story",
      "card.tools": "Tools",
      "img.placeholder": "Project image placeholder",
      "modal.challenge": "The challenge",
      "modal.approach": "What I did",
      "modal.result": "The result",
      "modal.tools": "Tools",
      "modal.gallery": "Made with this pipeline",
      "modal.links": "Links",
      "modal.video": "{title} video",
      "modal.watch": "Video not playing? Watch it on Canva",
      "modal.viewCanva": "View full design on Canva",
      "modal.viewCanvaLabel": "View {title} on Canva (opens in a new tab)"
    },
    id: {
      "lang.switch": "Ganti bahasa ke English",
      "theme.toDark": "Beralih ke mode gelap",
      "theme.toLight": "Beralih ke mode terang",
      "menu.open": "Buka menu",
      "menu.close": "Tutup menu",
      "filter.all": "Semua",
      "cat.AI & Automation": "AI & Otomasi",
      "cat.Data & Analysis": "Data & Analisis",
      "cat.Content Design": "Desain Konten",
      "card.video": "Demo video",
      "card.more": "Baca ceritanya",
      "card.tools": "Alat yang dipakai",
      "img.placeholder": "Gambar proyek tidak tersedia",
      "modal.challenge": "Tantangannya",
      "modal.approach": "Yang saya lakukan",
      "modal.result": "Hasilnya",
      "modal.tools": "Alat yang dipakai",
      "modal.gallery": "Dibuat dengan pipeline ini",
      "modal.links": "Tautan",
      "modal.video": "Video {title}",
      "modal.watch": "Video tidak berputar? Tonton di Canva",
      "modal.viewCanva": "Lihat desain lengkap di Canva",
      "modal.viewCanvaLabel": "Lihat {title} di Canva (terbuka di tab baru)"
    }
  },

  page: {
    id: {
      /* Head */
      "meta.title": "Naufal Kaffah — Business Development & Operasional",
      "meta.description": "Naufal Kaffah — profesional Business Development & Operasional yang berbasis di Cikarang, Indonesia. Kembangkan. Jalankan. Otomatiskan.",

      /* Header */
      "skip": "Langsung ke konten",
      "nav.label": "Utama",
      "nav.brand": "Naufal Kaffah, kembali ke atas",
      "nav.about": "Tentang",
      "nav.journey": "Perjalanan",
      "nav.lab": "Lab",
      "nav.playbooks": "Playbook",
      "nav.skills": "Keahlian",
      "nav.contact": "Kontak",

      /* Hero */
      "hero.status": "Terbuka untuk koneksi baru di agribisnis, FMCG, rantai pasok &amp; F&amp;B",
      "motto.1": "Kembangkan.",
      "motto.2": "Jalankan.",
      "motto.3": "Otomatiskan.",
      "hero.role": "Business Development &amp; Operasional",
      "hero.pitch": "Saya menemukan peluang, menjaga operasional tetap berjalan, dan memakai data serta AI untuk mengotomatiskan pekerjaan yang memperlambat tim.",
      "hero.cta": "Lihat perjalanan saya",
      "hero.portrait": "Potret Naufal Kaffah",
      "hero.tag1": "<strong>5+</strong> tahun pengalaman",
      "hero.tag2": "<span class=\"status-dot\"></span> Membangun AI agent",
      "hero.scroll": "Gulir",

      /* About */
      "about.eyebrow": "Tentang",
      "about.text": "Halo, saya Naufal. Terima kasih sudah mampir.\n\nSaya empat tahun mengajar, lalu bekerja di sales, quality control, dan business development. Mengajar melatih saya menjelaskan sampai paham. Quality control melatih saya memeriksa detail lebih dulu. Kini saya juga membangun agent Claude Code untuk pekerjaan yang berulang.\n\nBergerak di agribisnis, FMCG, rantai pasok, atau F&B? Ceritakan apa yang memperlambat Anda. Saya akan jujur soal bisa atau tidaknya membantu, dan yang sudah saya ambil, saya selesaikan.",
      "stats.label": "Sorotan",
      "stats.years": "Tahun pengalaman kerja",
      "stats.roles": "Peran berbeda",
      "stats.projects": "Proyek portofolio",
      "stats.certs": "Sertifikasi",
      "orgs.label": "Tempat saya bekerja &amp; belajar",

      /* Journey */
      "journey.eyebrow": "Perjalanan",
      "journey.title": "Dari ruang kelas<br>ke dunia bisnis.",
      "journey.lead": "Lima peran sejak 2021. Masing-masing mengajarkan sesuatu yang masih saya pakai di tempat kerja.",
      "j1.logo": "Logo Sari Roti (PT Nippon Indosari Corpindo)",
      "j1.text": "Menjual 30+ produk per hari dan konsisten memenuhi target penjualan harian, menjaga ketersediaan produk di toko ritel, serta berkoordinasi dengan pelanggan dan tim distribusi.",
      "j1.carry": "<span>Bekal yang dibawa</span> Target · Pelanggan · Distribusi",
      "j2.logo1": "Logo Yayasan Al-Azhar",
      "j2.logo2": "Logo Perguruan Al Islamiyah Jakarta",
      "j2.role": "Guru",
      "j2.text": "Mengajar 170+ siswa di dua sekolah dengan tingkat keberhasilan target belajar tahunan 80–90%, merancang materi dan program pembelajaran, menganalisis hasil belajar untuk memperbaiki cara mengajar, serta menyusun laporan administrasi.",
      "j2.carry": "<span>Bekal yang dibawa</span> Menjelaskan · Perencanaan · Pelaporan",
      "j3.logo": "Logo Universitas Terbuka",
      "j3.date": "Agu 2022 – Agu 2026 · Jalur paralel",
      "j3.role": "Sarjana Manajemen",
      "j3.org": "Fakultas Ekonomi dan Bisnis, Universitas Terbuka",
      "j3.text": "Kuliah sambil bekerja. Anggota Divisi Medis, Mapala Universitas Terbuka.",
      "j3.carry": "<span>Bekal yang dibawa</span> Manajemen · Akuntansi · Disiplin",
      "j4.logo": "Logo Starion (PT Starion Wooin)",
      "j4.date": "Nov 2025 – Des 2025",
      "j4.text": "Memeriksa 500+ produk per hari sesuai SOP, mencatat ketidaksesuaian, dan mengoordinasikan tindakan perbaikan.",
      "j4.carry": "<span>Bekal yang dibawa</span> SOP · Inspeksi · Tindak lanjut",
      "j5.logo": "Logo Tempat Belajar",
      "j5.date": "Feb 2026 – Mei 2026",
      "j5.org": "Tempat Belajar · Magang jarak jauh",
      "j5.text": "Meriset peluang pasar, menyusun daftar prospek dan strategi kemitraan, serta menyiapkan presentasi yang persuasif.",
      "j5.carry": "<span>Bekal yang dibawa</span> Riset · Prospecting · Pitching",
      "j6.node": "Kini",
      "j6.logo": "Logo PT Citra Karsa Dinamika",
      "j6.date": "Jul 2026 – Sekarang",
      "j6.p1": "Menginput data marketing setiap bulan dan membuat dashboard visualisasi data.",
      "j6.p2": "Mengarsipkan dan mengirim dokumen marketing tepat waktu agar setiap berkas mudah dilacak, serta menangani permintaan administrasi dari tim marketing.",
      "j6.carry": "<span>Bekal yang dibawa</span> Data · Dokumen · Koordinasi",
      "j7.node": "Lanjut",
      "j7.date": "Perhentian berikutnya",
      "j7.role": "Business Development, di tim Anda.",
      "j7.text": "Saya mencari posisi Business Development atau staf, tempat semua bekal ini bisa saya pakai untuk mengembangkan bisnis dan menjaganya tetap berjalan.",
      "j7.cta": "Mari berbincang",

      /* Lab */
      "lab.eyebrow": "Lab",
      "lab.title": "AI, data &amp;<br>riset pasar.",
      "lab.lead": "Proyek tempat saya menguji sejauh mana AI dan otomasi bisa membantu pekerjaan bisnis sehari-hari. Pilih kartu untuk membaca cerita lengkapnya.",
      "lab.prev": "Proyek sebelumnya",
      "lab.next": "Proyek berikutnya",
      "works.eyebrow": "Playbook saya",
      "works.title": "Tujuh belas playbook,<br>karya saya sendiri.",
      "works.lead": "Panduan interaktif yang saya tulis dalam Bahasa Indonesia, dari marketing dan finance sampai HR dan operasi. Semuanya bisa dibuka di HP dan gratis dibaca.",
      "works.all": "Lihat semua <b class=\"works__total\">941</b> materi",
      "works.open": "Buka",
      "works.hint": "Arahkan ke sebuah buku untuk melihat isinya. Pilih untuk membuka.",
      // KARYA:MULAI (ditulis oleh playbooks/sinkron.py)
      "works.d.marketing-sales": "Dari psikologi konsumen sampai negosiasi, pipeline, dan unit economics, lengkap dengan diagnosa dan kalkulator.",
      "works.d.digital-marketing": "Untuk pemula: funnel, konten, SEO, iklan Meta, Google, dan TikTok, sampai AI dan analisis kampanye.",
      "works.d.psikologi-digital": "Psikologi dasar, ekonomi perhatian, persuasi digital, dark patterns, dan kesejahteraan digital.",
      "works.d.ai": "Dari cara kerja LLM dan istilah penting sampai prompting, AI agent, multi-agent, keamanan, dan regulasi, dengan 8 alat interaktif.",
      "works.d.data": "Data Analyst, Data Scientist, dan Data Engineer dari pemula sampai expert: SQL, Python, statistik, machine learning, dan pipeline, dengan 97 bab, 7 alat interaktif, dan file latihan.",
      "works.d.psikotes": "Persiapan tes CPNS, kedinasan, BUMN, dan perusahaan swasta: bank 5.000 soal dengan pembahasan, 5 simulasi berwaktu, Kraepelin digital, dan rencana belajar.",
      "works.d.ielts": "Jalur belajar 80 bab dari dasar bahasa Inggris sampai Writing dan Speaking IELTS, dengan 673 soal, simulasi tes berwaktu, dan 3.000 kata bersuara British.",
      "works.d.strategi": "Strategi tingkat MBA untuk Indonesia: analisis industri, posisi bersaing, platform, dan eksekusi.",
      "works.d.berpikir-kritis": "Cara berpikir konsultan: MECE, pohon masalah, bias, dan memo satu halaman, dengan kasus latihan.",
      "works.d.leader-speaker": "Public speaking dan kepemimpinan, dengan alat latihan, diagnosa, dan program praktik 90 hari.",
      "works.d.finance": "Sepuluh level dari mindset uang dan keuangan pribadi sampai valuasi, financial modeling, dan karier.",
      "works.d.makro-mikro-ekonomi": "Sepuluh level dari pasar dan harga sampai teori permainan, kebijakan moneter, krisis, dan penerapan bisnis, dengan 17 alat hitung.",
      "works.d.akuntansi-pajak": "Dari jurnal pertama sampai Brevet A dan B: SAK, laporan keuangan, PPh, PPN, dan Coretax.",
      "works.d.administrasi-bisnis": "Menjalankan usaha di Indonesia: legalitas, SOP, kas, pajak, kontrak, dan kearsipan, dengan Pusat Diagnosa.",
      "works.d.hr": "Rekrutmen, kinerja, payroll dan BPJS, hukum ketenagakerjaan, dan HR analytics, dengan Pusat Diagnosa.",
      "works.d.manajemen-operasi": "Metode perbaikan operasi dari Lean, Six Sigma, dan TOC sampai FMEA, SPC, dan supply chain.",
      "works.d.matematika-dunia-kerja": "Rumus yang benar-benar dipakai di 12 bidang pekerjaan, dengan kalkulator dan latihan.",
      "works.u.modul": "modul",
      "works.u.bab": "bab",
      "works.u.subbab": "subbab",
      "works.u.bidang": "bidang",
      "works.u.kata": "topik kata",
      "works.topics": "materi",
      // KARYA:SELESAI
      "lab.filters": "Saring proyek berdasarkan kategori",

      /* Skills */
      "skills.eyebrow": "Keahlian",
      "skills.title": "Yang saya kerjakan,<br>dalam tiga kata kerja.",
      "verb1.word": "Kembangkan",
      "verb1.i1": "Riset pasar",
      "verb1.i2": "Pemetaan mitra &amp; prospek",
      "verb1.i3": "Presentasi &amp; proposal",
      "verb1.i4": "Sales &amp; CRM",
      "verb1.i5": "Negosiasi &amp; public speaking",
      "verb2.word": "Jalankan",
      "verb2.sub": "Operasional &amp; Administrasi",
      "verb2.i1": "Input &amp; pengelolaan data",
      "verb2.i2": "Pengarsipan &amp; pengiriman dokumen",
      "verb2.i3": "Koordinasi lintas tim",
      "verb2.i4": "Pelaporan",
      "verb2.i5": "Administrasi inventaris &amp; QC",
      "verb2.i6": "Lean, Six Sigma &amp; analisis akar masalah",
      "verb3.word": "Otomatiskan",
      "verb3.sub": "Tools &amp; Teknologi",
      "verb3.i3": "Otomasi alur kerja AI &amp; prompt engineering",
      "verb3.i5": "Microsoft Office &amp; visualisasi data",
      "apps.title": "Aplikasi yang saya pakai",
      "apps.office": "Office &amp; produktivitas",
      "apps.design": "Desain &amp; video",
      "apps.ai": "Asisten &amp; agent AI",
      "apps.collab": "Kolaborasi",
      "marquee.research": "Riset Pasar",
      "marquee.dataviz": "Visualisasi Data",
      "marquee.automation": "Otomasi AI",

      /* Certifications */
      "certs.title": "Sertifikasi &amp; pelatihan",
      "cert1.title": "Akuntansi Excel — Nilai A",
      "cert2.title": "Administrasi Gudang &amp; Operasional Inventaris",
      "cert3.title": "Bootcamp Business Development",
      "cert3.date": "Feb–Mei 2026",
      "cert3.id": "Program 8 minggu",
      "cert4.title": "Webinar Public Speaking",
      "cert5.title": "Program Kemahiran Bahasa Inggris — Nilai B",
      "cert5.date": "Okt 2025",
      "cert5.id": "180 sesi",
      "languages": "<strong>Bahasa</strong> Indonesia (bahasa ibu) · Inggris (menengah) · Arab (menengah)",

      /* Contact & footer */
      "contact.eyebrow": "Kontak",
      "contact.title": "Mari tumbuh<br>bersama.",
      "contact.lead": "Terbuka untuk koneksi dan kemitraan baru, atau sekadar ngobrol.",
      "footer.motto": "Kembangkan. Jalankan. Otomatiskan.",
      "modal.close": "Tutup detail proyek"
    }
  }
};
