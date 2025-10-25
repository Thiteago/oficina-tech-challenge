/**
 * @swagger
 * tags:
 *   - name: Service Orders
 *     description: Service order management operations
 */

/**
 * @swagger
 * /service-orders:
 *   post:
 *     summary: Create a new service order
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     requestBody:
 *      required: true
 *      content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             description:
 *               type: string
 *             vehicleId:
 *               type: string
 *             createProposal:
 *               type: boolean
 *             services:
 *               type: array
 *               items:
 *                 type: string
 *         example:
 *           description: "Description for Service Order 1"
 *           createProposal: True
 *           vehicleId: "Vehicle 1"
 *           services: ["Service 1", "Service 2"]
 *     responses:
 *       201:
 *         description: Service created successfully.
 *       400:
 *         description: Invalid data - Bad Request.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /service-orders:
 *   get:
 *     summary: Get all service orders
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of service orders
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /service-orders/{id}:
 *   get:
 *     summary: Get a service order by ID
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to retrieve
 *         schema:
 *           type: string
 *
 *     responses:
 *       200:
 *         description: A services object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /service-orders/{id}:
 *   patch:
 *     summary: Update a service order by ID
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to retrieve
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             description:
 *               type: string
 *             vehicleId:
 *               type: string
 *             services:
 *               type: array
 *               items:
 *                 type: string
 *         example:
 *           description: "Updated description"
 *           vehicleId: "Updated Vehicle ID"
 *           services: ["Updated Service 1", "Updated Service 2"]
 *     responses:
 *       200:
 *         description: A service object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /service-orders/{id}:
 *   delete:
 *     summary: Delete a service order by ID
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Service deleted successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /service-orders/{id}/restore:
 *   patch:
 *     summary: Restore a deleted service order by ID
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Restored service object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /service-orders/{id}/setMechanic:
 *   patch:
 *     summary: Set a mechanic for a service order by ID
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to retrieve
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *        application/json:
 *          schema:
 *            type: object
 *            properties:
 *              mechanicId:
 *                type: string
 *          example:
 *            mechanicId: "12345"
 *     responses:
 *       200:
 *         description: Updated service object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /service-orders/{id}/defineStatus:
 *   patch:
 *     summary: Define the status for a service order by ID
 *     tags: [Service Orders]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the service to retrieve
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *        application/json:
 *          schema:
 *            type: object
 *            properties:
 *              status:
 *                type: string
 *          example:
 *            status: "IN_PROGRESS"
 *     responses:
 *       200:
 *         description: Updated service object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */