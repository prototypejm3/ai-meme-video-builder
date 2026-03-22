import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const voiceProfilesTable = pgTable("voice_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  audioData: text("audio_data"),
  voiceSettings: text("voice_settings").notNull().default("{}"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVoiceProfileSchema = createInsertSchema(voiceProfilesTable).omit({ id: true, createdAt: true });
export type InsertVoiceProfile = z.infer<typeof insertVoiceProfileSchema>;
export type VoiceProfile = typeof voiceProfilesTable.$inferSelect;
