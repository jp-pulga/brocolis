# <img src="brocolator.svg" width="28" alt=""> Brocolator

[English](README.md) · [简体中文](README.zh.md) · [हिन्दी](README.hi.md) · [Español](README.es.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [اردو](README.ur.md)

Dalam gim arena ini, pejuang brokoli Brocolator melindungi kebun dari gelombang hama. Senjata menembak otomatis. Bergeraklah, kumpulkan biji (XP dan uang), lalu tingkatkan kemampuan pahlawan di antara gelombang.

## Bagaimana cara bermain

Bukalah `index.html` di browser. Tidak perlu memasang apa-apa.

Bahasa standar adalah bahasa Inggris. Pilih salah satu dari sepuluh bahasa di menu awal. Preferensi disimpan di `brocolator-idioma`. Pilih hero dan kemudian lokasi penyebaran. **Acak** menghindari kejadian terakhir. Anda juga bisa memilih Horta, Clareira, Frost, Autumn atau Lunar Forest. Pilihan itu berlaku untuk pertandingan dan pengulangan. Dengan membuka kembali pilihan lokasi, standar kembali menjadi Random.

- **Gerak:** WASD atau tombol panah · **Jeda:** Esc · **Suara:** M (menghidupkan dan mematikan semuanya)
- **Volume:** musik dan efek memiliki volume terpisah, di layar pause dan tombol **Suara** dari layar awal (dihemat di browser)
- **Pada ponsel atau tablet:** Tarik jari Anda ke arena; di mana jari Anda miring, itu akan menjadi pusat noda. Itu berjalan berdiri dan berbaring. Button di pojok atas akan mengaktifkan suara dan berhenti.
- 15 gelombang. Yang terakhir memiliki **Ratu Ulat**Jika waktunya berakhir dia akan marah.
- Setelah menang Anda bisa berhenti **Berjalan di mode infinite**, dan setiap kemenangan melepaskan tingkat berikutnya dari **Bahaya**.
- Pada akhir setiap gelombang, semua yang tersisa di tanah (biji dan tomat) terbang ke Brocolator.
- Di antara gelombang: pilih peningkatan per level yang diperoleh dan beli senjata dan barang di **Pertanian**.

## Gelombang

Kampung ini memiliki 15 gelombang. Setiap spesies mendapatkan kehidupan dan kerusakan per gelombang sesuai dengan tabel `PRAGAS` di `src/jogo.js`. Fair menunjukkan gelombang berikutnya. Permainan ini menundi pertandingan pada awal pertandingan dan mempertahankan hasil dengan bertukar penawaran.

| Bahaya | Kehidupan dan kerusakan tambahan | Kabar baru yang terakumulasi dari tingkat ini |
| --- | --- | --- |
| 0 | 0% | Kulit, Lawak, Lesma, Kamba, Waspa dan Ratu di Gelombang 15 |
| 1 | 0% | Perawat di 7 dan Casulo di 12 |
| 2 | 0% | Elite atau horde di gelombang 9 |
| 3 | 12% | # Seekor kupu-kupu di 10 |
| 4 | 26% | Anak perempuan di 3, Casulo di 5, dan Mariposa di 7. Pertemuan di gelombang 7, 10 dan 13 |
| 5 | 40% | Dua Ratu di Gelombang 15 |

Anak muda menyembuhkan satu penyakit biasa yang terluka sekaligus. Casulo melepaskan dua kutu saat mati, dengan mematuhi batas global. Mariposa mempercepat hama biasa yang dekat dengan 30 persen. Aura yang terlampau tidak akan cepat.

- **Herd** Tiga serangan kutu dalam urutan yang disusun, tanpa berulang. Perbatasan meninggalkan jalan keluar yang luas, Pinza meninggalkan dua jalan keluar yang berlawanan dan Tiga Front meninggalkan tiga jalan masuk.
- **Elite** Fase kedua dimulai dengan 60 persen hidup atau setelah 25 detik pertempuran, yang datang pertama. Lesma Gigant menukarkan panggilan dari lesma dengan sumur gosma, Beso Armor menembak dua kali dan Grillo Jumper mengikat dua lompatan. Hidup cukup untuk maju. Menembak elite menjamin item legendaris tanpa penali di akhir gelombang.
- **Peningkatan** peningkatan tingkat dan Tanah Abang meningkatkan atribut ini. Setiap titik menghasilkan satu biji dan XP di akhir gelombang. Setelah pembayaran, Hasil Panen meningkat 5 persen, melingkarkan keuntungan ke atas selama kampanye.
- **Mode tak terbatas** umur hama biasa meningkat 18% per gelombang. Ratu kembali setiap lima gelombang dengan 1.560 kehidupan tambahan basis per kembali. Herd dan elit tetap terhadapi dengan Perkosa 2 atau lebih tinggi. Panen terus membayar tanpa pertumbuhan otomatis.

## Pertanian

Di antara gelombang Brocolator keluar dari arena dan menuju pameran, layar sendiri: empat penawaran (tiga untuk Mascate) di atas, barang dan senjata mereka di kotak di bawah, atribut dan set di kolom di sebelah kanan, dan di sudut, tombol untuk pergi ke gelombang berikutnya. Berpegang pada senjata Anda membuka **Gabungkan** e **Menjual**Menerangi sesuatu menunjukkan apa yang dia lakukan.

- **Mengikat:** penawaran yang tertutup tidak keluar ketika Anda menukar barang dan kembali pada pameran berikutnya.
- **Bersama:** dua senjata yang sama level melihat satu, level atas (hingga IV), dan melepaskan ruang. Dengan ruang penuh, membeli senjata yang sama dengan yang Anda miliki di satu jam.
- **Jual:** kembali 35% dari harga dasar senjata. Mascate mendapatkan kembali apa yang dia bayar untuk senjata yang dibeli. Tak bisa dijual yang terakhir.
- **Rare** (Cara, Rare, Legendary): berlaku untuk barang, peningkatan tingkat dan tingkat senjata yang ditawarkan (I sampai IV). Kemungkinan untuk mendapatkan sesuatu yang lebih baik meningkat dengan gelombang dan keberuntungan (`chancesRaridade`). Kejar-kejaran memperbanyak efek dan harga barang-barang atribut.
- Dengan naik level Anda bisa **bertukar opsi** membayar biji.

## Konten

- **Senjata (maks. 6)** Pea Shooter, Lumpia Karut, Pepper Panas (tembus), Pabrik Popcorn (kipas), Napas bawang putih (aura), Pumpkin yang Ledakan (area). Menyerang busur depan dengan setengah bonus jangkauan — Cangkul, Pupuk Tanah (busur lebar), Klub Turnip (dorongan).
- **Hama** Aphid, Caterpillar, Slog (tank), Beetle (jarak jauh), Tulang rawan (serbuan), Ratu Ulat.
- **Item atribut** 14 (semua kelangkaan) — Bis air, Sinar matahari, Penakut, Cacing Vampir, Kothak alat…
- **Struktur:** 7 item yang diletakkan di arena di awal setiap gelombang dan bekerja sendiri (tabel di bawah).
- **Barang-barang unik:** 10, masing-masing dengan aturan sendiri dan hanya satu per per mulai.

| Posisi unik | Rare | Aturan |
| --- | --- | --- |
| Tanaman Tomat | Tak biasa | Tomat jatuh tiga kali lebih dan menyembuhkan dua kali lipat |
| Klor Empat Daun | Tak biasa | +5 Kemenangan; pertukaran pertama dari setiap pameran gratis |
| Bumbu | Tak biasa | Ledakan 35% lebih besar |
| Kompos Bin | Tak biasa | Pada akhir gelombang, menghasilkan 10% dari biji yang disimpan (hingga 15) |
| Gembok tebal | Langka | Jangan mengabaikan pukulan pertama dari setiap gelombang |
| Kupon Pasar | Langka | Semua di pameran ini 12% lebih murah |
| Mahkota Tikus | Langka | Pesta yang berdekatan menyebabkan 10 kerusakan (meningkat dengan kerusakan %) |
| Cactus Needle | Langka | Setiap peluru berpori +1 hama |
| Sos Panas | Legendaris | Kritik menyebabkan ×3 bukan ×2 |
| Pertanian Cacing | Legendaris | +3% Kerusakan untuk setiap gelombang yang ditangani |

## Struktur

Setiap struktur yang dibeli mengubah satu bagian dalam arena, dipasang di sekitar pusat di awal setiap gelombang; Anda dapat memiliki beberapa dari yang sama. Mereka keluar dalam hal yang jarang, yang menggandakan kerusakan (atau penyembuhan, atau kecepatan) dan harga. Kerusakan bertambah dengan atribut **Peratusan Teknik** (Total Alat, Almanac Pertanian, peningkatan tingkat, kelas Inventor) dan tidak dengan Dano %; struktur tidak memberikan kritik atau mencuri kehidupan. Cacto Needle dan Fermento layak untuk tembakan dan ledakan mereka.

| Struktur | Apa yang Anda lakukan (Common) |
| --- | --- |
| Sunflower Turret | Menemukan biji pada hama terdekat: 4 kerusakan |
| Pepper Turret | Cacing Pepper yang Melalui 3 Serangga: 5 Kerusakan |
| Pumpkin Mortar | Tembak Kupu-kupu yang meledak: 10 kerusakan di area |
| Kentang Terkubur | Kubur sebuah tambang di dekat Brocolator setiap 7 s (hingga 5): 14 area kerusakan |
| Bees Penjaga | Penerbangan setelah hama dan besi: 4 kerusakan |
| Tumbuhan Mint | 1 orang diobati setiap 3 detik dari orang yang ada di dekatnya |
| Patch Tomato | Berhasil menelan tomat setiap 16 detik |

## Kemajuan

Progress akan di browser (`localStorage`, kunci `brocolator-progresso`): prestasi, rekor per kelas, Peril dilepaskan dan kelas terakhir yang dipilih. layar **Prestasi** menunjukkan semuanya dan memiliki tombol untuk menghapus. Hadiah tetap di atas meja `CONQUISTAS`.

| Kemenangan | Bagaimana | Bebas |
| --- | --- | --- |
| Tangan yang Tidak Berfungsi | Pegang gelombang 10. | Weeder |
| Taman Dihemat | Kekalahan Ratu Caterpillar. | Penjual |
| Pertandingan Besar | Menangkan elit. | Klub Turnip + Penembak |
| Pembunuh | mengalahkan 500 hama di seluruh jalur. | Pupuk Tanah + Komposer |
| Telur sarang | Simpan 150 biji. | Kompos Bin + Stokpiler |
| Arsenal penuh | Persiapkan 6 senjata sekaligus. | Cactus Needle + Petani Chili |
| Set yang Cocok | Persiapkan 4 senjata kelas yang sama. | Bumbu + Brancher |
| Berisiko | Menang pada Danger 1 atau lebih tinggi. | Sos Panas + Kaktus |
| Kulit tebal | Menang pada Danger 3 atau lebih tinggi. | Mahkota Tikus |
| Tidak Ada Waktu Tidur | Mencapai gelombang 20 dalam mode tak berujung. | Pertanian Cacing |
| Pohon | Merger dua senjata. | Pengendali |
| Stamina | Pelanjang gelombang 5. | Penari |
| Bumbu | Mencapai gelombang 8 sebagai Penemu. | Pembersih |
| Tanaman tunggal | Menang sebagai Penanam. | Monoculturist |
| Perhatikan | Menang sebagai Guardian. | Penakut |
| Swarm | Menang sebagai Penemu. | Penanaman lebah |
| Tawaran yang Baik | Menang sebagai Vendor. | Peddler |
| Front dingin | Menang di Frost. | Pengurus Dew |
| Badai | Menang di Clearing. | Tanda petir |
| Bulan Penuh | Menang di Moonlit Grove. | Night Owl |

## Kelas

Pilih salah satu dari 24 kelas sebelum bermain. Kelas tetap tetap sampai akhir pertandingan, bahkan dalam mode infinite. Filternya memisahkan serangan, kelangsungan hidup, ekonomi dan engeng. Profil baru dimulai dengan Jardin, Harvester, Seeder, Guardian, Catcher, dan Inventor. Pilih kunci untuk melihat tantangan. Kelas yang sudah dipilih atau terdaftar dalam rekaman versi sebelumnya masih tersedia. Jika kemajuan lama memiliki beberapa kelas, yang pertama valid dan bebas. Rekaman-rekaman lama masih terlihat. Tanpa pilihan yang tepat, permainan dimulai dengan tukang kebun.

| Kelas | Kemampuan | Batas | Senjata awal |
| --- | --- | --- | --- |
| Tukang kebun | Mencegakkan 2 HP per 20 biji yang dikumpulkan | - 10% kerusakan | Pea Shooter |
| Pemotong | Setiap hit kelima kritis | -4 maksimal HP | Pupuk Tanah |
| Penanam | Setiap empat tembakan menembak dua kali | -40 rentang | Pabrik Popcorn |
| Penjaga | Menghalangi satu pukulan setiap 12 detik | -15% kecepatan | Napas bawang putih |
| Pengumpul | Pempek dari jauh dan mendapatkan 1 HP maksimal per 40 biji yang dikumpulkan | -15% kecepatan serangan | Magnet Benih |
| Petani Chili | Penembakan kritis membakar hama di dekatnya | -3 maksimal HP | Pepper Panas |
| Penembak | 35% radius ledakan yang lebih besar | - 20% kecepatan serangan | Pumpkin yang Ledakan |
| Penemu | Mulailah dengan bunga matahari dan dapatkan 5 teknik per struktur | -25% kerusakan senjata | Coil tembaga |
| Weeder | Mencegakkan 1 HP saat memukul 3 hama dalam satu pukulan | Hanya senjata Melee | Cangkul |
| Penjual | Pembelian pertama di setiap toko adalah harga setengah | -15% kerusakan | Pea Shooter |
| Pengendali | Merger senjata memberikan kerusakan permanen +3% | Hanya 4 slot senjata | Lumpia Karut |
| Monoculturist | Senjata awal naik level di gelombang 4, 8 dan 12. +120% kecepatan serangan | Hanya senjata awal | Klub Turnip |
| Brancher | Sampai 9 senjata. Mulai dengan dua | -4% kerusakan per senjata yang dilengkapi | Pea Shooter |
| Pembersih | Hit menandai hama di dekatnya untuk mengambil setengah kerusakan | - 20% kerusakan langsung | Pisang Boomerang |
| Penakut | Tetap diam selama 1s untuk mendapatkan 6 armor dan dua radius aura | - 25% kerusakan saat bergerak | Napas bawang putih |
| Penari | Tembak ledakan bulat setiap 5 detik berjalan | Menghentikan biaya reset | Lumpia Karut |
| Penanaman lebah | Setiap struktur menghasilkan lebah yang mengejar hama | Hanya 3 slot senjata | Biji hewani |
| Komposer | Dapatkan 3 biji tambahan per 10 hama beracun | Barang-barang biaya 15% lebih | Jamur Racun |
| Stokpiler | +5% kerusakan per 20 biji yang disimpan, hingga +50% | - 20% kerusakan dasar | Pabrik Popcorn |
| Pengurus Dew | Membeku hama di dekatnya ketika terluka, sekali setiap 5 tahun | - 20% kecepatan serangan | Frost Mint |
| Kaktus | Kembalikan 3 kali lipat dari benang yang rusak saat ditembak. Mulai dengan 4 persenyawaan | Tidak ada regenerasi pasif | Kentang Kentang |
| Peddler | Pertukaran penawaran gratis pertama. Pengecer kembali dengan harga penuh pembelian | Hanya 3 penawaran sekaligus | Pisang Boomerang |
| Tanda petir | Listrik melompat ke satu hama tambahan per struktur, hingga 4 tambahan | -35% kerusakan non-eléktrik | Coil tembaga |
| Night Owl | Di bawah setengah HP, kecepatan serangan ganda dan mendapatkan 8% pencurian hidup | Penyembuhan di atas batas maksimum 60% HP | Pupuk Tanah |

The Seed Magnet adalah varian dari Peanut Tosser dan dapat digabungkan dengan itu. Bonus pengumpulan milik Catador dan tetap aktif jika menjualnya. Foice dan Porrete bisa menjadi senjata awal sebelum mereka berhasil melepaskan pembelian di pameran.

## Senjata dan set

Ada 36 senjata dan 7 set. Sebagian besar kelas memiliki enam ruang. Ketika ada senjata yang dilengkapi yang layak untuk merger, setiap undian senjata memiliki 30% kemungkinan untuk memprioritaskan salinan yang sama. Setiap senjata akan dihitung untuk semua set yang ditunjuk di pameran. Bonus dimulai dengan dua senjata dan berhenti tumbuh dengan enam. Meningkatkan tingkat senjata meningkatkan kerusakan tanpa meningkatkan jumlah bagian dari set.

| Sekelompok | Senjata | Bonus dengan 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Teknik | Biji hewani, Coil tembaga, Cacing Mesin, Tumbuhan karnivora, Kentang yang Ledakan | +10 / 20 / 30 / 40 / 50 Peratusan Teknik |
| Buah-buahan | Olive Slingshot, Senapan Mesin Lentil, Cannon Semangka, Bunga matahari, Kembang Kembang Emas, Bunga Orbit, Pupuk Tanah, Pea Shooter, Pabrik Popcorn | +6 / 12 / 18 / 24 / 30 Percepatan serangan % |
| Akar | Pisau Kayu, Hammer Kelapa, Sarung tangan duri, bawang beracun, Kentang Kentang, Cangkul, Lumpia Karut, Napas bawang putih | +1 / 2 / 3 / 4 / 5 Pakaian |
| Bumbu | Jamur Racun, Frost Mint, Ghost Pepper, Lemon listrik, bawang beracun, Anggur Vampir, Pepper Panas, Napas bawang putih | +5 / 10 / 15 / 20 / 25 % kerusakan |
| Pencoblosan | Tanduk Taman, Pisang Boomerang, Tanah Asparagus, Cacing Mesin, Lumpia Karut, Pepper Panas | +20 / 40 / 60 / 80 / 100 Jarak |
| Ledakan | Hammer Kelapa, Cannon Semangka, Tomato Launcher, Kentang yang Ledakan, Klub Turnip, Pabrik Popcorn, Pumpkin yang Ledakan | +4 / 8 / 12 / 16 / 20 Kesempatan kritis % |
| Pisau | Pisau Kayu, Tanduk Taman, Gempak Anggur, Pemotong Gunting, Tumbuhan karnivora, Bunga Orbit, Cangkul, Pupuk Tanah, Klub Turnip | +1 / 2 / 3 / 4 / 5 Mencuri nyawa % |

## Debug

Buka dengan `?debug` di URL (misalnya: `index.html?debug`). Tanpa parameter, tidak ada yang seperti itu.

- **F3** menunjukkan atau menyembunyikan panel status: FPS dan waktu frame, awal, spawn (horda/elite, kelompok berikutnya, hama hidup dan batas), entitas, pengecasan senjata, pemain dan kekuatan kelas, dan peristiwa terakhir.
- **F4** menghubungkan lapisan di dunia: hitbox, jangkauan senjata, auras, kehidupan dan nama hama dan spawn yang dijadwalkan (masing-masing memiliki kotak di panel).
- **P** membeku logika, **N** Anda akan melangkah ke depan dan **V** berganti kecepatan antara 1x, 2x, dan 0,5x.

Pilihan disimpan di browser (kunci) `brocolator-debug`). Kode ini berada di `src/debug.js`.

