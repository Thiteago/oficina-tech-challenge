import eventBus from '../../../shared/infra/mail/event-bus.js';
import { NodemailerAdapter } from '../../../shared/notification/infra/nodemailer-adapter.js';

const mailer = new NodemailerAdapter();

eventBus.on('Proposal:Created', async (data) => {
  try {
    const subject = `Nova proposta criada: ${data.proposalTitle}`;
    const body = `<p>Olá ${data.clientName}, sua proposta "${data.proposalTitle}" foi criada com sucesso.</p>`;

    await mailer.send(data.clientEmail, subject, body);

  } catch (error) {
    console.error('Falha ao enviar e-mail de notificação', error);
  }
});