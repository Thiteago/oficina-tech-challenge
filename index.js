import express from 'express'
import morgan from 'morgan'
import { setupRoutes } from './routes.js'
import { loadListeners } from './src/shared/infra/mail/listeners-mails.js'

const app = express()
const port = 3000

loadListeners()

app.use(express.json())
setupRoutes(app)

app.use(morgan('dev'))

app.listen(port, () => {
  console.log(`listening on port ${port}`)
  console.log(`API docs available at http://localhost:${port}/api-docs`)
})