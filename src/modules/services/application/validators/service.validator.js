export class ServiceValidator {
  constructor(data, serviceRepository, resourceRepository) {
    this.data = data;
    this.serviceRepository = serviceRepository;
    this.resourceRepository = resourceRepository;
    this.errors = [];
  }

  async validateCreate() {
    if (!this.data.name || typeof this.data.name !== 'string' || this.data.name.trim() === '') {
      this.errors.push('Nome é obrigatório e deve ser uma string não vazia.');
    } else {
      const existingService = await this.serviceRepository.findByName(this.data.name);
      if (existingService) {
        this.errors.push('Já existe um serviço com este nome.');
      }
    }

    if (!this.data.description || typeof this.data.description !== 'string' || this.data.description.trim() === '') {
      this.errors.push('Descrição é obrigatória e deve ser uma string não vazia.');
    }

    if (this.data.price == null || typeof this.data.price !== 'number' || this.data.price < 0) {
      this.errors.push('Preço é obrigatório e deve ser um número não negativo.');
    }

    if (!this.data.resources || !Array.isArray(this.data.resources) || this.data.resources.length === 0) {
      this.errors.push('resources é obrigatório e deve ser um array não vazio.');
    } else {
      for (const resourceId of this.data.resources) {
        const resource = await this.resourceRepository.findById(resourceId);
        if (!resource) {
          this.errors.push(`Recurso com ID ${resourceId} não encontrado.`);
        }
      }
    }

    return this.errors;
  }

  async validateUpdate(id) {
    const { name, description, price, createdAt, updatedAt, deletedAt, resources } = this.data;

    if (createdAt || updatedAt || deletedAt) {
      this.errors.push(`Não é possível alterar o ${createdAt ? 'createdAt' : updatedAt ? 'updatedAt' : 'deletedAt'} do serviço`);
    }

    const service = await this.serviceRepository.findById(id);
    if (!service) {
      this.errors.push('Serviço não encontrado');
      return this.errors;
    }

    if (name) {
      if (typeof name !== 'string' || name.trim() === '') {
        this.errors.push('Nome deve ser uma string não vazia.');
      } else {
        const existingService = await this.serviceRepository.findByName(name);
        if (existingService && existingService.id !== id) {
          this.errors.push('Já existe um serviço com este nome.');
        }
      }
    }

    if (description && (typeof description !== 'string' || description.trim() === '')) {
      this.errors.push('Descrição deve ser uma string não vazia.');
    }

    if (price != null && (typeof price !== 'number' || price < 0)) {
      this.errors.push('Preço deve ser um número não negativo.');
    }

    if (resources) {
      if (!Array.isArray(resources) || resources.length === 0) {
        this.errors.push('resources deve ser um array não vazio.');
      } else {
        for (const resourceId of resources) {
          const resource = await this.resourceRepository.findById(resourceId);
          if (!resource) {
            this.errors.push(`Recurso com ID ${resourceId} não encontrado.`);
          }
        }
      }
    }

    return this.errors;
  }

  async validateRestore(id) {
    const service = await this.serviceRepository.findById(id);
    if (!service) {
      this.errors.push('Serviço não encontrado');
      return this.errors;
    }

    if (!service.deletedAt) {
      this.errors.push('Serviço não está deletado');
    }

    return this.errors;
  }

  async validateDelete(id) {
    const service = await this.serviceRepository.findById(id);
    if (!service) {
      this.errors.push('Serviço não encontrado');
      return this.errors;
    }

    if (service.deletedAt) {
      this.errors.push('Serviço já está deletado');
    }

    return this.errors;
  } 
}