function cekLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Silahkan login terlebih dahulu!"
        });
    }

    next();
}

function cekPetugas(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Silahkan login terlebih dahulu!"
        });
    }

    if (req.session.user.role !== "petugas") {
        return res.status(403).json({
            message: "Akses khusus petugas!"
        });
    }

    next();
}

function cekSiswa(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Silahkan login terlebih dahulu!"
        });
    }

    if (req.session.user.role !== "siswa") {
        return res.status(403).json({
            message: "Akses khusus siswa!"
        });
    }
    next();
}

module.exports = {
    cekLogin,
    cekPetugas,
    cekSiswa
};