## Kode

Canvas 2D, tanpa dependensi atau build:

- `src/idioma.js` preferensi bahasa, teks HTML tetap dan fungsi `trad` digunakan untuk permainan.
- `src/jogo.js` aturan, gelombang, toko dan desain. Dunia digariskan pada layar kecil (1 pixel = 1 pixel sprite) dan diperluas dengan faktor keseluruhan, sehingga pixel menjadi lebih jelas.
- `src/arte.js` sprites di pixel art (grade huruf + palet Sweetie 16) dan lantai taman.
- `src/som.js` efek dan musik sintetis dengan Web Audio (keyboard) **M** berputar/putus). Ada lima jalur (tabel) `FAIXAS`) undi tanpa berulang, satu per gelombang, ditambah Ratu; di pameran musik tetap tercekik.

Fonts yang di piksel (Press Start 2P dan VT323) berasal dari Google Fonts; tanpa internet, itu jatuh ke dalam font berpasangan tunggal. Untuk menyesuaikan keseimbangan, lihat tabel `ARMAS`, `ITENS` (dengan struktur), `PRAGAS`, `CLASSES`, `CLASSES_ARMA`, `PERIGOS`, `CONQUISTAS`, perkalian langka (`MULT_*`) dan fungsi `escalaVida`, `escalaDano`, `chancesRaridade` e `atualizarSpawn`.
