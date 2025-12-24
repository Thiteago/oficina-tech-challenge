import prisma from "../../../../../shared/infra/database/prisma.js";
import { ServiceOrderRepository } from "../../../service_order/infra/prisma/service_order.repository.js";
import { Proposal } from "../../domain/entities/proposal.entity.js";
import  eventBus from '../../../../../shared/infra/mail/event-bus.js';

export class ProposalRepository {
  async create(data) {
    const serviceOrderRepository = new ServiceOrderRepository();

    let totalAmount = 0;
    let clientId;

    const { serviceOrders } = data;

    for (const serviceOrderId of serviceOrders) {
      const order = await serviceOrderRepository.findById(serviceOrderId);
      clientId = order.vehicle.clientId;
      totalAmount += order.services.reduce((acc, s) => acc + (s.service?.price || 0), 0);
    }

    const proposal = await prisma.proposal.create({
      data: {
        title: data.title,
        description: data.description,
        totalAmount,
        client: {
          connect: { id: clientId }
        },
        serviceOrders: {
          connect: serviceOrders.map(id => ({ id }))
        }
      },
      include: {
        client: {
          include: {
            user: true,
          },
        },
        serviceOrders: true
      },
    });

    if(proposal.client.user.email){
      eventBus.emit('Proposal:Created', {
        clientName: proposal.client.user.name,
        clientEmail: proposal.client.user.email,
        proposalTitle: proposal.title,
        occurredAt: proposal.createdAt,
      });
    }

    return new Proposal(proposal);
  }

  async createByCondition(condition){
    return new Proposal(await prisma.proposal.create({ data: condition }))
  }

  async findById(id){
    const proposal = await prisma.proposal.findUnique({
      where: { id },
      include: {
        client: true,
        serviceOrders: true
      }
    })
    return proposal ? new Proposal(proposal) : null;
  }

  async findAll() {
    const proposals = await prisma.proposal.findMany({
      include: {
        client: true,
        serviceOrders: true
      }
    })
    return proposals.map(proposal => new Proposal(proposal)) || [];
  }

  async update(id, data) {
    if (data.serviceOrders) {
      const currentProposal = await prisma.proposal.findUnique({
        where: { id },
        include: { serviceOrders: true },
      });

      const currentServiceOrdersIds = currentProposal.serviceOrders.map(so => so.id);
      const newServiceOrdersIds = data.serviceOrders;

      const serviceOrdersToAdd = newServiceOrdersIds.filter(id => !currentServiceOrdersIds.includes(id));
      const serviceOrdersToRemove = currentServiceOrdersIds.filter(id => !newServiceOrdersIds.includes(id));

      if (serviceOrdersToAdd.length > 0) {
        await prisma.proposal.update({
          where: { id },
          data: {
            serviceOrders: {
              connect: serviceOrdersToAdd.map(serviceOrderId => ({ id: serviceOrderId })),
            },
          },
        });
      }

      if (serviceOrdersToRemove.length > 0) {
        await prisma.proposal.update({
          where: { id },
          data: {
            serviceOrders: {
              disconnect: serviceOrdersToRemove.map(serviceOrderId => ({ id: serviceOrderId })),
            },
          },
        });
      }


      delete data.serviceOrders;
    }

    const proposal = await prisma.proposal.update({
      where: { id },
      data,
      include: { serviceOrders: true, client: true },
    });

    return new Proposal(proposal);
  }
}
