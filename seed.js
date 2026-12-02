
require("dotenv").config();

const db = require("./config/database");
const bcrypt = require("bcrypt");

async function buatAkun() {
    try {
        const daftarAkun = [
            {
                nama: "Aura",
                username: "aura",
                password: "281104",
                role: "siswa",
                kelas: "XI RPL C"
            },
            {
                nama: "Evi",
                username: "evi",
                password: "392815",
                role: "siswa",
                kelas: "XI RPL C"
            },
            {
                nama: "Harits",
                username: "harits",
                password: "471926",
                role: "siswa",
                kelas: "XI RPL C"
            },
            {
                nama: "Rayyan",
                username: "rayyan",
                password: "583017",
                role: "siswa",
                kelas: "XI RPL C"
            },
            {
                nama: "Nasya",
                username: "nasya",
                password: "694128",
                role: "siswa",
                kelas: "XI RPL C"
            },
            {
                nama: "Jinaan",
                username: "jinaan",
                password: "715239",
                role: "siswa",
                kelas: "XI RPL C"
            },
            {
                nama: "Alifia",
                username: "alifia",
                password: "826340",
                role: "petugas",
                kelas: null
            }
        ];

        for (const akun of daftarAkun) {
            const passwordHash = await bcrypt.hash(akun.password, 10);

            await db.execute(
                `INSERT INTO users (nama, username, password, role, kelas)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                    nama = VALUES(nama),
                    password = VALUES(password),
                    role = VALUES(role),
                    kelas = VALUES(kelas)`,
                [
                    akun.nama,
                    akun.username,
                    passwordHash,
                    akun.role,
                    akun.kelas
                ]
            );
        }

        console.log("7 akun berhasil dibuat atau diperbarui!");
    } catch (error) {
        console.error("Gagal membuat akun:", error);
    } finally {
        await db.end();
    }
}

buatAkun();
