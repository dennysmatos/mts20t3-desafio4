const express = require("express");
const { requireAdmin } = require("../middleware/auth");

function createPessoasRouter({ pessoasService }) {
  const router = express.Router();

  router.post("/", requireAdmin, (req, res, next) => {
    try {
      const created = pessoasService.create(req.body);
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  });

  router.get("/", requireAdmin, (req, res) => {
    return res.json(pessoasService.list());
  });

  router.get("/:id", requireAdmin, (req, res, next) => {
    try {
      return res.json(pessoasService.getById(req.params.id));
    } catch (error) {
      return next(error);
    }
  });

  router.put("/:id", requireAdmin, (req, res, next) => {
    try {
      return res.json(pessoasService.update(req.params.id, req.body));
    } catch (error) {
      return next(error);
    }
  });

  router.delete("/:id", requireAdmin, (req, res, next) => {
    try {
      pessoasService.delete(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createPessoasRouter };
