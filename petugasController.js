const db = require("../config/database");
const fs = require("fs");
const path = require("path");

//lihat daftar pengajuan siswa
async function daftarPengajuan(req, res) {
    try {
        const [rows] = await db.execute(`
            SELECT
                pengajuan.id,
                users.nama,
                users.kelas,
                pengajuan.status,
                pengajuan.updated_at
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
            ORDER BY pengajuan.updated_at DESC
        `);
        
        await db.execute(
            "INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)",
            [req.session.user.id, "lihat"]
        );

        res.json({
            message: "Daftar pengajuan berhasil diambil!",
            data: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Gagal mengambil daftar pengajuan!"
        });
    }
}

//lihat detail pengajuan siswa
async function  detailPengajuan(req, res) {
    try {
        const { id } = req.params;

        const [rows] = await db.execute(`
           SELECT
                pengajuan.*,
                users.nama,
                users.username,
                users.kelas
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
            WHERE pengajuan.id = ?
            `, [id]);

            if (rows.length === 0) {
                return res.status(404).json({
                    message: "Pengajuan tidak ditemukan!"
                });
            }

            await db.execute(
                "INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)",
                [req.session.user.id, "lihat", id]
            );

            res.json({
                message: "Detail pengajuan berhasil diambil!",
                data: rows[0]
            });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Gagal mengambil detail pengajuan!"
        });
    }
}

//ubah status n pesan pengajuan
async function ubahStatus(req, res) {
    try {
        const { id } = req.params;
        const { status, pesan_siswa, catatan_internal } = req.body;

        const pilihanStatus = [
            "belum_ditinjau",
            "perlu_komunikasi",
            "dirujuk_bk",
            "dalam_pendampingan",
            "selesai"
        ];

        if (!pilihanStatus.includes(status)) {
            return res.status(400).json({
                message: "Status tidak valid!"
            });
        }

        if (
            (pesan_siswa !== undefined && pesan_siswa !== null && typeof pesan_siswa !== "string") ||
            (catatan_internal !== undefined && catatan_internal !== null && typeof catatan_internal !== "string")
        ) {
            return res.status(400).json({
                message: "Pesan dan catatan harus berupa teks!"
            });
        }

        const [rows] = await db.execute(
            "SELECT id FROM pengajuan WHERE id = ?",
            [id]
        );

        if (rows.length === 0 ) {
            return res.status(404).json({
                message: "Pengajuan tidak ditemukan!"
            });
        }

        await db.execute(
            `UPDATE pengajuan
            SET status = ?, pesan_siswa = ?, catatan_internal = ?
            WHERE id = ?`,
            [status, pesan_siswa || null, catatan_internal || null, id]
        );

        await db.execute(
            "INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)", 
            [req.session.user.id, "ubah", id]
        );

        res.json({
            message: "Pengajuan berhasil diperbarui!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Gagal memperbarui pengajuan!"
        });
    }
}

//hitung statistik pengajuan
async function statistikPengajuan(req, res) {
    try {
        const [rows] = await db.execute(`
            SELECT
                status,
                COUNT(*) AS jumlah
            FROM pengajuan
            GROUP BY status
        `);

        res.json({
            message: "Statistik pengajuan berhasil diambil!",
            data: rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Gagal mengambil statistik pengajuan!"
        });
    }
}

// lihat riwayat act.
async function riwayatAktivitas(req, res) {
    try {
        const [rows] = await db.execute(`
            SELECT
                audit_log.id,
                users.nama,
                users.username,
                users.role,
                audit_log.aksi,
                audit_log.pengajuan_id,
                audit_log.waktu
            FROM audit_log
            JOIN users ON audit_log.user_id = users.id
            ORDER BY audit_log.waktu DESC
        `);

        res.json({
            message: "Riwayat aktivitas berhasil diambil!",
            data: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Gagal mengambil riwayat aktivitas!"
        });
    }
}


// Ekspor laporan pdf
async function eksporPDF(req, res) {
    try {
        const PDFDocument = require("pdfkit");

        const [rows] = await db.execute(`
            SELECT
                users.nama,
                users.kelas,
                pengajuan.status,
                pengajuan.updated_at
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
            ORDER BY pengajuan.updated_at DESC
        `);

        const [statistik] = await db.execute(`
            SELECT status, COUNT(*) AS jumlah
            FROM pengajuan
            GROUP BY status
        `);

        await db.execute(
            "INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)",
            [req.session.user.id, "ekspor", null]
        );

        const doc = new PDFDocument({
            size: "A4",
            margin: 45,
            bufferPages: true
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            'attachment; filename="laporan-ruangpeduli.pdf"'
        );

        doc.pipe(res);

        const lavender = "#DCD4E8";
        const rose = "#E8D2D8";
        const charcoal = "#393541";
        const gray = "#77717D";

        const statusLabel = {
            belum_ditinjau: "Belum Ditinjau",
            perlu_komunikasi: "Perlu Komunikasi",
            dirujuk_bk: "Dirujuk BK",
            dalam_pendampingan: "Dalam Pendampingan",
            selesai: "Selesai"
        };

        const formatTanggal = tanggal => {
            if (!tanggal) return "-";

            const hasil = new Date(tanggal);

            return isNaN(hasil.getTime())
                ? "-"
                : hasil.toLocaleString("id-ID");
        };

        // Judul laporan
        doc.fillColor(charcoal)
            .font("Helvetica-Bold")
            .fontSize(20)
            .text("LAPORAN RUANGPEDULI", {
                align: "center"
            });

        doc.moveDown(0.5);

        doc.font("Helvetica")
            .fontSize(10)
            .fillColor(gray)
            .text(
                "Laporan Pendataan Kondisi dan Dukungan Siswa",
                { align: "center" }
            );

        doc.moveDown(0.5);

        doc.fontSize(9).text(
            `Tanggal laporan: ${new Date().toLocaleDateString("id-ID")}`,
            { align: "center" }
        );

        doc.moveDown(2);

        // tabel statistik
        doc.fillColor(charcoal)
            .font("Helvetica-Bold")
            .fontSize(13)
            .text("A. Statistik Pengajuan");

        doc.moveDown(0.7);

        const statusUrut = [
            "belum_ditinjau",
            "perlu_komunikasi",
            "dirujuk_bk",
            "dalam_pendampingan",
            "selesai"
        ];

        const jumlahStatus = {};

        statistik.forEach(item => {
            jumlahStatus[item.status] = Number(item.jumlah);
        });

        const statX = 45;
        const statY = doc.y;
        const statCol1 = 330;
        const statCol2 = 175;
        const statRow = 25;

        statusUrut.forEach((status, index) => {
            const y = statY + index * statRow;

            doc.rect(statX, y, statCol1, statRow)
                .fillAndStroke(
                    index === 0 ? lavender : "#FFFFFF",
                    "#DCD4E8"
                );

            doc.rect(statX + statCol1, y, statCol2, statRow)
                .fillAndStroke(
                    index === 0 ? lavender : "#FFFFFF",
                    "#DCD4E8"
                );

            doc.fillColor(charcoal)
                .font(index === 0 ? "Helvetica-Bold" : "Helvetica")
                .fontSize(9)
                .text(statusLabel[status], statX + 10, y + 8);

            doc.text(
                String(jumlahStatus[status] || 0),
                statX + statCol1 + 10,
                y + 8
            );
        });

        doc.y = statY + statusUrut.length * statRow + 25;

        // Tabel daftar pengajuan
        doc.fillColor(charcoal)
            .font("Helvetica-Bold")
            .fontSize(13)
            .text("B. Daftar Pengajuan");

        doc.moveDown(0.7);

        const tableX = 45;
        const colWidths = [30, 120, 65, 115, 175];
        const headers = [
            "No.",
            "Nama",
            "Kelas",
            "Status",
            "Terakhir Diperbarui"
        ];

        const tableWidth = colWidths.reduce((a, b) => a + b, 0);
        const rowHeight = 35;

        function gambarHeader() {
            const y = doc.y;

            let x = tableX;

            headers.forEach((header, i) => {
                doc.rect(x, y, colWidths[i], rowHeight)
                    .fillAndStroke(lavender, "#BDB1CE");

                doc.fillColor(charcoal)
                    .font("Helvetica-Bold")
                    .fontSize(8)
                    .text(
                        header,
                        x + 4,
                        y + 10,
                        {
                            width: colWidths[i] - 8,
                            height: rowHeight - 8,
                            align: "center"
                        }
                    );

                x += colWidths[i];
            });

            doc.y = y + rowHeight;
        }

        function gambarBaris(item, index) {
            const y = doc.y;

            if (y + rowHeight > 755) {
                doc.addPage();
                gambarHeader();
            }

            const posisiY = doc.y;
            let x = tableX;

            const values = [
                String(index + 1),
                item.nama || "-",
                item.kelas || "-",
                statusLabel[item.status] || item.status,
                formatTanggal(item.updated_at)
            ];

            values.forEach((value, i) => {
                doc.rect(x, posisiY, colWidths[i], rowHeight)
                    .fillAndStroke(
                        index % 2 === 0 ? "#FFFFFF" : "#F8F7F9",
                        "#DCD4E8"
                    );

                doc.fillColor(charcoal)
                    .font("Helvetica")
                    .fontSize(8)
                    .text(
                        value,
                        x + 4,
                        posisiY + 8,
                        {
                            width: colWidths[i] - 8,
                            height: rowHeight - 10,
                            align: i === 0 ? "center" : "left"
                        }
                    );

                x += colWidths[i];
            });

            doc.y = posisiY + rowHeight;
        }

        gambarHeader();

        if (rows.length === 0) {
            doc.font("Helvetica")
                .fontSize(10)
                .fillColor(gray)
                .text("Belum ada pengajuan siswa.");
        } else {
            rows.forEach((item, index) => {
                gambarBaris(item, index);
            });
        }

        // Nomor hal.
        const halaman = doc.bufferedPageRange();

        for (let i = 0; i < halaman.count; i++) {
            doc.switchToPage(halaman.start + i);

            doc.font("Helvetica")
                .fontSize(8)
                .fillColor(gray)
                .text(
                    `RuangPeduli | Halaman ${i + 1} dari ${halaman.count}`,
                    45,
                    785,
                    {
                        width: tableWidth,
                        align: "center"
                    }
                );
        }

        doc.end();

    } catch (error) {
        console.error("Gagal ekspor PDF:", error);

        if (!res.headersSent) {
            res.status(500).json({
                message: "Gagal membuat laporan PDF!"
            });
        }
    }
}

// Ekspor laporan excel
async function eksporExcel(req, res) {
    try {
        const ExcelJS = require("exceljs");

        const [rows] = await db.execute(`
            SELECT
                users.nama,
                users.kelas,
                pengajuan.status,
                pengajuan.updated_at
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
            ORDER BY pengajuan.updated_at DESC
        `);

        const [statistik] = await db.execute(`
            SELECT status, COUNT(*) AS jumlah
            FROM pengajuan
            GROUP BY status
        `);

        await db.execute(
            "INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)",
            [req.session.user.id, "ekspor", null]
        );

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Laporan Pengajuan");

        sheet.mergeCells("A1:E1");
        sheet.getCell("A1").value = "LAPORAN RUANGPEDULI";
        sheet.getCell("A1").font = {
            bold: true,
            size: 16,
            color: { argb: "FF393541" }
        };
        sheet.getCell("A1").alignment = { horizontal: "center" };

        sheet.addRow([]);
        sheet.addRow(["STATISTIK PENGAJUAN"]);
        sheet.addRow(["Status", "Jumlah"]);

        const statusUrut = [
            "belum_ditinjau",
            "perlu_komunikasi",
            "dirujuk_bk",
            "dalam_pendampingan",
            "selesai"
        ];

        const statusLabel = {
            belum_ditinjau: "Belum Ditinjau",
            perlu_komunikasi: "Perlu Komunikasi",
            dirujuk_bk: "Dirujuk BK",
            dalam_pendampingan: "Dalam Pendampingan",
            selesai: "Selesai"
        };

        const jumlahStatus = {};

        statistik.forEach(item => {
            jumlahStatus[item.status] = Number(item.jumlah);
        });

        statusUrut.forEach(status => {
            sheet.addRow([
                statusLabel[status],
                jumlahStatus[status] || 0
            ]);
        });

        sheet.addRow([]);
        sheet.addRow(["DAFTAR PENGAJUAN"]);
        sheet.addRow([
            "No.",
            "Nama Siswa",
            "Kelas",
            "Status",
            "Terakhir Diperbarui"
        ]);

        rows.forEach((item, index) => {
            sheet.addRow([
                index + 1,
                item.nama,
                item.kelas,
                statusLabel[item.status] || item.status,
                item.updated_at
            ]);
        });

        sheet.columns = [
            { width: 8 },
            { width: 25 },
            { width: 15 },
            { width: 25 },
            { width: 25 }
        ];

        sheet.eachRow(row => {
            row.eachCell(cell => {
                cell.border = {
                    bottom: {
                        style: "thin",
                        color: { argb: "FFDCD4E8" }
                    }
                };
            });
        });

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            'attachment; filename="laporan-ruangpeduli.xlsx"'
        );

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error("Gagal ekspor Excel:", error);

        if (!res.headersSent) {
            res.status(500).json({
                message: "Gagal membuat laporan Excel!" 
            });
        }
    }
}

//Melihat foto pengajuan siswa untuk petugas
async function lihatFotoPengajuan(req, res) {
    try {
        const pengajuanId = req.params.id;

        const [rows] = await db.execute(
            "SELECT foto FROM pengajuan WHERE id = ?",
            [pengajuanId]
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
        console.error("Error melihat foto petugas:", error);

        res.status(500).json({
            message: "Gagal menampilkan foto!"
        });
    }
}

module.exports = {
    daftarPengajuan,
    detailPengajuan,
    ubahStatus,
    statistikPengajuan,
    riwayatAktivitas,
    eksporPDF,
    eksporExcel,
    lihatFotoPengajuan
};