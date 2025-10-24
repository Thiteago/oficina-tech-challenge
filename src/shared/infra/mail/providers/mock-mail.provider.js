export class MockMailProvider {
  async send({ to, subject, html, text }) {
    console.log('📧 [MockMail] Email enviado com sucesso:')
    console.log('--------------------------------------')
    console.log(`Para: ${to}`)
    console.log(`Assunto: ${subject}`)
    console.log(`Texto: ${text || '(sem texto)'}`)
    console.log('--------------------------------------\n')

    await new Promise(resolve => setTimeout(resolve, 100))
  }
}
