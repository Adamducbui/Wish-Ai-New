import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
    }

    // Gọi Pollinations AI (OpenAI-compatible, miễn phí, không cần API key)
    const response = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai",
        messages: [
          {
            role: "system",
            content:
              "Bạn là Wish AI, một trợ lý thông minh và thân thiện. Hãy trả lời bằng ngôn ngữ mà người dùng sử dụng. Nếu người dùng hỏi tiếng Việt thì trả lời tiếng Việt, tiếng Anh thì trả lời tiếng Anh.",
          },
          ...messages,
        ],
        stream: false,
      }),
      signal: AbortSignal.timeout(30000), // timeout 30 giây
    });

    if (!response.ok) {
      throw new Error(`Pollinations API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content ?? "Xin lỗi, tôi không thể trả lời lúc này.";

    return NextResponse.json({ content });
  } catch (error: unknown) {
    console.error("Chat API error:", error);

    const isTimeout =
      error instanceof Error && error.name === "TimeoutError";

    return NextResponse.json(
      {
        error: isTimeout
          ? "Yêu cầu bị timeout, vui lòng thử lại."
          : "Đã có lỗi xảy ra, vui lòng thử lại.",
      },
      { status: 500 }
    );
  }
}
