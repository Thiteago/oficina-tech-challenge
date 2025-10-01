import express from 'express'
import morgan from 'morgan'
import authRoutes from './src/modules/auth/infra/http/routes/auth.routes.js'
import vehicleRoutes from './src/modules/vehicles/presentation/routes/vehicle.routes.js'

const app = express()
const port = 3000
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/vehicles', vehicleRoutes)

app.use(morgan('dev'))

app.listen(port, () => {
  console.log(`listening on port ${port}`)
})