const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("http://localhost:3001/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message);
                return;
            }

            if (result.user.role === "siswa") {
                window.location.href = "/siswa/dashboard.html";
            } else if (result.user.role === "petugas") {
                window.location.href = "/petugas/dashboard.html";
            }
        } catch (error) {
            console.error("Login error:", error);
            alert ("Tidak dapat terhubung ke server!");
        }
    });
}

//dashboard siswa
const namaSiswa = document.getElementById("namaSiswa");

if (namaSiswa) {
    async function muatDashboard() {
        try {
            // ambil data identitas dari session
            const responseUser = await fetch("/api/auth/me", {
                credentials: "include"
            });

            const hasilUser = await responseUser.json();

            if (!responseUser.ok) {
                throw new Error(hasilUser.message);
            }

            document.getElementById("namaSiswa").textContent = hasilUser.user.nama;
            document.getElementById("namaSapaan").textContent = hasilUser.user.nama;
            document.getElementById("kelasSiswa").textContent = hasilUser.user.kelas || "-";

            //ambil data pengajuan
            const response = await fetch("/api/pengajuan", {
                credentials: "include"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message);
            }

            const data = hasil.data[0];

            if (!data) {
                document.getElementById("statusPengajuan").textContent = "Belum Mengisi Formulir";
                document.getElementById("tanggalUpdate").textContent = "-";
                document.getElementById("alamatSiswa").textContent = "Belum ada data";
                document.getElementById("statusTinggal").textContent = "-";
                document.getElementById("kondisiHunian").textContent = "-";
                document.getElementById("kondisiKeluarga").textContent = "-";
                document.getElementById("kendalaSiswa").textContent = "-";
                return;
            }

            const label = {
                belum_ditinjau: "Belum Ditinjau",
                perlu_komunikasi: "Perlu Komunikasi",
                dirujuk_bk: "Dirujuk BK",
                dalam_pendampingan: "Dalam Pendampingan",
                selesai: "Selesai",
                bersama_orang_tua: "Bersama Orang Tua",
                wali_keluarga: "Wali Keluarga",
                kos: "Kos",
                lainnya: "Lainnya",
                tidak_ingin_menjawab: "Tidak Ingin Menjawab",
                layak: "Layak",
                cukup: "Cukup",
                perlu_perbaikan: "Perlu Perbaikan",
                tinggal_dengan_orang_tua: "Tinggal dengan Orang Tua",
                salah_satu_orang_tua: "Salah Satu Orang Tua"
            };

            document.getElementById("statusPengajuan").textContent = label[data.status] || data.status;

            const tanggal = new Date(data.updated_at);
            document.getElementById("tanggalUpdate").textContent = !isNaN(tanggal.getTime()) ? tanggal.toLocaleString("id-ID") : "-";

            document.getElementById("alamatSiswa").textContent = data.alamat || "-";
            document.getElementById("statusTinggal").textContent = label[data.status_tinggal] || data.status_tinggal;

            document.getElementById("kondisiHunian").textContent = label[data.kondisi_hunian] || data.kondisi_hunian;

            document.getElementById("kondisiKeluarga").textContent = label[data.kondisi_keluarga] || data.kondisi_keluarga;

            document.getElementById("kendalaSiswa").textContent = data.kendala || "Belum ada kendala yang disampaikan.";

            document.getElementById("pesanPetugas").textContent = data.pesan_siswa || "Belum ada pesan dari petugas.";

        } catch (error) {
            console.error("Gagal memuat dashboard:", error);
            alert("Gagal memuat data dashboard. Silahkan login ulang.");
        }
    }

    muatDashboard();
}

//Logout
const btnLogout = document.getElementById("btnLogout");

if (btnLogout) {
    btnLogout.addEventListener("click", async function () {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });

            if (response.ok) {
                window.location.href = "/";
            } else {
                alert("Gagal logout!");
            }
        } catch (error) {
            console.error(error);
            alert("Tidak dapat terhubung ke server!");
        }
    });
}

