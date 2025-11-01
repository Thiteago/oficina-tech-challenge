import { ProposalValidator } from '../validators/proposal.validator.js'

export class ProposalService {
  constructor(proposalRepository, clientRepository, serviceOrderRepository){
    this.proposalRepository = proposalRepository;
    this.clientRepository = clientRepository;
    this.serviceOrderRepository = serviceOrderRepository;
  }

  async create(data){
    try {
      const validator = new ProposalValidator(
        data, this.proposalRepository, this.clientRepository,
        this.serviceOrderRepository
      );

      const errors = await validator.validateCreate();
      if(errors.length > 0) {
        return { errors };
      }

      const proposal = await this.proposalRepository.create(data);
      return { proposal }
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async get(id) {
    try {
      const validator = new ProposalValidator(
        {}, this.proposalRepository
      );
  
      const errors = await validator.validateGet(id);
      if(errors.length > 0){
        return { errors };
      }
      
      const proposal = await this.proposalRepository.findById(id)
      return { proposal };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async list() {
    try {
      const proposals = await this.proposalRepository.findAll();
      return { proposals };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async update(id, data){
    try {
      const validator = new ProposalValidator(
        data, this.proposalRepository, this.clientRepository,
        this.serviceOrderRepository
      )
      const errors = await validator.validateUpdate(id);

      if (errors.length > 0) {
        return { errors };
      }

      const proposal = await this.proposalRepository.update(id, data);
      return { proposal };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async updateStatus(id, data){
    try{
      const validator = new ProposalValidator(
        data, this.proposalRepository
      )
      const errors = await validator.validateUpdateStatus(id);

      if(errors.length > 0 ) {
        return { errors };
      }
      const { status } = data;
      const proposal = await this.proposalRepository.update(id, {status});
      return { proposal }
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}