import { Router } from "express";
import { prisma } from "../prisma";

const router = Router();

function monthRange(year: number, month: number) {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
}

router.get("/monthly", async (req, res) => {
  const now = new Date();
  const year = Number(req.query.year) || now.getUTCFullYear();
  const month = Number(req.query.month) || now.getUTCMonth() + 1;
  const { start, end } = monthRange(year, month);

  const transactions = await prisma.transaction.findMany({
    where: { userId: req.userId, date: { gte: start, lt: end } },
    include: { category: true },
  });

  const totalIncome = transactions.filter((t) => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "EXPENSE").reduce((sum, t) => sum + t.amount, 0);

  const byCategory = new Map<number, { categoryId: number; name: string; color: string; type: string; total: number }>();
  for (const t of transactions) {
    const key = t.categoryId;
    const existing = byCategory.get(key);
    if (existing) {
      existing.total += t.amount;
    } else {
      byCategory.set(key, {
        categoryId: t.categoryId,
        name: t.category.name,
        color: t.category.color,
        type: t.category.type,
        total: t.amount,
      });
    }
  }

  res.json({
    year,
    month,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    byCategory: Array.from(byCategory.values()).sort((a, b) => b.total - a.total),
  });
});

export default router;
