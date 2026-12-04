import { LLMS_TXT } from "~/content/llms";

// Pre-rendered at build time, so it works with `output: 'export'`.
export const dynamic = "force-static";

export function GET() {
  return new Response(LLMS_TXT + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
