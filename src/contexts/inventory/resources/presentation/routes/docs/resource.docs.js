/**
 * @swagger
 * tags:
 *   - name: Resources
 *     description: Resource management operations
 */

/**
 * @swagger
 * /resources:
 *   post:
 *     summary: Create a new resource
 *     tags: [Resources]
 *     security:
 *      - bearerAuth: []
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
 *         example:
 *           name: "Resource 1"
 *           description: "Description for Resource 1"
 *           price: 100.0
 *     responses:
 *       201:
 *         description: Stock transaction created successfully.
 *       400:
 *         description: Invalid data - Bad Request.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /resources:
 *   get:
 *     summary: Get all resources
 *     tags: [Resources]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of resources
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /resources/{id}:
 *   get:
 *     summary: Get a resource by ID
 *     tags: [Resources]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the resource to retrieve
 *         schema:
 *           type: string
 *
 *     responses:
 *       200:
 *         description: A resource object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /resources/{id}:
 *   patch:
 *     summary: Update a resource by ID
 *     tags: [Resources]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the resource to retrieve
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
 *         example:
 *           name: "Updated Resource Name"
 *           description: "Updated description"
 *           price: 150.0
 *     responses:
 *       200:
 *         description: A resource object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /resources/{id}:
 *   delete:
 *     summary: Delete a resource by ID
 *     tags: [Resources]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the resource to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Resource deleted successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /resources/{id}/restore:
 *   patch:
 *     summary: Restore a deleted resource by ID
 *     tags: [Resources]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the resource to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Restored resource object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */