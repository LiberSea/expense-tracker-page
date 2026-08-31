import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaultCategories = [
  { name: "급여", type: "INCOME" as const, color: "#22c55e" },
  { name: "용돈", type: "INCOME" as const, color: "#84cc16" },
  { name: "기타수입", type: "INCOME" as const, color: "#10b981" },
  { name: "식비", type: "EXPENSE" as const, color: "#ef4444" },
  { name: "교통", type: "EXPENSE" as const, color: "#f97316" },
  { name: "주거/공과금", type: "EXPENSE" as const, color: "#eab308" },
  { name: "쇼핑", type: "EXPENSE" as const, color: "#ec4899" },
  { name: "문화/여가", type: "EXPENSE" as const, color: "#8b5cf6" },
  { name: "의료/건강", type: "EXPENSE" as const, color: "#06b6d4" },
  { name: "기타지출", type: "EXPENSE" as const, color: "#64748b" },
];

async function main() {
  for (const category of defaultCategories) {
    await prisma.category.upsert({
      where: { name_type: { name: category.name, type: category.type } },
      update: {},
      create: category,
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
