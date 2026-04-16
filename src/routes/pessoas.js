const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// In-memory store for demo purposes
const pessoas = new Map();

// Person model examples:
// { id, tipo: 'fisica' | 'juridica', nome, cpf, cnpj, email, telefone }

// Create
router.post("/", requireAdmin, (req, res) => {
  const data = req.body;
  if (!data || !data.tipo || !["fisica", "juridica"].includes(data.tipo)) {
    return res.status(400).json({ error: "tipo de pessoa inválido" });
  }
  const id = uuidv4();
  const person = { id, ...data };
  pessoas.set(id, person);
  res.status(201).json(person);
});

// Read all
router.get("/", requireAdmin, (req, res) => {
  const all = Array.from(pessoas.values());
  res.json(all);
});

// Read one
router.get("/:id", requireAdmin, (req, res) => {
  const p = pessoas.get(req.params.id);
  if (!p) return res.status(404).json({ error: "não encontrado" });
  res.json(p);
});

// Update
router.put("/:id", requireAdmin, (req, res) => {
  if (!pessoas.has(req.params.id))
    return res.status(404).json({ error: "não encontrado" });
  const updated = {
    ...pessoas.get(req.params.id),
    ...req.body,
    id: req.params.id,
  };
  pessoas.set(req.params.id, updated);
  res.json(updated);
});

// Delete
router.delete("/:id", requireAdmin, (req, res) => {
  if (!pessoas.has(req.params.id))
    return res.status(404).json({ error: "não encontrado" });
  pessoas.delete(req.params.id);
  res.status(204).send();
});

module.exports = router;
