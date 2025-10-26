export class ServiceValidator {
  constructor(data, serviceRepository, resourceRepository) {
    this.data = data || {};
    this.serviceRepository = serviceRepository;
    this.resourceRepository = resourceRepository;
    this.errors = [];
  }

  async validateCreatePresence(){
    const { name , description, price, resources } = this.data;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      this.errors.push('Nome é obrigatório e deve ser uma string não vazia.');
    }

    if (!description || typeof description !== 'string' || description.trim() === '') {
      this.errors.push('Descrição é obrigatória e deve ser uma string não vazia.');
    }

    if (price == null || typeof price !== 'number' || price < 0) {
      this.errors.push('Preço é obrigatório e deve ser um número não negativo.');
    }

  }

  async validateUpdatePresence(){
    const { name, description, price, createdAt, updatedAt, deletedAt, resources } = this.data;

    if (createdAt || updatedAt || deletedAt) {
      let fieldNames = [];
      if (createdAt) fieldNames.push('createdAt');
      if (updatedAt) fieldNames.push('updatedAt');
      if (deletedAt) fieldNames.push('deletedAt');
      this.errors.push(`Não é possível alterar o ${fieldNames.join(', ')} do serviço.`);
    }

    if(name && (typeof name !== 'string' || name.trim() === '')){
      this.errors.push('Nome deve ser uma string não vazia.');
    }

    if (description && (typeof description !== 'string' || description.trim() === '')) {
      this.errors.push('Descrição deve ser uma string não vazia.');
    }

    if (price != null && (typeof price !== 'number' || price < 0)) {
      this.errors.push('Preço deve ser um número não negativo.');
    }

    return this.errors;
  }

  async validateCreate() {
    this.validateCreatePresence();
    if(this.errors.length > 0) return this.errors;
    const { name, resources } = this.data;
    
    const existingService = await this.serviceRepository.findByName(name);
    if (existingService) {
      this.errors.push('Já existe um serviço com este nome.');
    }

    if (!resources || !Array.isArray(resources) || resources.length === 0) {
      this.errors.push('resources é obrigatório e deve ser um array não vazio.');
    } else {
      for (const resource of resources) {
        if(typeof resource !== 'object') {
          this.errors.push("Os itens de resources não seguem o formato esperado.");
          break;
        }
        if(resource.quantity <= 0) this.errors.push(`A quantidade do recurso ${resource.resourceId} deve ser maior que zero`);
        const searchedResource = await this.resourceRepository.findById(resource.resourceId);
        if (!searchedResource) {
          this.errors.push(`Recurso com ID ${resource.resourceId} não encontrado.`);
        }
      }
    }

    return this.errors;
  }

  async validateUpdate(id) {
    this.validateUpdatePresence();
    if(this.errors.length > 0) return this.errors;
    const { name, resources } = this.data;
    let existingService;

    const service = await this.serviceRepository.findById(id);
    if (!service) {
      this.errors.push('Serviço não encontrado');
      return this.errors;
    }

    if (name) existingService = await this.serviceRepository.findByName(name);
    if (existingService && existingService.id !== id) {
      this.errors.push('Já existe um serviço com este nome.');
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