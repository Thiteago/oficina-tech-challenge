/**
 * @swagger
 * tags:
 *   - name: Vehicles
 *     description: Vehicle management operations
 */

/**
 * @swagger
 * /vehicles:
 *   post:
 *     summary: Create a new vehicle
 *     tags: [Vehicles]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       201:
 *         description: Vehicle created successfully.
 *       400:
 *         description: Invalid data - Bad Request.
 *       500:
 *         description: Internal server error.
*/

/**
 * @swagger
 * /vehicles/{id}:
 *   get:
 *     summary: Get vehicle by ID
 *     tags: [Vehicles]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *     responses:
 *       200:
 *         description: Vehicle data has found successfuly.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: Vehicle not found.
 *       500:
 *         description: Internal server error.
*/

/**
 * @swagger
 * /vehicles:
 *   get:
 *     summary: List all vehicles
 *     tags: [Vehicles]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vehicles retrieved successfully.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       500:
 *         description: Internal server error.
*/

/**
 * @swagger
 * /vehicles/{id}:
 *   patch:
 *     summary: Update vehicle by ID
 *     tags: [Vehicles]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        schema:
 *          type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               make:
 *                 type: string
 *               model:
 *                 type: string
 *               year:
 *                 type: integer
 *               vin:
 *                 type: string
 *               licensePlate:
 *                 type: string
 *               clientId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Vehicle updated successfully.
 *       400:
 *         description: Invalid data - Bad Request.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: Vehicle not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /vehicles/{id}:
 *   delete:
 *     summary: Soft delete vehicle by ID
 *     tags: [Vehicles]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        schema:
 *          type: string
 *     responses:
 *       204:
 *         description: Vehicle deleted successfully (soft delete).
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: Vehicle not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /vehicles/{id}/restore:
 *   patch:
 *     summary: Restore a soft-deleted vehicle by ID
 *     tags: [Vehicles]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        schema:
 *          type: string
 *     responses:
 *       200:
 *         description: Vehicle restored successfully.
 *       400:
 *         description: Vehicle is already active.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: Vehicle not found.
 *       500:
 *         description: Internal server error.
 */