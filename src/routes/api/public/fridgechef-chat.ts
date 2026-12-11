import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/fridgechef-chat")({
  server: { handlers: {
    POST: async ({ request }) => {
      const { handleAssistant } = await import("@/lib/fridgechef/assistant.server");
      return handleAssistant(request);
    },
  } },
});