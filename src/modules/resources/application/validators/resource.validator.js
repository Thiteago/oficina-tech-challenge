export class ResourceValidator {
  constructor(data, resourceRepository) {
    this.resourceRepository = resourceRepository;
    this.data = data || {};
    this.errors = [];
  }

  async validateBase(validatePresence = true) {
    const { name, description, price } = this.data || {};

    if (validatePresence) {
      if (!name) this.errors.push("Nome é obrigatório");
      if (!description) this.errors.push("Descrição é obrigatória");
      if (price == null || price < 0) this.errors.push("Preço é inválido");
    }
    if (price && !Number.isFinite(price)) this.errors.push("Preço deve ser um número");

    if (name != undefined && name.trim() === "") {
      this.errors.push("Nome não pode ser vazio");
    }

    if (name) {
      const existingName = await this.resourceRepository.findByName(name);
      if (existingName) this.errors.push("Nome já existe");
    }

    if (description !== undefined && description.trim() === "") {
      this.errors.push("Descrição não pode ser vazia");
    }

    if(price !== undefined && (typeof price !== 'number' || price < 0)) {
      this.errors.push("Preço deve ser um número maior ou igual a zero");
    }

    return this.errors;
  }

  async validateCreate() {
    await this.validateBase(this.data);
    return this.errors;
  }

  async validateGet(id) {
    if (!id) this.errors.push("ID é obrigatório");
    return this.errors;
  }

  async validateUpdate(id) {
    await this.validateBase(false);
    const { name } = this.data || {};
    if (!id) this.errors.push("ID é obrigatório");
    if (!this.data || Object.keys(this.data).length === 0) {
      this.errors.push("Nenhum dado fornecido para atualização");
      return this.errors;
    }
    if(id){
      const resourceExists = await this.resourceRepository.findById(id);
      if (!resourceExists) this.errors.push("Recurso não existente");
    }

    if (name) {
      const existingName = await this.resourceRepository.findByName(name);
      if (existingName && existingName.id !== id) this.errors.push("Nome já existe");
    }

    return this.errors;
  };

  async validateDelete(id) {
    if (!id) this.errors.push("ID é obrigatório");
    if(id){
      const resourceExists = await this.resourceRepository.findById(id);
      if (!resourceExists) this.errors.push("Recurso não existente");
    }
    return this.errors;
  }

  async validateRestore(id) {
    if (!id) this.errors.push("ID é obrigatório");
    if(id){
      const resourceExists = await this.resourceRepository.findById(id);
      if (!resourceExists) this.errors.push("Recurso não existente");
      else if (!resourceExists.deletedAt) this.errors.push("Recurso não está deletado");
    }
    return this.errors;
  }
}