const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Credenciais de admin em memória. Em produção, use uma store segura.
const ADMIN_USER = { username: "admin", password: "admin123" };
const SECRET = process.env.JWT_SECRET || "dev-secret-admin-token";
const TOKEN_EXP = "2h";

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER.username && password === ADMIN_USER.password) {
    const token = jwt.sign({ username, role: "admin" }, SECRET, {
      expiresIn: TOKEN_EXP,
    });
    return res.json({ token });
  }
  return res.status(401).json({ error: "credenciais inválidas" });
});

module.exports = router;
