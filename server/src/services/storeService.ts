import { prisma } from "../lib/prisma.js";
import { badRequest, notFound } from "../lib/errors.js";

export async function listStoreBooks() {
  return prisma.book.findMany({ orderBy: { title: "asc" } });
}

export async function checkout(userId: number, items: Array<{ bookId: number; quantity: number }>) {
  const books = await prisma.book.findMany({ where: { id: { in: items.map((i) => i.bookId) } } });
  const bookMap = new Map(books.map((b) => [b.id, b]));

  let total = 0;
  const orderItems = items.map((item) => {
    const book = bookMap.get(item.bookId);
    if (!book) throw badRequest(`Book ${item.bookId} not found`);
    const unitPrice = book.price;
    total += unitPrice * item.quantity;
    return { bookId: item.bookId, quantity: item.quantity, unitPrice };
  });

  return prisma.order.create({
    data: {
      userId,
      totalAmount: Math.round(total * 100) / 100,
      status: "pending",
      items: { create: orderItems },
    },
    include: { items: { include: { book: true } } },
  });
}

export async function listOrders() {
  return prisma.order.findMany({
    include: { items: { include: { book: true } }, user: true },
    orderBy: { orderedAt: "desc" },
  });
}

export async function updateOrderStatus(orderId: number, status: "pending" | "completed" | "cancelled") {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw notFound("Order not found");
  return prisma.order.update({ where: { id: orderId }, data: { status } });
}
