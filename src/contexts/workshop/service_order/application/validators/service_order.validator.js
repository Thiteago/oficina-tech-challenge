import { validStatuses, finishedStatuses } from "../../domain/constants/service_order.constants.js";

export class ServiceOrderValidator {
  constructor(data, serviceOrderRepository, serviceRepository, mechanicRepository, vehicleRepository, clientRepository, inventoryRepository) {
    this.data = data;
    this.serviceOrderRepository = serviceOrderRepository;
    this.serviceRepository = serviceRepository;
    this.mechanicRepository = mechanicRepository;
    this.vehicleRepository = vehicleRepository;
    this.clientRepository = clientRepository;
    this.inventoryRepository = inventoryRepository;
    this.errors = [];
  }

  async validateCreatePresence(){
    const { services, status, description, 
            createdAt, deletedAt, updatedAt,
            proposalId, vehicleId
          } = this.data;

    if(!services && (!Array.isArray(services) || services.length === 0)){
      this.errors.push('services deve ser um array não vazio.');
    }else if(!services){
      this.errors.push('services é obrigatório e deve ser um array não vazio.');
    }

    if(status){
      this.errors.push('Não é possível definir o status ao criar uma ordem de serviço, atualize a ordem após a criação para alterar o status.');
    }

    if (!description || typeof description !== 'string' || description.trim() === '') {
      this.errors.push('description é obrigatório e deve ser uma string não vazia.');
    }

    if (createdAt || updatedAt || deletedAt) {
      let fieldNames = [];
      if (createdAt) fieldNames.push('createdAt');
      if (updatedAt) fieldNames.push('updatedAt');
      if (deletedAt) fieldNames.push('deletedAt');
      this.errors.push(`Não é possível definir o ${fieldNames.join(', ')} ao criar uma ordem de serviço.`);
    }

    if (proposalId) {
      this.errors.push('Não é possível definir a proposta ao criar uma ordem de serviço.');
    }

    if (!vehicleId || typeof vehicleId !== 'string' || vehicleId.trim() === '') {
      this.errors.push('vehicleId é obrigatório e deve ser uma string não vazia.');
    }

  }

  async validateUpdatePresence(){
    const { services, createdAt,
            deletedAt, updatedAt, proposalId,
            mechanicId } = this.data;

    if(proposalId){
      this.errors.push('Não é possível alterar a proposta de uma ordem de serviço.');
    }

    if(mechanicId){
      this.errors.push('Não é possível alterar o mecânico por este meio. Utilize o endpoint específico para atribuir um mecânico.');
    }

    if (createdAt || updatedAt || deletedAt) {
      let fieldNames = [];
      if (createdAt) fieldNames.push('createdAt');
      if (updatedAt) fieldNames.push('updatedAt');
      if (deletedAt) fieldNames.push('deletedAt');
      this.errors.push(`Não é possível definir o ${fieldNames.join(', ')} ao criar uma ordem de serviço.`);
    }

    if (services && (!Array.isArray(services) || services.length === 0)) {
      this.errors.push('services deve ser um array não vazio.');
    }
  }

  async validateCreate() {
    this.validateCreatePresence();
    if(this.errors.length > 0) return this.errors;

    const { services,  mechanicId, vehicleId, createProposal } = this.data;

    if(createProposal){
      if(typeof createProposal !== 'boolean'){
        this.errors.push('Informe um valor booleano para o parametro createProposal')
      }
    }

    if (mechanicId) {
      const mech = await this.mechanicRepository.findById(mechanicId);
      if (!mech) {
        this.errors.push('Mecânico não encontrado.');
      }
    }

    if(vehicleId){
      const vehicle = await this.vehicleRepository.findById(vehicleId);
      if(!vehicle){
        this.errors.push('Veículo não encontrado.');
      }
    }

    for (const serviceId of services) {
      const service = await this.serviceRepository.findById(serviceId);
      if (!service) {
        this.errors.push(`Serviço com ID ${serviceId} não encontrado.`);
      }
    }

    return this.errors;
  }

