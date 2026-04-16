const { v4: uuidv4 } = require("uuid");
const { HttpError } = require("../errors/http-error");
const { validatePessoaPayload } = require("../validators/pessoa-validator");

class PessoasService {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    validatePessoaPayload(payload);
    const person = { id: uuidv4(), ...payload };
    return this.repository.create(person);
  }

  list() {
    return this.repository.findAll();
  }

  getById(id) {
    const person = this.repository.findById(id);
    if (!person) {
      throw new HttpError(404, "não encontrado");
    }
    return person;
  }

  update(id, payload) {
    const current = this.repository.findById(id);
    if (!current) {
      throw new HttpError(404, "não encontrado");
    }

    const updated = { ...current, ...payload, id };
    validatePessoaPayload(updated, { partial: true });
    return this.repository.update(id, updated);
  }

  delete(id) {
    const deleted = this.repository.delete(id);
    if (!deleted) {
      throw new HttpError(404, "não encontrado");
    }
  }
}

module.exports = { PessoasService };
