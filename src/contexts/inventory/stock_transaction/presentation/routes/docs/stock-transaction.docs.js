/**
 * @swagger
 * tags:
 *   - name: Stock Transactions
 *     description: Stock transaction management operations
 */

/**
 * @swagger
 * /stock-transactions:
 *   post:
 *     summary: Create a new stock transaction
 *     tags: [Stock Transactions]
 *     security:
 *      - bearerAuth: []
 *     requestBody:
 *      required: true
 *      content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             items:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   resourceId:
 *                     type: string
 *                   quantity:
 *                     type: integer
 *                   type:
 *                     type: string
 *                     enum: [IN, OUT]
 *         example:
 *           items:
 *             - resourceId: "12345678-1234-1234-1234-123456789101"
 *               quantity: 4
 *               type: "OUT"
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
 * /stock-transactions:
 *   get:
 *     summary: Get all stock transactions
 *     tags: [Stock Transactions]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of stock transactions.
 *       401:
 *         description: Unauthorized - Invalid token.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /stock-transactions/{id}:
 *   get:
 *     summary: Get a stock transaction by ID
 *     tags: [Stock Transactions]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the stock transaction to retrieve.
 *        schema:
 *          type: string
 *     responses:
 *       200:
 *         description: A stock transaction.
 *       401:
 *         description: Unauthorized - Invalid token.
 *       404:
 *         description: Stock transaction not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /stock-transactions/{id}:
 *   delete:
 *     summary: Delete a stock transaction by ID
 *     tags: [Stock Transactions]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the stock transaction to delete.
 *        schema:
 *          type: string
 *     responses:
 *       204:
 *         description: Stock transaction deleted successfully.
 *       401:
 *         description: Unauthorized - Invalid token.
 *       404:
 *         description: Stock transaction not found.
 *       500:
 *         description: Internal server error.
 */