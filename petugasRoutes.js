const express = require("express");
const router = express.Router();

const { cekPetugas } = require("../middleware/auth");

const {
    daftarPengajuan,
    detailPengajuan,
    ubahStatus,
    statistikPengajuan,
    riwayatAktivitas,
    eksporPDF,
    eksporExcel,
    lihatFotoPengajuan
} = require("../controllers/petugasController");

//hanya petugas yg sdh login
router.use(cekPetugas);

//lihat foto pengajuan siswa
router.get("/pengajuan/:id/foto", lihatFotoPengajuan);

router.get("/statistik", statistikPengajuan);

router.get("/audit-log", riwayatAktivitas);

router.get("/ekspor-pdf", eksporPDF);

router.get("/ekspor-excel", eksporExcel);

//lihat daftar pengajuan
router.get("/pengajuan", daftarPengajuan);

//lihat detail pengajuan
router.get("/pengajuan/:id", detailPengajuan);

//ubah status n tindak lanjut pengajuan
router.put("/pengajuan/:id", ubahStatus);

module.exports = router;