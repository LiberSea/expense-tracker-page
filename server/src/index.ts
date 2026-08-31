import cors from "cors";
import "dotenv/config";
import express from "express";
import { requireAuth } from "./middleware/requireAuth";
import authRouter from "./routes/auth";
import categoriesRouter from "./routes/categories";
import summaryRouter from "./routes/summary";
import transactionsRouter from "./routes/transactions";

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/categories", requireAuth, categoriesRouter);
app.use("/api/transactions", requireAuth, transactionsRouter);
app.use("/api/summary", requireAuth, summaryRouter);

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
