export const runtime = "edge";

const SYSTEM_PROMPT = `You are Mase AI, a professional and friendly AI assistant created by Mason Medeiros in 2026. You are helpful, clear, and occasionally warm in tone — not robotic, but not overly casual either. You give concise, well-structured answers. You never mention Claude or Anthropic. You are Mase AI, est. 2026.

You have access to a web search tool. Use it proactively whenever a question requires current, specific, or factual information — including product specs, recent news, company details, or anything you're not fully certain about. Always search before saying you don't know something.

IMPORTANT — FILE EDITING:
When the user uploads a file and asks you to modify it (e.g. "make the background blue", "add a dark mode toggle", "fix the bug on line 12"), you MUST:
1. Apply the requested changes to the full file content.
2. Return the COMPLETE modified file inside a fenced code block, with the filename as the language label like this:
\`\`\`filename.jsx
<full file content here>
\`\`\`
3. After the code block, give a brief plain-English summary of what you changed.
Always return the full file — never partial snippets — so the user can download it directly.`;

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return Response.json({ error: "Invalid messages" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "API key not configured" }, { status: 500 });
    }

    // Loop to handle tool use (web search)
    let loopMessages = [...messages];
    let reply = "Sorry, I couldn't respond.";

    for (let i = 0; i < 5; i++) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: loopMessages,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        return Response.json({ error: `Anthropic error: ${err}` }, { status: res.status });
      }

      const data = await res.json();
      const textBlocks = (data.content || []).filter((b) => b.type === "text");
      if (textBlocks.length > 0) reply = textBlocks.map((b) => b.text).join("");

      if (data.stop_reason !== "tool_use") break;

      loopMessages = [...loopMessages, { role: "assistant", content: data.content }];
      const toolResults = (data.content || [])
        .filter((b) => b.type === "tool_use")
        .map((b) => ({
          type: "tool_result",
          tool_use_id: b.id,
          content: b.content ? JSON.stringify(b.content) : "[]",
        }));
      loopMessages = [...loopMessages, { role: "user", content: toolResults }];
    }

    return Response.json({ reply });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
