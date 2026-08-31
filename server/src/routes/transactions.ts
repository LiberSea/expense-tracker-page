import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";

const router = Router();

const transactionInput = z.object({
  amount: z.number().int().positive(),
  type: z.enum(["INCOME", "EXPENSE"]),
  date: z.string().datetime().or(z.string().min(8)),
  memo: z.string().max(200).optional().nullable(),
  categoryId: z.number().int().positive(),
});

async function categoryBelongsToUser(categoryId: number, userId: number) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  return Boolean(category);
}

router.get("/", async (req, res) => {
  const { from, to, categoryId, type } = req.query;

  const where: Record<string, unknown> = { userId: req.userId };
  if (from || to) {
    where.date = {
      ...(from ? { gte: new Date(String(from)) } : {}),
      ...(to ? { lte: new Date(String(to)) } : {}),
    };
  }
  if (categoryId) where.categoryId = Number(categoryId);
  if (type === "INCOME" || type === "EXPENSE") where.type = type;

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });
  res.json(transactions);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  const transaction = await prisma.transaction.findFirst({
    where: { id, userId: req.userId },
    include: { category: true },
  });
  if (!transaction) return res.status(404).json({ error: "거래 내역을 찾을 수 없습니다." });
  res.json(transaction);
});

router.post("/", async (req, res) => {
  const parsed = transactionInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { date, categoryId, ...rest } = parsed.data;

  if (!(await categoryBelongsToUser(categoryId, req.userId!))) {
    return res.status(400).json({ error: "존재하지 않는 카테고리입니다." });
  }

  const transaction = await prisma.transaction.create({
    data: { ...rest, categoryId, date: new Date(date), userId: req.userId! },
    include: { category: true },
  });
  res.status(201).json(transaction);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  const parsed = transactionInput.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { date, categoryId, ...rest } = parsed.data;

  if (categoryId && !(await categoryBelongsToUser(categoryId, req.userId!))) {
    return res.status(400).json({ error: "존재하지 않는 카테고리입니다." });
  }

  const { count } = await prisma.transaction.updateMany({
    where: { id, userId: req.userId },
    data: { ...rest, ...(categoryId ? { categoryId } : {}), ...(date ? { date: new Date(date) } : {}) },
  });
  if (count === 0) return res.status(404).json({ error: "거래 내역을 찾을 수 없습니다." });

  const transaction = await prisma.transaction.findUnique({ where: { id }, include: { category: true } });
  res.json(transaction);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  const { count } = await prisma.transaction.deleteMany({ where: { id, userId: req.userId } });
  if (count === 0) return res.status(404).json({ error: "거래 내역을 찾을 수 없습니다." });
  res.status(204).send();
});

export default router;
