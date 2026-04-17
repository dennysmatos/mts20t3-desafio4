const { HttpError } = require("../errors/http-error");

const PERSON_TYPES = ["fisica", "juridica"];

function normalizeDocument(value) {
  return value.replace(/\D/g, "");
}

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

function hasAllDigitsEqual(value) {
  return /^(\d)\1+$/.test(value);
}

function calculateCpfCheckDigit(value, factor) {
  let total = 0;

  for (const digit of value) {
    total += Number(digit) * factor;
    factor -= 1;
  }

  const remainder = total % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

function calculateCnpjCheckDigit(value, factors) {
  const total = value.split("").reduce((sum, digit, index) => {
    return sum + Number(digit) * factors[index];
  }, 0);

  const remainder = total % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

function validateCpf(value) {
  const cpf = normalizeDocument(value);

  if (cpf.length !== 11 || hasAllDigitsEqual(cpf)) {
    throw new HttpError(400, "cpf inválido");
  }

  const firstDigit = calculateCpfCheckDigit(cpf.slice(0, 9), 10);
  const secondDigit = calculateCpfCheckDigit(cpf.slice(0, 10), 11);

  if (cpf !== `${cpf.slice(0, 9)}${firstDigit}${secondDigit}`) {
    throw new HttpError(400, "cpf inválido");
  }
}

function validateCnpj(value) {
  const cnpj = normalizeDocument(value);

  if (cnpj.length !== 14 || hasAllDigitsEqual(cnpj)) {
    throw new HttpError(400, "cnpj inválido");
  }

  const firstBase = cnpj.slice(0, 12);
  const secondBase = cnpj.slice(0, 13);
  const firstDigit = calculateCnpjCheckDigit(firstBase, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const secondDigit = calculateCnpjCheckDigit(secondBase, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

  if (cnpj !== `${firstBase}${firstDigit}${secondDigit}`) {
    throw new HttpError(400, "cnpj inválido");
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
      validateCpf(payload.cpf);
    }
    if (payload.cnpj !== undefined) {
      throw new HttpError(400, "cnpj não deve ser informado para pessoa física");
    }
  }

  if (payload.tipo === "juridica") {
    if (!partial || payload.cnpj !== undefined) {
      validateRequiredString(payload.cnpj, "cnpj");
      validateCnpj(payload.cnpj);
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
