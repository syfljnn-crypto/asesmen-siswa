
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    // Ambil nilai dari input
    const nama = document.getElementById("nama").value.trim();
    const username = document.getElementById("username").value.trim();
    const kelas = document.getElementById("kelas").value.trim();
    const password = document.getElementById("password").value;
    const konfirmasiPassword = document.getElementById("konfirmasiPassword").value;

    // Validasi password
    if (!/^\d{6,}$/.test(password)) {
        alert("Password harus berupa angka minimal 6 digit!");
        return;
    }

    // Validasi konfirmasi password
    if (password !== konfirmasiPassword) {
        alert("Konfirmasi password tidak cocok!");
        return;
    }

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nama,
                username,
                kelas,
                password,
                konfirmasiPassword
            })
        });

        const hasil = await response.json();

        if (!response.ok) {
            alert(hasil.message);
            return;
        }

        alert(hasil.message);

        // Kembali ke halaman login
        window.location.href = "/";

    } catch (error) {
        console.error("Error register:", error);
        alert("Tidak dapat terhubung ke server!");
    }
});
