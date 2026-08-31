import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";

const router = Router();

const categoryInput = z.object({
  name: z.string().min(1).max(50),
  type: z.enum(["INCOME", "EXPENSE"]),
  color: z.string().min(1).max(20).optional(),
});

router.get("/", async (_req, res) => {
  const categories = await prisma.category.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] });
  res.json(categories);
});

router.post("/", async (req, res) => {
  const parsed = categoryInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const category = await prisma.category.create({ data: parsed.data });
    res.status(201).json(category);
  } catch (err) {
    res.status(409).json({ error: "이미 존재하는 카테고리입니다." });
  }
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  const parsed = categoryInput.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const category = await prisma.category.update({ where: { id }, data: parsed.data });
    res.json(category);
  } catch (err) {
    res.status(404).json({ error: "카테고리를 찾을 수 없습니다." });
  }
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "잘못된 id입니다." });

  try {
    await prisma.category.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    res.status(404).json({ error: "카테고리를 찾을 수 없습니다." });
  }
});

export default router;
