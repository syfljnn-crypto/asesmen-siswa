const db = require("../config/database");
const fs = require("fs");
const path = require("path");

const pilihanStatusTinggal = [
    "bersama_orang_tua",
        "wali_keluarga",
        "kos",
        "lainnya",
        "tidak_ingin_menjawab"
];

const pilihanKondisiHunian = [
    "layak",
    "cukup",
    "perlu_perbaikan",
    "tidak_ingin_menjawab"
];

const pilihanKondisiKeluarga = [
    "tinggal_dengan_orang_tua",
    "salah_satu_orang_tua",
    "wali_keluarga",
    "lainnya",
    "tidak_ingin_menjawab"
];

//Melihat pengajuan milik siswa
async function lihatPengajuan(req,res) {
    try {
        const userId = req.session.user.id;

        const [rows] = await db.execute(
            `SELECT
                id,
                alamat,
                status_tinggal,
                kondisi_hunian,
                kondisi_keluarga,
                kendala,
                foto,
                status,
                pesan_siswa,
                updated_at
            FROM pengajuan
            WHERE user_id = ?`,
            [userId]
        );

        //Ctt kalau siswa lihat pengajuannya
        await db.execute(
            `INSERT INTO audit_log (user_id, aksi, pengajuan_id)
            VALUES (?, 'lihat', ?)`,
            [userId, rows.length > 0 ? rows[0].id : null]
        );

        res.json({
            message: "Data pengajuan berhasil diambil",
            data: rows
        });
    } catch (error) {
        console.error("Error lihat pengajuan:", error);
        res.status(500).json({
            message: "Terjadi kesalahan pada server!"
        });
    }
}

//mengirim pengajuan baru
async function tambahPengajuan(req, res) {
    try {
        const userId = req.session.user.id;

        const {
            alamat,
            status_tinggal,
            kondisi_hunian,
            kondisi_keluarga,
            kendala
        } = req.body || {};

        const foto = req.file ? req.file.filename : null;

        //validasi data wajib
        if (
            typeof alamat !== "string" ||
            !alamat.trim() ||
            !pilihanStatusTinggal.includes(status_tinggal) ||
            !pilihanKondisiHunian.includes(kondisi_hunian) ||
            !pilihanKondisiKeluarga.includes(kondisi_keluarga)
        ) {
            return res.status(400).json({
                message: "Data pengajuan belum lengkap atau tidak valid!"
            });
        }

        //cek apa siswa pernah ngajuin
        const [cek] = await db.execute(
            "SELECT id FROM pengajuan WHERE user_id = ?",
            [userId]
        );

        if (cek.length > 0) {
            return res.status(409).json({
                message: "Kamu sudah memiliki pengajuan!"
            });
        }

        //simpan pengajuan
        const [hasil] = await db.execute(
            `INSERT INTO pengajuan
            (user_id, alamat, status_tinggal, kondisi_hunian, kondisi_keluarga, kendala, foto)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                alamat.trim(),
                status_tinggal,
                kondisi_hunian,
                kondisi_keluarga,
                kendala || null,
                foto
            ]
        );

        //catat aktivitas
        await db.execute(
            `INSERT INTO audit_log (user_id, aksi, pengajuan_id)
            VALUES (?, 'ubah', ?)`,
            [userId, hasil.insertId]
        );

        res.status(201).json({
            message: "Pengajuan berhasil dikirim!"
        });
    } catch (error) {
        console.error("Error tambah pengajuan:", error);
        res.status(500).json({
            message: "Terjadi kesalahan pada server!"
        });
    }
}

//mengubah pengajuan punya siswa sndri
async function ubahPengajuan(req, res) {
    try {
        const userId = req.session.user.id;

        const {
            alamat,
            status_tinggal,
            kondisi_hunian,
            kondisi_keluarga,
            kendala
        } = req.body || {};

        //validasi data
        if (
            typeof alamat !== "string" ||
            !alamat.trim() ||
            !pilihanStatusTinggal.includes(status_tinggal) ||
            !pilihanKondisiHunian.includes(kondisi_hunian) ||
            !pilihanKondisiKeluarga.includes(kondisi_keluarga)
        ) {
            return res.status(400).json({
                message: "Data pengajuan belum lengkap atau tidak valid!"
            });
        }

        //pastikan pengajuan punya siswa sdng login
        const [cek] = await db.execute(
            "SELECT id, foto FROM pengajuan WHERE user_id = ?",
            [userId]
        );

        if (cek.length === 0) {
            return res.status(404).json({
                message: "Pengajuan belum ditemukan!"
            });
        }

        const pengajuanId = cek[0].id;
        const fotoLama = cek[0].foto;
        const fotoBaru = req.file ? req.file.filename : fotoLama;

        await db.execute(
            `UPDATE pengajuan
            SET alamat = ?,
            status_tinggal = ?,
            kondisi_hunian = ?,
            kondisi_keluarga = ?,
            kendala = ?,
            foto = ?
            WHERE id = ? AND user_id = ?`,
            [
                alamat.trim(),
                status_tinggal,
                kondisi_hunian,
                kondisi_keluarga,
                kendala || null,
                fotoBaru,
                pengajuanId,
                userId
            ]
        );

        //hapus foto lama klo diganti
        if (req.file && fotoLama) {
            const lokasiFotoLama = path.join(
                __dirname,
                "..",
                "uploads",
                path.basename(fotoLama)
            );
        
            if (fs.existsSync(lokasiFotoLama)) {
                fs.unlinkSync(lokasiFotoLama);
            }
        }

        //catat aktivitas
        await db.execute(
            `INSERT INTO audit_log (user_id, aksi, pengajuan_id)
            VALUES (?, 'ubah', ?)`,
            [userId, pengajuanId]
        );

        res.json({
            message: "Pengajuan berhasIl diperbarui!"
        });
    } catch (error) {
        console.error("Error ubah pengajuan:", error);
        res.status(500).json({
            message: "Terjadi kesalahan pada server!"
        });
    }
}

//Melihat foto pengajuan milik siswa sendiri
async function lihatFotoPengajuan(req, res) {
    try {
        const userId = req.session.user.id;

        const [rows] = await db.execute(
            "SELECT foto FROM pengajuan WHERE user_id = ?",
            [userId]
        );

        if (rows.length === 0 || !rows[0].foto) {
            return res.status(404).json({
                message: "Foto pengajuan tidak ditemukan!"
            });
        }

        const lokasiFoto = path.join(
            __dirname,
            "..",
            "uploads",
            path.basename(rows[0].foto)
        );

        if (!fs.existsSync(lokasiFoto)) {
            return res.status(404).json({
                message: "File foto tidak ditemukan!"
            });
        }

        res.sendFile(lokasiFoto);

    } catch (error) {
        console.error("Error melihat foto:", error);

        res.status(500).json({
            message: "Gagal menampilkan foto!"
        });
    }
}

module.exports = {
    lihatPengajuan,
    tambahPengajuan,
    ubahPengajuan,
    lihatFotoPengajuan
};