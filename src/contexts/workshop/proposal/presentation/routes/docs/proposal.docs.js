/**
 * @swagger
 * tags:
 *   - name: Proposals
 *     description: Proposals management operations
 */

/**
 * @swagger
 * /proposals:
 *   post:
 *     summary: Create a new proposal
 *     tags: [Proposals]
 *     security:
 *      - bearerAuth: []
 *     requestBody:
 *      required: true
 *      content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             title:
 *               type: string
 *             description:
 *               type: string
 *             clientId:
 *              type: string
 *             serviceOrders:
 *               type: array
 *               items:
 *                 type: string
 *         example:
 *           title: "Title for Proposal 1"
 *           description: "Description for Proposal 1"
 *           clientId: "Client 1"
 *           services: ["Service Order 1", "Service Order 2"]
 *     responses:
 *       201:
 *         description: Proposal created successfully.
 *       400:
 *         description: Invalid data - Bad Request.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /proposals:
 *   get:
 *     summary: Get all proposals
 *     tags: [Proposals]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of proposals
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /proposals/{id}:
 *   get:
 *     summary: Get a proposal by ID
 *     tags: [Proposals]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the proposal to retrieve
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
 * /proposals/{id}:
 *   patch:
 *     summary: Update a proposal by ID
 *     tags: [Proposals]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the proposal to retrieve
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             title:
 *               type: string
 *             description:
 *               type: string
 *             clientId:
 *               type: string
 *             serviceOrders:
 *               type: array
 *               items:
 *                 type: string
 *         example:
 *           title: "Updated title"
 *           description: "Updated description"
 *           clientId: "Updated Client Id"
 *           serviceOrders: ["Updated Service Order 1", "Updated Service Order 2"]
 *     responses:
 *       200:
 *         description: A proposal object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /proposals/{id}/updateStatus:
 *   patch:
 *     summary: Update status of a proposal
 *     tags: [Proposals]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the proposal to retrieve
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
 *            status: "ACCEPTED"
 *     responses:
 *       200:
 *         description: Updated proposal object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */