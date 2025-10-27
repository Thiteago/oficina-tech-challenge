/**
 * @swagger
 * tags:
 *   - name: Services
 *     description: Service management operations
 */

/**
 * @swagger
 * /services:
 *   post:
 *     summary: Create a new service
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Troca de óleo do fusca 93"
 *               description:
 *                 type: string
 *                 example: "Ato de realizar a troca do fusca"
 *               price:
 *                 type: number
 *                 example: 34.32
 *               resources:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     resourceId:
 *                       type: string
 *                       format: uuid
 *                       example: "2e3f42e7-2f8f-47a5-b14d-dd0664fe9173"
 *                     quantity:
 *                       type: integer
 *                       example: 1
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
 * /services:
 *   get:
 *     summary: Get all services
 *     tags: [Services]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of services
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /services/{id}:
 *   get:
 *     summary: Get a service by ID
 *     tags: [Services]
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
 * /services/{id}:
 *   patch:
 *     summary: Update a service by ID
 *     tags: [Services]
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
 *             name:
 *               type: string
 *             description:
 *               type: string
 *             price:
 *               type: number
 *             resources:
 *               type: array
 *               items:
 *                 type: string
 *         example:
 *           name: "Updated Service Name"
 *           description: "Updated description"
 *           price: 150.0
 *           resources: ["Resource 1", "Resource 3"]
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
 * /services/{id}:
 *   delete:
 *     summary: Delete a service by ID
 *     tags: [Services]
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
 * /services/{id}/restore:
 *   patch:
 *     summary: Restore a deleted service by ID
 *     tags: [Services]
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