const formPengajuan = document.getElementById("formPengajuan");

if (formPengajuan) {
    const alamat = document.getElementById("alamat");
    const statusTinggal = document.getElementById("status_tinggal");
    const kondisiHunian = document.getElementById("kondisi_hunian");
    const kondisiKeluarga = document.getElementById("kondisi_keluarga");
    const kendala = document.getElementById("kendala");
    const btnKirim = document.getElementById("btnKirim");

    let sudahAdaPengajuan = false;

    //ambil data pengajuan sebelumnya
    async function muatFormulir() {
        try {
            const response = await fetch("/api/pengajuan", {
                credentials: "include"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message);
            }

            const data = hasil.data[0];

            if (data) {
                sudahAdaPengajuan = true;

                alamat.value = data.alamat || "";
                statusTinggal.value = data.status_tinggal || "";
                kondisiHunian.value = data.kondisi_hunian || "";
                kondisiKeluarga.value = data.kondisi_keluarga || "";
                kendala.value = data.kendala || "" ;

                btnKirim.textContent = "Perbarui Pengajuan";
            }
        } catch (error) {
            console.error("Gagal memuat formulir:", error);
            alert("Gagal mengambil data formulir!");
        }
    }
    muatFormulir();

    //kirim / perbarui pengajuan
    formPengajuan.addEventListener("submit", async function(event) {
        event.preventDefault();
    
        //Siapkan data formulir
        const dataPengajuan = new FormData();
    
        dataPengajuan.append("alamat", alamat.value.trim());
        dataPengajuan.append("status_tinggal", statusTinggal.value);
        dataPengajuan.append("kondisi_hunian", kondisiHunian.value);
        dataPengajuan.append("kondisi_keluarga", kondisiKeluarga.value);
        dataPengajuan.append("kendala", kendala.value.trim());
    
        //Tambahkan foto jika dipilih
        const inputFoto = document.getElementById("foto");
    
        if (inputFoto && inputFoto.files.length > 0) {
            dataPengajuan.append("foto", inputFoto.files[0]);
        }
    
        const url = "/api/pengajuan";
        const method = sudahAdaPengajuan ? "PUT" : "POST";
    
        btnKirim.disabled = true;
        btnKirim.textContent = "Menyimpan...";
    
        try {
            const response = await fetch(url, {
                method: method,
                credentials: "include",
                body: dataPengajuan
            });
        
            const hasil = await response.json();
        
            if (!response.ok) {
                throw new Error(hasil.message);
            }
        
            alert(hasil.message);
            window.location.href = "/siswa/dashboard.html";
        
        } catch (error) {
            console.error("Gagal menyimpan pengajuan:", error);
        
            alert(error.message || "Gagal menyimpan pengajuan!");
        
            btnKirim.disabled = false;
            btnKirim.textContent = sudahAdaPengajuan
                ? "Perbarui Pengajuan"
                : "Kirim Pengajuan";
        }
    });
}

// DAFTAR PENGAJUAN PETUGAS
const daftarPengajuanPetugas = document.getElementById("daftarPengajuan");

