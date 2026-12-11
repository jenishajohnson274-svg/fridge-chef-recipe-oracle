import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "FridgeChef — What's in My Fridge?" },
    { name: "description", content: "Manage your fridge, track ingredient expiry dates, find existing FridgeChef recipes, and get answers grounded in your kitchen data." },
    { property: "og:title", content: "FridgeChef — What's in My Fridge?" },
    { property: "og:description", content: "Your original FridgeChef kitchen with a strictly FridgeChef-specific AI Assistant." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  return <iframe className="fridgechef-original" src="/fridgechef/site.html" title="FridgeChef" />;
}
