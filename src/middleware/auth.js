const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "dev-secret-admin-token";

function requireAdmin(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const match = authHeader.match(/^Bearer (.+)$/i);
  if (!match)
    return res
      .status(401)
      .json({ error: "cabeçalho de autorização ausente ou inválido" });
  const token = match[1];
  try {
    const payload = jwt.verify(token, SECRET);
    if (payload.role !== "admin")
      return res.status(403).json({ error: "proibido" });
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "token inválido" });
  }
}

module.exports = { requireAdmin };
