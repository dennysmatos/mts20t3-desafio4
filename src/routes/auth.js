const express = require("express");
const jwt = require("jsonwebtoken");
const {
  ADMIN_USER,
  JWT_SECRET,
  TOKEN_EXPIRATION,
} = require("../config/auth");

const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER.username && password === ADMIN_USER.password) {
    const token = jwt.sign({ username, role: "admin" }, JWT_SECRET, {
      expiresIn: TOKEN_EXPIRATION,
    });
    return res.json({ token });
  }
  return res.status(401).json({ error: "credenciais inválidas" });
});

module.exports = router;
