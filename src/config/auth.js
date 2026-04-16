const ADMIN_USER = { username: "admin", password: "admin123" };
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-admin-token";
const TOKEN_EXPIRATION = "2h";

module.exports = {
  ADMIN_USER,
  JWT_SECRET,
  TOKEN_EXPIRATION,
};
