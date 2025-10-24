import { ProposalService } from '../../application/services/proposal.service.js'

export class ProposalController {
  static async create(req, res) {
    try{
      const { errors , proposal } = await ProposalService.create(req.body);
      if(errors) return res.status(400).json({ error: errors });
      return res.status(201).json(proposal)
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async get(req, res) {
    try{
      const { errors, proposal } = await ProposalService.get(req.params.id);
      if(errors) return res.status(404).json({ error: errors });
      return res.status(200).json(proposal);
    } catch (error) {
      console.log(error)
      return res.status(500).json({ error: 'Internal server error' })
    }
  }

  static async list(req, res) {
    try{
      const { proposals } = await ProposalService.list();
      return res.status(200).json(proposals);
    }catch (error) {
      return res.status(500).json({ error: 'Internal server error'});
    }
  }
  
  static async update(req, res) {
    try {
      const { errors, proposal } = await ProposalService.update(req.params.id, req.body);
      if (errors) return res.status(400).json({ error: errors });
      return res.status(200).json(proposal);
    } catch (error) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateStatus(req, res){
    try {
      const { errors , proposal } = await ProposalService.updateStatus(req.params.id, req.body );
      if(errors) return res.status(400).json({ error: errors });
      return res.status(200).json(proposal);
    } catch (error) {
      console.log(error)
      return res.status(500).json({ error: 'Internal server error'});
    }
  }
}