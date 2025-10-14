import authRoutes from './src/modules/auth/presentation/routes/auth.routes.js';
import vehicleRoutes from './src/modules/vehicle/presentation/routes/vehicle.routes.js';
import clientRoutes from './src/modules/client/presentation/routes/client.routes.js';
import userRoutes from './src/modules/auth/presentation/routes/user.routes.js';
import resourceRoutes from './src/modules/resources/presentation/routes/resource.routes.js';
import stockTransactionRoutes from './src/modules/resources/presentation/routes/stock-transaction.routes.js';
import inventoryRoutes from './src/modules/resources/presentation/routes/inventory.routes.js';
import mechanicRoutes from './src/modules/mechanic/presentation/routes/mechanic.routes.js';
import serviceRoutes from './src/modules/services/presentation/routes/service.routes.js';
import serviceOrderRoutes from './src/modules/service_order/presentation/routes/service_order.routes.js';
import swaggerUi from 'swagger-ui-express'
import specs from './swagger.js'

export function setupRoutes(app) {
  app.use('/auth', authRoutes);
  app.use('/vehicles', vehicleRoutes);
  app.use('/clients', clientRoutes);
  app.use('/users', userRoutes);
  app.use('/resources', resourceRoutes);
  app.use('/stock-transactions', stockTransactionRoutes);
  app.use('/inventory', inventoryRoutes);
  app.use('/mechanics', mechanicRoutes);
  app.use('/services', serviceRoutes);
  app.use('/service-orders', serviceOrderRoutes);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
}