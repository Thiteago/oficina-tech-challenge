/**
 * @swagger
 * tags:
 *   - name: Mechanic
 *     description: Mechanic management operations
 */

/**
 * @swagger
 * /mechanics:
 *   get:
 *     summary: Get all mechanics
 *     tags: [Mechanic]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of mechanics
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /mechanics/{id}:
 *   get:
 *     summary: Get a mechanic by ID
 *     tags: [Mechanic]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the mechanic to retrieve
 *        schema:
 *          type: string
 *     responses:
 *       200:
 *         description: A list of mechanics
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /mechanics:
 *   post:
 *     summary: Create a new mechanic
 *     tags: [Mechanic]
 *     security:
 *      - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               name:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Mechanic created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /mechanics/{id}:
 *   patch:
 *     summary: Update a mechanic by ID
 *     tags: [Mechanic]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the mechanic to update
 *        schema:
 *          type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               name:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Mechanic created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /mechanics/{id}:
 *   delete:
 *     summary: Delete a mechanic by ID
 *     tags: [Mechanic]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the mechanic to delete
 *        schema:
 *          type: string
 *     responses:
 *       204:
 *         description: Mechanic deleted successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /mechanics/{id}/restore:
 *   patch:
 *     summary: Restore a deleted mechanic by ID
 *     tags: [Mechanic]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the mechanic to delete
 *        schema:
 *          type: string
 *     responses:
 *       204:
 *         description: Mechanic restored successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */