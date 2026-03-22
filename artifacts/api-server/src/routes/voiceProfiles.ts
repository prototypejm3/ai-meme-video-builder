import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { voiceProfilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateVoiceProfileBody,
  DeleteVoiceProfileParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/voice-profiles", async (req, res) => {
  try {
    const profiles = await db.select().from(voiceProfilesTable).orderBy(voiceProfilesTable.createdAt);
    res.json(profiles);
  } catch (err) {
    req.log.error({ err }, "Failed to list voice profiles");
    res.status(500).json({ error: "Failed to list voice profiles" });
  }
});

router.post("/voice-profiles", async (req, res) => {
  try {
    const body = CreateVoiceProfileBody.parse(req.body);
    const [profile] = await db
      .insert(voiceProfilesTable)
      .values({
        name: body.name,
        audioData: body.audioData ?? null,
        voiceSettings: body.voiceSettings ?? "{}",
      })
      .returning();
    res.status(201).json(profile);
  } catch (err) {
    req.log.error({ err }, "Failed to create voice profile");
    res.status(400).json({ error: "Failed to create voice profile" });
  }
});

router.delete("/voice-profiles/:id", async (req, res) => {
  try {
    const { id } = DeleteVoiceProfileParams.parse({ id: Number(req.params.id) });
    await db.delete(voiceProfilesTable).where(eq(voiceProfilesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete voice profile");
    res.status(500).json({ error: "Failed to delete voice profile" });
  }
});

export default router;
