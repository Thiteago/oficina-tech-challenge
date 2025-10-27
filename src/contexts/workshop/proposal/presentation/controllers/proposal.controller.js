import { ProposalService } from '../../application/services/proposal.service.js'
import { ProposalRepository } from '../../infra/prisma/proposal.repository.js'
import { ClientRepository } from '../../../client/infra/prisma/client.repository.js';
import { ServiceOrderRepository } from '../../../service_order/infra/prisma/service_order.repository.js';

const proposalRepository = new ProposalRepository();
const clientRepository = new ClientRepository();
const serviceOrderRepository = new ServiceOrderRepository();
const proposalService = new ProposalService(proposalRepository, clientRepository, serviceOrderRepository);

export class ProposalController {
  static async create(req, res) {
    try{
      const { errors , proposal } = await proposalService.create(req.body);
      if(errors) return res.status(400).json({ error: errors });
      return res.status(201).json(proposal)
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try{
      const { errors, proposal } = await proposalService.get(req.params.id);
      if(errors) return res.status(404).json({ error: errors });
      return res.status(200).json(proposal);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' })
    }
  }

  static async list(req, res) {
    try{
      const { proposals } = await proposalService.list();
      return res.status(200).json(proposals);
    }catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error'});
    }
  }
  
  static async update(req, res) {
    try {
      const { errors, proposal } = await proposalService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(proposal);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateStatus(req, res){
    try {
      const { errors , proposal } = await proposalService.updateStatus(req.params.id, req.body );
      if(errors) return res.status(400).json({ error: errors });
      return res.status(200).json(proposal);
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Internal server error'});
    }
  }
}