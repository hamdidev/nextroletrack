import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { auth } from "@/lib/auth";
import arcjet, { detectBot, shield, slidingWindow } from "@arcjet/next";
import { findIp } from "@arcjet/ip";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
});

const aj = arcjet({
  key: process.env.ARCJET_API_KEY!,
  rules: [shield({ mode: "LIVE" })],
  characteristics: ["userIdOrIp"],
});

const requestSchema = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  description: z.string().optional().default(""),
  techStack: z.array(z.string()).optional().default([]),
});

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { success: false, error: "Server misconfigured: GEMINI_API_KEY is missing" },
        { status: 500 },
      );
    }
    if (!process.env.ARCJET_API_KEY) {
      return NextResponse.json(
        { success: false, error: "Server misconfigured: ARCJET_API_KEY is missing" },
        { status: 500 },
      );
    }

    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userIdOrIp = session.user.id ?? findIp(req) ?? "127.0.0.1";
    const decision = await aj
      .withRule(detectBot({ mode: "LIVE", deny: [] }))
      .withRule(slidingWindow({ mode: "LIVE", max: 20, interval: "10m" }))
      .protect(req, { userIdOrIp });

    if (decision.isDenied()) {
      return NextResponse.json({ success: false, error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid request" },
        { status: 400 },
      );
    }

    const { title, company, description, techStack } = parsed.data;
    const techLine =
      techStack.length > 0 ? `Tech Stack: ${techStack.join(", ")}` : "Tech Stack: Not provided";

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are an interview coach. Create a concise, high-signal interview prep guide for this role.

Role: ${title}
Company: ${company}
${techLine}

Job Description (if provided):
${description || "Not provided"}

Return plain text with these sections and bullet points:
1) Role Understanding
2) Likely Interview Focus Areas
3) Technical/Skill Questions (5-8)
4) Behavioral Questions (5)
5) Questions to Ask the Interviewer (5)
6) 30-60-90 Day Plan (short bullets)

Keep it practical and specific to the role and company.`,
            },
          ],
        },
      ],
    });

    const response = await result.response;
    const output = response.text();

    return NextResponse.json({ success: true, data: output });
  } catch (error) {
    console.error("Interview prep error:", error);
    const message =
      error instanceof Error && error.message ? error.message : "Interview prep failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
