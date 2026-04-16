const { HttpError } = require("../errors/http-error");

const PERSON_TYPES = ["fisica", "juridica"];

function validateRequiredString(value, fieldName) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new HttpError(400, `${fieldName} é obrigatório`);
  }
}

function validateOptionalString(value, fieldName) {
  if (value !== undefined && (typeof value !== "string" || value.trim().length === 0)) {
    throw new HttpError(400, `${fieldName} inválido`);
  }
}

function validatePessoaPayload(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new HttpError(400, "corpo da requisição inválido");
  }

  if (!partial || payload.tipo !== undefined) {
    if (!PERSON_TYPES.includes(payload.tipo)) {
      throw new HttpError(400, "tipo de pessoa inválido");
    }
  }

  if (!partial || payload.nome !== undefined) {
    validateRequiredString(payload.nome, "nome");
  }

  validateOptionalString(payload.email, "email");
  validateOptionalString(payload.telefone, "telefone");

  if (payload.tipo === "fisica") {
    if (!partial || payload.cpf !== undefined) {
      validateRequiredString(payload.cpf, "cpf");
    }
    if (payload.cnpj !== undefined) {
      throw new HttpError(400, "cnpj não deve ser informado para pessoa física");
    }
  }

  if (payload.tipo === "juridica") {
    if (!partial || payload.cnpj !== undefined) {
      validateRequiredString(payload.cnpj, "cnpj");
    }
    if (payload.cpf !== undefined) {
      throw new HttpError(400, "cpf não deve ser informado para pessoa jurídica");
    }
  }
}

module.exports = {
  PERSON_TYPES,
  validatePessoaPayload,
};
