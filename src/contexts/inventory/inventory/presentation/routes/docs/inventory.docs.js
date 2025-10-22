/**
 * @swagger
 * tags:
 *   - name: Inventory
 *     description: Inventory management operations
 */

/**
 * @swagger
 * /inventories:
 *   get:
 *     summary: Get all inventory items
 *     tags: [Inventory]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of inventory items
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /inventories/{id}:
 *   get:
 *     summary: Get an inventory item by ID
 *     tags: [Inventory]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        description: The ID of the inventory item to retrieve
 *        schema:
 *          type: string
 *     responses:
 *       200:
 *         description: A list of inventory items
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

