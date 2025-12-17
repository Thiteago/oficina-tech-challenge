import nodemailer from 'nodemailer'

export class NodemailerAdapter {
  constructor() {
    this.transportPromise = this.setupTransporter()
  }

  async setupTransporter() {
    if (process.env.NODE_ENV === 'production') {
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
    }

    return nodemailer.createTransport({
      host: 'localhost',
      port: 1025,       
      secure: false,    
      ignoreTLS: true,
    })
  }

  async send(to, subject, body) {
    const transporter = await this.transportPromise

    await transporter.sendMail({
      from: '"Oficina Tech" <noreply@oficinatech.com>',
      to,
      subject,
      html: body,
    })
  }
}