const PDFDcocument = require("pdfkit");
const db = require("../config/database");
const bcrypt = require("bcrypt");

//Proses Login
async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Username dan password wajib diisi!"
            });
        }

        const [users] = await db.execute(
            `SELECT id, nama, username, password, role, kelas FROM users WHERE username = ?`,[username]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Username atau password salah!"
            });
        }

        const user = users[0];

        const passwordCocok = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordCocok) {
            return res.status(401).json({
                message: "Username atau password salah!"
            });
        }

        req.session.user = {
            id: user.id,
            nama: user.nama,
            username: user.username,
            role: user.role,
            kelas: user.kelas
        };

        // console.log("Session setelah login:", req.session.user);

        await db.execute(
            "INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)",
            [user.id, "login"]
        );

        res.json({
            message: "Login berhasil!",
            user: req.session.user
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Terjadi kesalahan pada server!"
        });
    }
}

//proses register
async function register(req, res) {
    try{
        const{
            nama, username, kelas, password, konfirmasiPassword
        } = req.body;

        //validasi semua kolom
        if (!nama || !username || !kelas || !password || !konfirmasiPassword) {
            return res.status(400).json({
                message: "Semua kolom wajib diisi!"
            });
        }

        //validasi pw angka min 6 digit
        if (!/^\d{6,}$/.test(password)) {
            return res.status(400).json({
                message: "Password harus berupa angka minimal 6 digit!"
            });
        }

        //validasi konfirm pw
        if (password !== konfirmasiPassword) {
            return res.status(400).json({
                message: "Password tidak cocok!"
            });
        }

        // cek username udh dipakai/blm
        const [users] = await db.execute(
            "SELECT id FROM users WHERE username = ?",
            [username]
        );

        if (users.length > 0) {
            return res.status(409).json({
                message: "Username sudah digunakan!"
            });
        }

        //hash pw
        const passwordHash = await bcrypt.hash(password, 10);

        //simpan akun new
        await db.execute(
            `INSERT INTO users (nama, username, password, role, kelas)
            VALUES (?, ?, ?, ?, ?)`,
            [nama, username, passwordHash, "siswa", kelas]
        );

        return res.status(201).json({
            message: "Registrasi berhasil! Silahkan login."
        });
    } catch (error) {
        console.error(error);

        //antisipasi username yg terdaftar bersamaan
        if (error.code === "ER_DUP_ENTRY"){
            return res.status(409).json({
                message: "Username sudah digunakan!"
            });
        }
        return res.status(500).json({
            message: "Terjadi kesalahan pada server!"
        });
    }
}

//Proses log out
function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "gagal logout!"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "logout berhasil!"
        });
    });
}

function lihatUser(req, res) {
    console.log("Session user:", req.session.user);

    res.json({
        user: req.session.user || null
    });
}

module.exports = {
    login,
    logout,
    lihatUser,
    register
};