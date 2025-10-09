import express from 'express'
import morgan from 'morgan'
import authRoutes from './src/modules/auth/presentation/routes/auth.routes.js'
import vehicleRoutes from './src/modules/vehicle/presentation/routes/vehicle.routes.js'
import clientRoutes from './src/modules/client/presentation/routes/client.routes.js'
import userRoutes from './src/modules/auth/presentation/routes/user.routes.js'
import resourceRoutes from './src/modules/resources/presentation/routes/resource.routes.js'
import stockTransactionRoutes from './src/modules/resources/presentation/routes/stock-transaction.routes.js'
import inventoryRoutes from './src/modules/resources/presentation/routes/inventory.routes.js'
import mechanicRoutes from './src/modules/mechanic/presentation/routes/mechanic.routes.js'
import swaggerUi from 'swagger-ui-express'
import specs from './swagger.js'

const app = express()
const port = 3000
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/vehicles', vehicleRoutes)
app.use('/clients', clientRoutes)
app.use('/users', userRoutes)
app.use('/resources', resourceRoutes)
app.use('/stock-transactions', stockTransactionRoutes)
app.use('/inventories', inventoryRoutes)
app.use('/mechanics', mechanicRoutes)

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.use(morgan('dev'))

app.listen(port, () => {
  console.log(`listening on port ${port}`)
  console.log(`API docs available at http://localhost:${port}/api-docs`)
})