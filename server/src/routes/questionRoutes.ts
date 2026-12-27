import { Router, Request, Response } from "express";
import { QUESTIONS, Question } from "../data/questions";

const router = Router();

const PUBLIC_FIELDS = [
  "id", "title", "difficulty", "description", "inputFormat",
  "outputFormat", "constraints", "tags", "examples",
  "supportedLanguages", "starterCode",
] as const;

function toPublic(q: Question) {
  const out: Record<string, any> = {};
  for (const f of PUBLIC_FIELDS) out[f] = (q as any)[f];
  return out;
}

// GET /api/questions?difficulty=Easy
router.get("/", (req: Request, res: Response) => {
  const difficulty = req.query.difficulty as string | undefined;
  if (difficulty && !["Easy", "Medium", "Hard"].includes(difficulty)) {
    return res.status(400).json({ error: "Invalid difficulty. Use Easy, Medium, or Hard." });
  }
  let list = QUESTIONS;
  if (difficulty) list = list.filter((q) => q.difficulty === difficulty);
  res.json(list.map(toPublic));
});

// GET /api/questions/random
router.get("/random", (_req: Request, res: Response) => {
  const idx = Math.floor(Math.random() * QUESTIONS.length);
  res.json(toPublic(QUESTIONS[idx]));
});

// GET /api/questions/:id
router.get("/:id", (req: Request, res: Response) => {
  const q = QUESTIONS.find((q) => q.id === req.params.id);
  if (!q) return res.status(404).json({ error: "Question not found" });
  res.json(toPublic(q));
});

export default router;
