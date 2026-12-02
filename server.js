require("dotenv").config();

const express = require("express");
const session = require("express-session");
const db = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const pengajuanRoutes = require("./routes/pengajuanRoutes");
const petugasRoutes = require("./routes/petugasRoutes");
const path = require("path");
const { cekSiswa, cekPetugas } = require("./middleware/auth");

const app = express();
const port = 3001;

//Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

//Session
app.use(session({
    secret: process.env.SESSION_SECRET || "pendataan-siswa-secret",
    resave:false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60
    }
}));

app.get("/debug-session", (req, res) => {
    res.json({
        session: req.session.user || null
    });
});

//Routes
app.use("/api/auth", authRoutes);
app.use("/api/pengajuan", pengajuanRoutes);
app.use("/api/petugas", petugasRoutes);

//Halaman utama
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "login.html"));
});

//halaman register
app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "register.html"));
});

//Tes koneksi database
app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT 1 AS hasil");

        res.json({
            message: "Koneksi database berhasil!",
            database: "asesmen",
            hasil: rows[0].hasil
        });
    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            message: "Koneksi database gagal!"
        });
    }
});

//Halaman siswa
app.get("/siswa/dashboard.html", cekSiswa, (req, res) => {
    res.sendFile(path.join(__dirname, "views", "siswa", "dashboard.html"));
});
// app.get("/siswa/dashboard.html", cekSiswa, (req, res) => {
//     console.log("Session siswa:", req.session.user);

//     res.sendFile(path.join(__dirname, "views", "siswa", "dashboard.html"));
// });

app.get("/siswa/formulir.html", cekSiswa, (req, res) => {
    res.sendFile(path.join(__dirname, "views", "siswa", "formulir.html"));
});

//halaman petugas
app.get("/petugas/dashboard.html", cekPetugas, (req, res) => {
    res.sendFile(path.join(__dirname, "views", "petugas", "dashboard.html"));
});

app.get("/petugas/pengajuan.html", cekPetugas, (req, res) => {
    res.sendFile(path.join(__dirname, "views", "petugas", "pengajuan.html"));
});

app.get("/petugas/detail.html", cekPetugas, (req, res) => {
    res.sendFile(path.join(__dirname, "views", "petugas", "detail.html"));
});

app.get("/petugas/audit-log.html", cekPetugas, (req, res) => {
    res.sendFile(path.join(__dirname, "views", "petugas", "audit-log.html"));
});

//Menjalankan server
const server = app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
});