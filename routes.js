import authRoutes from './src/contexts/identity/auth/presentation/routes/auth.routes.js';
import vehicleRoutes from './src/contexts/workshop/vehicle/presentation/routes/vehicle.routes.js';
import clientRoutes from './src/contexts/workshop/client/presentation/routes/client.routes.js';
import userRoutes from './src/contexts/identity/auth/presentation/routes/user.routes.js';
import resourceRoutes from './src/contexts/inventory/resources/presentation/routes/resource.routes.js';
import stockTransactionRoutes from './src/contexts/inventory/stock_transaction/presentation/routes/stock-transaction.routes.js';
import inventoryRoutes from './src/contexts/inventory/inventory/presentation/routes/inventory.routes.js';
import mechanicRoutes from './src/contexts/workshop/mechanic/presentation/routes/mechanic.routes.js';
import serviceRoutes from './src/contexts/workshop/services/presentation/routes/service.routes.js';
import serviceOrderRoutes from './src/contexts/workshop/service_order/presentation/routes/service_order.routes.js';
import proposalRoutes from './src/contexts/workshop/proposal/presentation/routes/proposal.routes.js'
import healthRoutes from './src/shared/infra/http/health/health.routes.js'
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
  app.use('/proposals', proposalRoutes)
  app.use('/health', healthRoutes);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
}