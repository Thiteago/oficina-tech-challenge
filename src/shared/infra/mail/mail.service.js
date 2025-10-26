import { MockMailProvider } from './providers/mock-mail.provider.js'

export class MailService {
  constructor(provider = new MockMailProvider()) {
    this.provider = provider
  }

  async send({ to, subject, html, text }) {
    await this.provider.send({ to, subject, html, text })
  }
}
