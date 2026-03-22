import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { templatesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateTemplateBody,
  GetTemplateParams,
  DeleteTemplateParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/templates", async (req, res) => {
  try {
    const templates = await db.select().from(templatesTable).orderBy(templatesTable.createdAt);
    res.json(templates);
  } catch (err) {
    req.log.error({ err }, "Failed to list templates");
    res.status(500).json({ error: "Failed to list templates" });
  }
});

router.post("/templates", async (req, res) => {
  try {
    const body = CreateTemplateBody.parse(req.body);
    const [template] = await db
      .insert(templatesTable)
      .values({
        name: body.name,
        segments: body.segments,
        voiceChoice: body.voiceChoice ?? "defaultAI",
        introText: body.introText ?? "",
        outroText: body.outroText ?? "",
      })
      .returning();
    res.status(201).json(template);
  } catch (err) {
    req.log.error({ err }, "Failed to create template");
    res.status(400).json({ error: "Failed to create template" });
  }
});

router.get("/templates/:id", async (req, res) => {
  try {
    const { id } = GetTemplateParams.parse({ id: Number(req.params.id) });
    const [template] = await db.select().from(templatesTable).where(eq(templatesTable.id, id));
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    res.json(template);
  } catch (err) {
    req.log.error({ err }, "Failed to get template");
    res.status(500).json({ error: "Failed to get template" });
  }
});

router.delete("/templates/:id", async (req, res) => {
  try {
    const { id } = DeleteTemplateParams.parse({ id: Number(req.params.id) });
    await db.delete(templatesTable).where(eq(templatesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete template");
    res.status(500).json({ error: "Failed to delete template" });
  }
});

export default router;
