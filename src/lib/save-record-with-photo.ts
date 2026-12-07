"use client";

import { saveRecord, type ActionResult } from "@/app/portal/actions";
import { browserSupabase } from "./supabase-browser";

// Send image bytes to Storage rather than through the hosting server's action
// request limit. Storage still checks the signed-in user's upload permissions.
export async function saveRecordWithPhoto(
  previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const photo = form.get("photograph");
    if (photo instanceof File && photo.size > 0) {
      if (photo.size > 6 * 1024 * 1024)
        return { ok: false, message: "Photographs must be 6 MB or smaller." };
      const extensions: Record<string, string> = {
        "image/jpeg": "jpg", "image/png": "png",
        "image/webp": "webp", "image/gif": "gif",
      };
      const extension = extensions[photo.type];
      if (!extension)
        return { ok: false, message: "Use a JPEG, PNG, WebP or GIF photograph." };
      const storage = browserSupabase().storage.from("story-photos");
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error } = await storage.upload(path, photo, {
        contentType: photo.type, upsert: false,
      });
      if (error) {
        console.error("Story photograph upload failed", error);
        return { ok: false, message: "The photograph could not be uploaded. Check your connection and sign-in, then try again. Your story has not been changed." };
      }
      form.set("image_url", storage.getPublicUrl(path).data.publicUrl);
    }
    form.delete("photograph");
    return await saveRecord(previous, form);
  } catch (error) {
    console.error("Content save request failed", error);
    return { ok: false, message: "We could not confirm the save. Your edits are still here. Check your connection and sign-in, then try again." };
  }
}