if (daftarPengajuanPetugas) {

    async function muatDaftarPengajuan() {
        try {
            const response = await fetch("/api/petugas/pengajuan", {
                credentials: "include"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message);
            }

            const data = hasil.data;

            daftarPengajuanPetugas.innerHTML = "";

            if (data.length === 0) {
                daftarPengajuanPetugas.textContent = "Belum ada pengajuan siswa.";
                return;
            }

            const tabel = document.createElement("table");
            const thead = document.createElement("thead");
            const tbody = document.createElement("tbody");

            thead.innerHTML = `
                <tr>
                    <th>Nama Siswa</th>
                    <th>Kelas</th>
                    <th>Status</th>
                    <th>Terakhir Diperbarui</th>
                    <th>Aksi</th>
                </tr>
            `;

            data.forEach(function(item) {
                const baris = document.createElement("tr");

                const tanggal = new Date(item.updated_at);
                const tanggalTampil = !isNaN(tanggal.getTime()) ? tanggal.toLocaleDateString("id-ID") : "-";

                const kolomNama = document.createElement("td");
                kolomNama.textContent = item.nama;

                const kolomKelas = document.createElement("td");
                kolomKelas.textContent = item.kelas;
                            
                // Kolom status
                const kolomStatus = document.createElement("td");
                            
                const daftarStatus = {
                    belum_ditinjau: "Belum Ditinjau",
                    perlu_komunikasi: "Perlu Komunikasi",
                    dirujuk_bk: "Dirujuk BK",
                    dalam_pendampingan: "Dalam Pendampingan",
                    selesai: "Selesai"
                };
                
                kolomStatus.textContent = daftarStatus[item.status] || item.status;

                const kolomTanggal = document.createElement("td");
                kolomTanggal.textContent = tanggalTampil;

                const kolomAksi = document.createElement("td");
                const tombolDetail = document.createElement("a");

                tombolDetail.href = `/petugas/detail.html?id=${encodeURIComponent(item.id)}`;

                tombolDetail.textContent = "Lihat Detail";

                kolomAksi.appendChild(tombolDetail);

                baris.append(
                    kolomNama,
                    kolomKelas,
                    kolomStatus,
                    kolomTanggal,
                    kolomAksi
                );

                tbody.appendChild(baris);
            });

            tabel.append(thead, tbody);
            daftarPengajuanPetugas.appendChild(tabel);

        } catch (error) {
            console.error("Gagal memuat pengajuan:", error);

            daftarPengajuanPetugas.textContent =
                error.message || "Gagal mengambil data pengajuan!";
        }
    }
    muatDaftarPengajuan();
}


// DETAIL PENGAJUAN PETUGAS
const namaDetail = document.getElementById("namaDetail");

if (namaDetail) {

    async function muatDetailPengajuan() {
        try {
            // Ambil ID dari URL
            const parameterURL = new URLSearchParams(window.location.search);
            const id = parameterURL.get("id");

            if (!id) {
                throw new Error("ID pengajuan tidak ditemukan!");
            }

            // Ambil detail dari API
            const response = await fetch(`/api/petugas/pengajuan/${encodeURIComponent(id)}`, {
                credentials: "include"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message);
            }

            const data = hasil.data;

            // Isi form tindak lanjut dengan data sebelumnya
            document.getElementById("statusBaru").value = data.status || "belum_ditinjau";

            document.getElementById("pesanBaru").value = data.pesan_siswa || "";

            document.getElementById("catatanBaru").value = data.catatan_internal || "";

            // Label data
            const label = {
                belum_ditinjau: "Belum Ditinjau",
                perlu_komunikasi: "Perlu Komunikasi",
                dirujuk_bk: "Dirujuk BK",
                dalam_pendampingan: "Dalam Pendampingan",
                selesai: "Selesai",

                bersama_orang_tua: "Bersama Orang Tua",
                wali_keluarga: "Wali Keluarga",
                kos: "Kos",
                lainnya: "Lainnya",
                tidak_ingin_menjawab: "Tidak Ingin Menjawab",

                layak: "Layak",
                cukup: "Cukup",
                perlu_perbaikan: "Perlu Perbaikan",

                tinggal_dengan_orang_tua: "Tinggal dengan Orang Tua",
                salah_satu_orang_tua: "Salah Satu Orang Tua"
            };

            // Tampilkan identitas
            namaDetail.textContent = data.nama || "-";
            document.getElementById("usernameDetail").textContent = data.username || "-";
            document.getElementById("kelasDetail").textContent = data.kelas || "-";

            // Tampilkan informasi pengajuan
            document.getElementById("alamatDetail").textContent = data.alamat || "-";

            document.getElementById("tinggalDetail").textContent =
                label[data.status_tinggal] || data.status_tinggal || "-";

            document.getElementById("hunianDetail").textContent =
                label[data.kondisi_hunian] || data.kondisi_hunian || "-";

            document.getElementById("keluargaDetail").textContent =
                label[data.kondisi_keluarga] || data.kondisi_keluarga || "-";

            document.getElementById("kendalaDetail").textContent =
                data.kendala || "Tidak ada kendala yang disampaikan.";

            // Tampilkan foto pengajuan
            const fotoDetail = document.getElementById("fotoDetail");
            const tidakAdaFoto = document.getElementById("tidakAdaFoto");
                    
            fotoDetail.src = `/api/petugas/pengajuan/${encodeURIComponent(id)}/foto`;
                    
            fotoDetail.onload = function () {
                fotoDetail.hidden = false;
                tidakAdaFoto.hidden = true;
            };
            
            fotoDetail.onerror = function () {
                fotoDetail.hidden = true;
                tidakAdaFoto.hidden = false;
            };

            // Tampilkan informasi penanganan
            document.getElementById("statusDetail").textContent =
                label[data.status] || data.status || "-";

            document.getElementById("pesanDetail").textContent =
                data.pesan_siswa || "Belum ada pesan dari petugas.";

            document.getElementById("catatanDetail").textContent =
                data.catatan_internal || "Belum ada catatan internal.";

            const tanggal = new Date(data.updated_at);

            document.getElementById("tanggalDetail").textContent =
                !isNaN(tanggal.getTime())
                    ? tanggal.toLocaleString("id-ID")
                    : "-";

        } catch (error) {
            console.error("Gagal memuat detail:", error);
            alert(error.message || "Gagal mengambil detail pengajuan!");
        }
    }

    muatDetailPengajuan();
}

// FORM TINDAK LANJUT PETUGAS
const formTindakLanjut = document.getElementById("formTindakLanjut");

if (formTindakLanjut) {

    formTindakLanjut.addEventListener("submit", async function(event) {
        event.preventDefault();

        const parameterURL = new URLSearchParams(window.location.search);
        const id = parameterURL.get("id");

        const dataBaru = {
            status: document.getElementById("statusBaru").value,
            pesan_siswa: document.getElementById("pesanBaru").value.trim(),
            catatan_internal: document.getElementById("catatanBaru").value.trim()
        };

        const tombol = document.getElementById("btnSimpanTindakLanjut");

        tombol.disabled = true;
        tombol.textContent = "Menyimpan...";

        try {
            const response = await fetch(`/api/petugas/pengajuan/${encodeURIComponent(id)}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(dataBaru)
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message);
            }

            // Tampilkan notifikasi berhasil
            const notifikasi = document.createElement("div");

            notifikasi.textContent = hasil.message;
            notifikasi.className = "toast-notifikasi";

            document.body.appendChild(notifikasi);

            // Kembali ke halaman detail pengajuan setelah 1,5 detik
            setTimeout(() => {
                window.location.href = "/petugas/pengajuan.html";
            }, 1500);
        
        } catch (error) {
            console.error("Gagal memperbarui pengajuan:", error);
            alert(error.message || "Gagal menyimpan perubahan!");

            tombol.disabled = false;
            tombol.textContent = "Simpan Perubahan";
        }
    });
}

// DASHBOARD PETUGAS
if (window.location.pathname === "/petugas/dashboard.html") {

    async function muatStatistik() {
        try {
            const response = await fetch(
                "http://localhost:3001/api/petugas/statistik",
                {
                    credentials: "include"
                }
            );

            const hasil = await response.json();

            if (!response.ok) {
                alert(hasil.message || "Gagal memuat statistik!");
                return;
            }

            const statistik = {
                belum_ditinjau: 0,
                perlu_komunikasi: 0,
                dirujuk_bk: 0,
                dalam_pendampingan: 0,
                selesai: 0
            };

            hasil.data.forEach(item => {
                statistik[item.status] = Number(item.jumlah);
            });

            document.getElementById("belumDitinjau").textContent =
                statistik.belum_ditinjau;

            document.getElementById("perluKomunikasi").textContent =
                statistik.perlu_komunikasi;

            document.getElementById("dirujukBK").textContent =
                statistik.dirujuk_bk;

            document.getElementById("dalamPendampingan").textContent =
                statistik.dalam_pendampingan;

            document.getElementById("selesai").textContent =
                statistik.selesai;

        } catch (error) {
            console.error("Error statistik:", error);
            alert("Tidak dapat memuat statistik pengajuan!");
        }
    }

    muatStatistik();
}

// MENAMPILKAN AUDIT LOG
if (window.location.pathname === "/petugas/audit-log.html") {

    async function muatAuditLog() {
        const container = document.getElementById("daftarAuditLog");

        try {
            const response = await fetch( "http://localhost:3001/api/petugas/audit-log",
                { credentials: "include" }
            );

            const hasil = await response.json();

            if (!response.ok) { container.textContent = hasil.message || "Gagal memuat audit log.";
                return;
            }

            container.replaceChildren();

            if (!hasil.data || hasil.data.length === 0) {
                container.textContent = "Belum ada aktivitas.";
                return;
            }

            const table = document.createElement("table");
            const thead = document.createElement("thead");
            const headerRow = document.createElement("tr");

            const headers = [
                "No.",
                "Nama Pengguna",
                "Username",
                "Role",
                "Aktivitas",
                "ID Pengajuan",
                "Waktu"
            ];

            headers.forEach(label => { const th = document.createElement("th");
                th.textContent = label;
                headerRow.appendChild(th);
            });

            thead.appendChild(headerRow);
            table.appendChild(thead);

            const tbody = document.createElement("tbody");

            hasil.data.forEach((item, index) => {
                const tr = document.createElement("tr");

                const aktivitas = {
                    login: "Login",
                    lihat: "Melihat Data",
                    ubah: "Mengubah Data",
                    ekspor: "Ekspor Laporan"
                };

                const role = {
                    siswa: "Siswa",
                    petugas: "Petugas"
                };

                const tanggal = new Date(item.waktu);
                const waktu = isNaN(tanggal.getTime()) ? "-" : tanggal.toLocaleString("id-ID");

                const values = [
                    index + 1,
                    item.nama || "-",
                    item.username || "-",
                    role[item.role] || item.role || "-",
                    aktivitas[item.aksi] || item.aksi || "-",
                    item.pengajuan_id ?? "-",
                    waktu
                ];

                values.forEach(value => {
                    const td = document.createElement("td");
                    td.textContent = value;
                    tr.appendChild(td);
                });

                tbody.appendChild(tr);
            });

            table.appendChild(tbody);
            container.appendChild(table);

        } catch (error) {
            console.error("Gagal memuat audit log:", error);
            container.textContent = "Gagal memuat riwayat aktivitas.";
        }
    }

    muatAuditLog();
}

//Preview foto pengajuan
const inputFoto = document.getElementById("foto");
const previewFoto = document.getElementById("previewFoto");
const previewContainer = document.getElementById("previewContainer");

if (inputFoto) {
    inputFoto.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) {
            previewContainer.style.display = "none";
            previewFoto.src = "";
            return;
        }

        //Validasi jenis file
        const jenisFile = ["image/jpeg", "image/png"];

        if (!jenisFile.includes(file.type)) {
            alert("Format foto harus JPG, JPEG, atau PNG!");
            this.value = "";
            previewContainer.style.display = "none";
            return;
        }

        //Validasi ukuran maksimal 5 MB
        if (file.size > 5 * 1024 * 1024) {
            alert("Ukuran foto maksimal 5 MB!");
            this.value = "";
            previewContainer.style.display = "none";
            return;
        }

        //Tampilkan preview
        const urlFoto = URL.createObjectURL(file);

        previewFoto.src = urlFoto;
        previewContainer.style.display = "block";
    });
}