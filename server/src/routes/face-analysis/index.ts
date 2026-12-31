import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { authMiddleware, type AuthenticatedRequest } from "../../middleware/auth";
import * as db from "../../utils/db";

// Only user-selected style summaries belong on the server.
const profile = z.strictObject({
  face_shape: z.enum(["Oval", "Round", "Oblong", "Square", "Heart", "Diamond", "Mixed"]),
  length: z.enum(["compact", "medium", "elongated"]),
  jaw: z.enum(["tapered", "moderate", "broad"]),
  spacing: z.enum(["narrower", "similar", "wider"]),
});

const router = Router();
router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
}, authMiddleware);

router.post("/reports", rateLimit({
  windowMs: 60_000, limit: 10,
  keyGenerator: (req: AuthenticatedRequest) => req.user!.id,
}), async (req: AuthenticatedRequest, res) => {
  const parsed = profile.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Expected a style summary only." });
    return;
  }
  const { rows } = await db.query(
    "INSERT INTO public.face_analyses (user_id, face_shape, style_profile) VALUES ($1, $2, $3) RETURNING id",
    [req.user!.id, parsed.data.face_shape, JSON.stringify(parsed.data)]
  );
  res.status(201).json({ analysisId: rows[0].id });
});

router.get("/history", async (req: AuthenticatedRequest, res) => {
  const { rows } = await db.query(
    "SELECT id, face_shape, created_at FROM public.face_analyses WHERE user_id = $1 AND style_profile IS NOT NULL ORDER BY created_at DESC",
    [req.user!.id]
  );
  res.json(rows);
});

router.get("/:id", async (req: AuthenticatedRequest, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (id.success) {
    const { rows } = await db.query(
      "SELECT style_profile FROM public.face_analyses WHERE id = $1 AND user_id = $2",
      [id.data, req.user!.id]
    );
    const result = profile.safeParse(rows[0]?.style_profile);
    if (result.success) {
      res.json({ success: true, analysisId: id.data, data: result.data });
      return;
    }
  }
  res.status(404).json({ message: "Summary not found." });
});

router.delete("/:id", async (req: AuthenticatedRequest, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (id.success) {
    const result = await db.query(
      "DELETE FROM public.face_analyses WHERE id = $1 AND user_id = $2 AND style_profile IS NOT NULL",
      [id.data, req.user!.id]
    );
    if (result.rowCount === 1) {
      res.status(204).end();
      return;
    }
  }
  res.status(404).json({ message: "Summary not found." });
});

export default router;
