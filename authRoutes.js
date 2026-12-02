const express = require("express");
const router = express.Router();

const {
    login,
    logout,
    lihatUser,
    register
} = require("../controllers/authController");

//Route login
router.post("/login", login);

//router register
router.post("/register", register);

//Route logout
router.post("/logout", logout);

router.get("/me", lihatUser);

module.exports = router;