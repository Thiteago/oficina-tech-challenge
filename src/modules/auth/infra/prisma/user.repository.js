import prisma from "../../../../shared/infra/database/prisma.js";
import bcrypt from "bcryptjs";
import { User } from "../../domain/entities/user.entity.js";

export class UserRepository {
  async findByEmail(email) {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? new User(user) : null;
  }

  async create(data) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({ data: { ...data, password: passwordHash } });
    return new User(user);
  }

  async findById(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? new User(user) : null;
  }
}
