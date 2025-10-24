import { ProposalValidator } from '../validators/proposal.validator.js'
import { ProposalRepository } from '../../infra/prisma/proposal.repository.js'
import { ClientRepository } from '../../../client/infra/prisma/client.repository.js';
import { ServiceOrderRepository } from '../../../service_order/infra/prisma/service_order.repository.js';

const proposalRepository = new ProposalRepository();
const clientRepository = new ClientRepository();
const serviceOrderRepository = new ServiceOrderRepository();

export class ProposalService {
  static async create(data){
    const validator = new ProposalValidator(
      data, proposalRepository, clientRepository,
      serviceOrderRepository
    );

    const errors = await validator.validateCreate();
    if(errors.length > 0) {
      return { errors };
    }

    const proposal = await proposalRepository.create(data);
    return { proposal }
  }

  static async get(id) {
    const validator = new ProposalValidator(
      {}, proposalRepository
    );

    const errors = await validator.validateGet(id);
    if(errors.length > 0){
      return { errors };
    }
    
    const proposal = await proposalRepository.findById(id)
    return { proposal };
  }

  static async list() {
    const proposals = await proposalRepository.findAll();
    console.log(proposals)
    return { proposals };
  }

  static async update(id, data){
    const validator = new ProposalValidator(
      data, proposalRepository, clientRepository,
      serviceOrderRepository
    )
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const proposal = await proposalRepository.update(id, data);
    return { proposal };
  }

  static async updateStatus(id, data){
    const validator = new ProposalValidator(
      data, proposalRepository
    )
    const errors = await validator.validateUpdateStatus(id);

    if(errors.length > 0 ) {
      return { errors };
    }
    const { status } = data;
    const proposal = await proposalRepository.update(id, {status});
    return { proposal }
  }
}