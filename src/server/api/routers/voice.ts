import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { env } from "~/env.js";

export const voiceRouter = createTRPCRouter({
  generateClientToken: publicProcedure
    .input(z.object({}))
    .mutation(async () => {
      try {
        const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            session: {
              type: "realtime",
              model: "gpt-realtime"
            }
          }),
        });

        if (!response.ok) {
          throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json() as { token: string };
        return { token: data.token };
      } catch (error) {
        console.error("Error generating client token:", error);
        throw new Error("Failed to generate client token");
      }
    }),
});
