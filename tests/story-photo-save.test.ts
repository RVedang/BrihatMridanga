import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function setup(uploadFails = false, saveThrows = false) {
  const calls: FormData[] = [];
  const exports: Record<string, Function> = {};
  const code = ts.transpileModule(readFileSync("src/lib/save-record-with-photo.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  runInNewContext(code, { exports, File, crypto, console: { error() {} }, require: (name: string) =>
    name.includes("portal/actions") ? { saveRecord: async (_: unknown, form: FormData) => {
      if (saveThrows) throw new Error("transport failed");
      calls.push(form); return { ok: true, message: "Saved" };
    }} : { browserSupabase: () => ({ storage: { from: () => ({
      upload: async () => ({ error: uploadFails ? new Error("upload failed") : null }),
      getPublicUrl: () => ({ data: { publicUrl: "https://storage.example/new.jpg" } }),
    }) } }) },
  });
  return { save: exports.saveRecordWithPhoto, calls };
}
const previous = { ok: false, message: "" };

test("replacement sends only the new URL and retains the story ID", async () => {
  const { save, calls } = setup(); const form = new FormData();
  form.set("id", "existing-story"); form.set("image_url", "");
  form.set("photograph", new File([new Uint8Array(2 * 1024 * 1024)], "new.jpg", { type: "image/jpeg" }));
  assert.equal((await save(previous, form)).ok, true);
  assert.equal(calls[0].get("id"), "existing-story");
  assert.equal(calls[0].get("image_url"), "https://storage.example/new.jpg");
  assert.equal(calls[0].has("photograph"), false);
});
test("failed replacement does not save the removal", async () => {
  const { save, calls } = setup(true); const form = new FormData();
  form.set("image_url", ""); form.set("photograph", new File(["photo"], "new.jpg", { type: "image/jpeg" }));
  assert.equal((await save(previous, form)).ok, false); assert.equal(calls.length, 0);
});
test("remove-only saves an empty image URL", async () => {
  const { save, calls } = setup(); const form = new FormData(); form.set("image_url", "");
  await save(previous, form); assert.equal(calls[0].get("image_url"), "");
});
test("transport errors return an editor message instead of throwing", async () => {
  const { save } = setup(false, true);
  assert.equal((await save(previous, new FormData())).ok, false);
});