  async validateUpdate(id) {
    this.validateUpdatePresence();
    if(this.errors.length > 0) return this.errors;

    const { services, status, vehicleId } = this.data;

    if(vehicleId){
      const vehicle = await this.vehicleRepository.findById(vehicleId);
      if(!vehicle){
        this.errors.push('Veículo não encontrado.');
      }
    }

    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      this.errors.push('Ordem de serviço não encontrada');
      return this.errors;
    }

    for (const serviceId of services) {
      const service = await this.serviceRepository.findById (serviceId);
      if (!service) {
        this.errors.push(`Serviço com ID ${serviceId} não encontrado.`);
      }
    }
    
    const validStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
    if (status && !validStatuses.includes(status)) {
      this.errors.push(`Status inválido. Valores permitidos: ${validStatuses.join(', ')}.`);
    }

    return this.errors;
  }

  async validateRestore(id) {
    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      this.errors.push('Ordem de serviço não encontrada');
    } else if (!serviceOrder.deletedAt) {
      this.errors.push('Ordem de serviço não está deletada');
    }
    return this.errors;
  }

  async validateDelete(id) {
    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      this.errors.push('Ordem de serviço não encontrada');
    } else if (serviceOrder.deletedAt) {
      this.errors.push('Ordem de serviço já está deletada');
    }
    return this.errors;
  }

  async validateSetMechanic(id) {
    const { mechanicId } = this.data;

    if (!mechanicId || typeof mechanicId !== 'string' || mechanicId.trim() === '') {
      this.errors.push('mechanicId é obrigatório e deve ser uma string não vazia.');
      return this.errors;
    }

    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      this.errors.push('Ordem de serviço não encontrada');
      return this.errors;
    }

    const mechanic = await this.mechanicRepository.findById(mechanicId);
    if (!mechanic) {
      this.errors.push('Mecânico não encontrado.');
    }

    return this.errors;
  }

  async validateDefineStatus(id, status) {
    const serviceOrder = await this.serviceOrderRepository.findById(id);
    if (!serviceOrder) {
      this.errors.push('Ordem de serviço não encontrada');
      return this.errors;
    }
    
    if (!status || typeof status !== 'string' || (!validStatuses.includes(status) && !finishedStatuses.includes(status))) {
      this.errors.push(`Status inválido. Valores permitidos: ${validStatuses.join(', ')}${finishedStatuses.join(', ')}.`);
      return this.errors;
    }else if(status == serviceOrder.status){
      this.errors.push("O status informado já condiz com o status atual da ordem de serviço.");
    }else if(validStatuses.includes(status) && finishedStatuses.includes(serviceOrder.status)){
      this.errors.push("O status atual da ordem de serviço está finalizada, não é possível definir o status como pendente.");
    }else if (status === 'FINISHED') {
      this.validateResources(serviceOrder);
    }
    
    return this.errors;
  }

  async validateListByClient(clientId) {
    if (!clientId || typeof clientId !== 'string' || clientId.trim() === '') {
      this.errors.push('clientId é obrigatório e deve ser uma string não vazia.');
      return this.errors;
    }

    const client = await this.clientRepository.findById(clientId);
    if (!client) {
      this.errors.push('Cliente não encontrado.');
    }

    return this.errors;
  }

  async validateResources(serviceOrder){
    const resourceMap = {};
    for (const serviceOrderObject of serviceOrder.services) {
      for (const serviceResource of serviceOrderObject.service.serviceResources) {
        if(!resourceMap[serviceResource.resourceId]) resourceMap[serviceResource.resourceId] = 0;
        resourceMap[serviceResource.resourceId] += serviceResource.quantity;
      }
    }

    const resourceIds = Object.keys(resourceMap);
    const inventories = await this.inventoryRepository.findManyByCondition({
      where: { resourceId: { in: resourceIds } }
    })

    for(const resourceId of resourceIds) {
      const required = resourceMap[resourceId];
      const inventory = inventories.find(inv => inv.resourceId === resourceId);
      if(!inventory || inventory.quantity < required) {
        this.errors.push(
          `Recurso insuficiente em estoque: recurso ${resourceId} necessário ${required}, disponível ${inventory ? inventory.quantity : 0}.`
        );
      }
    }
  }
}