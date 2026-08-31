import express from "express";
import cors from "cors";
import categoriesRouter from "./routes/categories";
import transactionsRouter from "./routes/transactions";
import summaryRouter from "./routes/summary";

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/categories", categoriesRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/summary", summaryRouter);

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
