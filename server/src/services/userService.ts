import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { notFound } from "../lib/errors.js";

const SALT_ROUNDS = 10;

export function toPublicUser(user: {
  id: number;
  fullName: string;
  email: string;
  username: string;
  role: string;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
}) {
  const { id, fullName, email, username, role, phone, isActive, createdAt } = user;
  return { id, fullName, email, username, role, phone, isActive, createdAt };
}

export async function listUsers(q?: string) {
  const users = await prisma.user.findMany({
    where: q
      ? { OR: [{ fullName: { contains: q } }, { email: { contains: q } }, { username: { contains: q } }] }
      : undefined,
    orderBy: { createdAt: "desc" },
  });
  return users.map(toPublicUser);
}

export async function updateUser(
  id: number,
  data: { fullName?: string; email?: string; phone?: string; password?: string; isActive?: boolean; role?: "member" | "admin" },
) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw notFound("User not found");

  const { password, ...rest } = data;
  const updateData: Record<string, unknown> = { ...rest };
  if (password) updateData.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const updated = await prisma.user.update({ where: { id }, data: updateData });
  return toPublicUser(updated);
}
