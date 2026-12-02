const express = require("express");
const router = express.Router();

const { cekSiswa } = require("../middleware/auth");
const upload = require("../config/upload");

const {
    lihatPengajuan,
    tambahPengajuan,
    ubahPengajuan,
    lihatFotoPengajuan
} = require("../controllers/pengajuanController");

//Cmn siswa yg bisa login
router.use(cekSiswa);

//lihat foto pengajuan siswa
router.get("/foto", lihatFotoPengajuan);

//lihat pengajuan
router.get("/", lihatPengajuan);

//tambah pengajuan
router.post("/", upload.single("foto"), tambahPengajuan);

//ubah pengajuan
router.put("/", upload.single("foto"), ubahPengajuan);

module.exports = router;