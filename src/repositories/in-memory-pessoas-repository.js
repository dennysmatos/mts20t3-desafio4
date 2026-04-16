class InMemoryPessoasRepository {
  constructor() {
    this.items = new Map();
  }

  create(person) {
    this.items.set(person.id, person);
    return person;
  }

  findAll() {
    return Array.from(this.items.values());
  }

  findById(id) {
    return this.items.get(id) || null;
  }

  update(id, person) {
    this.items.set(id, person);
    return person;
  }

  delete(id) {
    return this.items.delete(id);
  }

  clear() {
    this.items.clear();
  }
}

module.exports = { InMemoryPessoasRepository };
