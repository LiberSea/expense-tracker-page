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

router.get("/", async (req, res) => {
  const { from, to, categoryId, type } = req.query;

  const where: Record<string, unknown> = {};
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

  const transaction = await prisma.transaction.findUnique({ where: { id }, include: { category: true } });
  if (!transaction) return res.status(404).json({ error: "거래 내역을 찾을 수 없습니다." });
  res.json(transaction);
});

router.post("/", async (req, res) => {
  const parsed = transactionInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { date, ...rest } = parsed.data;
  try {
    const transaction = await prisma.transaction.create({
      data: { ...rest, date: new Date(date) },
      include: { category: true },
    });
    res.status(201).json(transaction);
  } catch (err) {
    res.status(400).json({ error: "거래 내역을 생성할 수 없습니다." });
  }
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  const parsed = transactionInput.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const { date, ...rest } = parsed.data;
  try {
    const transaction = await prisma.transaction.update({
      where: { id },
      data: { ...rest, ...(date ? { date: new Date(date) } : {}) },
      include: { category: true },
    });
    res.json(transaction);
  } catch (err) {
    res.status(404).json({ error: "거래 내역을 찾을 수 없습니다." });
  }
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  try {
    await prisma.transaction.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    res.status(404).json({ error: "거래 내역을 찾을 수 없습니다." });
  }
});

export default router;
