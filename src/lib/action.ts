import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AiError } from "./ai";
import { UserError } from "./core";

export type State = { error?: string; message?: string; secret?: string } | null;
export const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
export const uuid = (f: FormData, k: string) => { const v = str(f, k); return z.string().uuid().safeParse(v).success ? v : null; };
export const lines = (f: FormData, k: string, max: number) => str(f, k, 4000).split(/\r?\n|,/).map((x) => x.trim().slice(0, 120)).filter(Boolean).slice(0, max);
export const check = ({ error }: { error: { message: string; code?: string } | null }) => {
  if (error) { console.error(error.message); throw new UserError(error.code === "23505" ? "That link name is already taken." : "That could not be saved. Check the values and your permissions."); }
};
export async function run(fn: () => Promise<State | void>): Promise<State> {
  try {
    const out = await fn();
    revalidatePath("/app", "layout");
    return out ?? { message: "Saved." };
  } catch (e) {
    if (e instanceof UserError || e instanceof AiError) return { error: e.message };
    if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e;
    console.error(e);
    return { error: "Something went wrong. Please try again." };
  }
}
