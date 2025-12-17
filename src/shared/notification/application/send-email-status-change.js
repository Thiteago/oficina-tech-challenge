import eventBus from '../../../shared/infra/mail/event-bus.js';
import { NodemailerAdapter } from '../../../shared/notification/infra/nodemailer-adapter.js';

const mailer = new NodemailerAdapter();

eventBus.on('Order:StatusUpdated', async (data) => {
  try {
    const subject = `Atualização da OS #${data.orderId}`;
    const body = `<p>Olá, o status da sua OS mudou para: <strong>${data.newStatus}</strong></p>`;

    await mailer.send(data.clientEmail, subject, body);

  } catch (error) {
    console.error('Falha ao enviar e-mail de notificação', error);
  }
});