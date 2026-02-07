import { verifyToken } from "../../../auth/jwt.service.js";
import { UserRepository } from "../../../../contexts/identity/auth/infra/prisma/user.repository.js";

const userRepository = new UserRepository()

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token missing or invalid" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyToken(token);
    const user = await userRepository.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: "Invalid user" });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error(err)
    return res.status(401).json({ error: "Invalid token" });
  }
}

export async function internalAuth(req, res, next){
  const token = req.headers['x-internal-token']

  if (token !== process.env.LAMBDA_INTERNAL_TOKEN) {
    return res.sendStatus(401)
  }

  next()
}

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};