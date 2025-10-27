import { PROPOSAL_STATUS } from "../../domain/constants/proposal.constants.js";

export class ProposalValidator {
  constructor(data, proposalRepository, clientRepository, serviceOrderRepository){
    this.data = data || {};
    this.proposalRepository = proposalRepository;
    this.clientRepository = clientRepository;
    this.serviceOrderRepository = serviceOrderRepository;
    this.errors = [];
  }

  async validateBase(){
    const { title, description} = this.data;
    if (!title || typeof title !== 'string' || title.trim() === '') {
      this.errors.push('title é obrigatório e deve ser uma string não vazia.');
    }
    if (!description || typeof description !== 'string' || description.trim() === '') {
      this.errors.push('description é obrigatório e deve ser uma string não vazia.');
    }
    return this.errors;
  }

  async validateCreate(){
    this.validateBase()
    if(this.errors.length > 0) return this.errors;
    const { clientId, serviceOrders } = this.data;

    if(clientId){
      const client = await this.clientRepository.findById(clientId);
      if(!client) this.errors.push('Não existe nenhum cliente com este clientId.')
    }else{
      this.errors.push('É obrigatório informar o clientId');
    }

    if(!serviceOrders || !Array.isArray(serviceOrders) || serviceOrders.length == 0){
      this.errors.push('É obrigatório informar ao menos 1 id de ordem de serviço e em formato válido.')
    }else{
      for (const serviceOrder of serviceOrders) {
        const order = await this.serviceOrderRepository.findById(serviceOrder);
        if (!order) {
          this.errors.push(`O ID ${serviceOrder} não corresponde a nenhuma ordem de serviço.`);
        }
      }
    }

    return this.errors
  }

  async validateGet(id){
    if(id){
      const proposal = await this.proposalRepository.findById(id);
      if(!proposal) this.errors.push('O ID informado não corresponde a nenhum orçamento.')
    }else{
      this.errors.push('É obrigatório informar um ID.')
    }

    return this.errors;
  }

  async validateUpdate(id){
    const {title, description, clientId, serviceOrders } = this.data;

    if(id){
      const proposal = await this.proposalRepository.findById(id);
      if(!proposal) this.errors.push("Não existe nenhum orçamento com o ID informado");
    }else{
      this.errors.push("É obrigatório informar um ID");
    }

    if(title && (typeof title !== 'string' || title.trim() === '')){
      this.errors.push("Titulo deve ser diferente de vazio e em formato válido.")
    }

    if(description && (typeof description !== 'string' || description.trim() === '')){
      this.errors.push("Descrição deve ser diferente de vazio e em formato válido.")
    }

    if(clientId){
      const client = await this.clientRepository.findById(clientId);
      if(!client) this.errors.push('Não existe nenhum cliente com este clientId.')
    }

    if (serviceOrders) this.validateServiceOrders(serviceOrders);
    

    return this.errors;
  }

  async validateUpdateStatus(id){
    const { status } = this.data;

    if(status && !PROPOSAL_STATUS.includes(status)){
      this.errors.push("O status informado não é válido.");
    }else if(!status){
      this.errors.push("É obrigatório informar o campo status");
    }

    if(id){
      const proposal = await this.proposalRepository.findById(id);
      if(!proposal) this.errors.push("Não existe nenhum orçamento com o ID informado");
    }else{
      this.errors.push("É obrigatório informar um ID");
    }

    return this.errors;
  }

  async validateServiceOrders(serviceOrders){
    if (!Array.isArray(serviceOrders) || serviceOrders.length === 0) {
      this.errors.push('serviceOrders deve ser um array não vazio.');
    } else {
      for (const serviceOrderId of serviceOrders) {
        const serviceOrder = await this.serviceOrderRepository.findById(serviceOrderId);
        if (!serviceOrder) {
          this.errors.push(`Ordem de serviço com ID ${serviceOrderId} não encontrado.`);
        }
      }
    }
  }
}