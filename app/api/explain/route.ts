import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { parseRepoUrl, fetchRepoContext } from "@/lib/github";


const requests = new Map<string, number[]>();
const LIMIT = 10;
const WINDOW_MS = 60 * 60 * 1000;

function isRateLimited(ip: string) {
  const now = Date.now();
  const timestamps = (requests.get(ip) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  if (timestamps.length >= LIMIT) return true;
  timestamps.push(now);
  requests.set(ip, timestamps);
  return false;
}
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (isRateLimited(ip)) {
    return new Response("Rate limit reached. Try again in an hour.", {
      status: 429,
    });
  }
  const { prompt } = await req.json();
  const parsed = parseRepoUrl(prompt);
  if (!parsed) {
    return new Response("Invalid GitHub URL", { status: 400 });
  }

  let context;
  try {
    context = await fetchRepoContext(parsed.owner, parsed.repo);
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "Fetch failed", {
      status: 400,
    });
  }

  const result = streamText({
    model: google("gemini-3.5-flash-lite"),
    system:
      "You are a senior engineer explaining a codebase. Use only the provided file tree and file contents. Structure: 1) What it does 2) Tech stack 3) Architecture & key folders 4) How data flows 5) Notable patterns. Be specific, cite file paths.",
    prompt: `Repository: ${parsed.owner}/${parsed.repo}
Description: ${context.description}
Primary language: ${context.language}
Stars: ${context.stars}

File tree:
${context.files.join("\n")}

Key files:
${context.contents}`,
  });

  return result.toTextStreamResponse();
}
