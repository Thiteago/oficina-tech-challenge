import prisma from "../../../../shared/infra/database/prisma.js";

export class RefreshTokenRepository {
  async findByToken(token) {
    return await prisma.refreshToken.findUnique({ where: { token }, include: { user: true } });
  }

  async create(data) {
    return await prisma.refreshToken.create({ data });
  }
}
