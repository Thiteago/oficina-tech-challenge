import pino from 'pino'
import morgan from 'morgan'
import express from 'express'
import pinoHttp from 'pino-http'
import { setupRoutes } from './routes.js'
import { loadListeners } from './src/shared/infra/mail/listeners-mails.js'

const app = express()
const port = 3000
const logger = pino()

loadListeners()

app.use(express.json())
app.use(pinoHttp({ logger }))
setupRoutes(app)

app.use(morgan('dev'))

app.listen(port, () => {
  console.log(`listening on port ${port}`)
  console.log(`API docs available at http://localhost:${port}/api-docs`)
})