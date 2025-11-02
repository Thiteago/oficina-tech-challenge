/**
 * @swagger
 * tags:
 *   - name: User
 *     description: User and session management operations
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     tags: [User]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of users
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /users/current_user:
 *   get:
 *     summary: Get current authenticated user
 *     tags: [User]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data has found successfuly.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Internal server error.
*/

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [User]
 *     security:
 *      - bearerAuth: []
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *     responses:
 *       200:
 *         description: User data has found successfuly.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Internal server error.
*/

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Update user by ID
 *     tags: [User]
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               name:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [USER, ADMIN]
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       200:
 *         description: User updated successfully.
 *       400:
 *         description: Invalid data - Bad Request.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       500:
 *         description: Internal server error.
*/

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Deactivate user by ID
 *     tags: [User]
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *     security:
 *      - bearerAuth: []
 *     responses:
 *       204:
 *         description: User deactivated successfully.
 *       401:
 *         description: Token missing or invalid - Unauthorized.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Internal server error.
*/