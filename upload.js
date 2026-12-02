const multer = require("multer");
const path = require("path");
const fs = require("fs");

//Lokasi penyimpanan foto
const folderUpload = path.join(__dirname, "..", "uploads");

//Buat folder jika belum tersedia
if (!fs.existsSync(folderUpload)) {
    fs.mkdirSync(folderUpload, { recursive: true });
}

//Pengaturan penyimpanan
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, folderUpload);
    },

    filename: function (req, file, cb) {
        const namaFile = Date.now() + "-" + Math.round(Math.random() * 1E9);
        cb(null, namaFile + path.extname(file.originalname).toLowerCase());
    }
});

//Validasi jenis file
function fileFilter(req, file, cb) {
    const jenisFile = ["image/jpeg", "image/png"];

    if (jenisFile.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Foto harus berformat JPG, JPEG, atau PNG!"));
    }
}

//Konfigurasi multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;