import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { auth } from "@/lib/auth";
import arcjet, { detectBot, shield, slidingWindow } from "@arcjet/next";
import { findIp } from "@arcjet/ip";

// Initialize Gemini Client on the server side
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
});

const aj = arcjet({
  key: process.env.ARCJET_API_KEY!,
  rules: [shield({ mode: "LIVE" })],
  characteristics: ["userIdOrIp"],
});

const responseSchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string(),
  salary: z.string(),
  techStack: z.array(z.string()),
});

const tryParseJson = (raw: string) => {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      return JSON.parse(raw.slice(start, end + 1));
    } catch {
      return null;
    }
  }
};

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

    const userIdOrIp = session?.user.id ?? findIp(req) ?? "127.0.0.1";
    const decision = await aj
      .withRule(detectBot({ mode: "LIVE", deny: [] }))
      .withRule(slidingWindow({ mode: "LIVE", max: 20, interval: "10m" }))
      .protect(req, { userIdOrIp });

    if (decision.isDenied()) {
      return NextResponse.json({ success: false, error: "Too many requests" }, { status: 429 });
    }

    const { text } = await req.json();

    const result = await model.generateContent({
      contents: [{
        role: 'user',
        parts: [{
          text: `Extract the following details from this job description: Company Name, Job Title, Location, Salary Range (if mentioned, otherwise "Not specified"), and Tech Stack (as a list of keywords).

          Respond ONLY in JSON with this exact structure:
          {
            "company": "string",
            "title": "string", 
            "location": "string",
            "salary": "string",
            "techStack": ["string"]
          }

          Job Description:
          ${text.substring(0, 5000)}` // Truncate to avoid huge contexts if pasted blindly
        }]
      }],
    });

    const response = await result.response;
    const output = response.text();
    const parsed = tryParseJson(output);
    if (!parsed || typeof parsed !== "object") {
      return NextResponse.json(
        { success: false, error: "Failed to parse AI response" },
        { status: 422 },
      );
    }

    const normalized = {
      company: typeof parsed.company === "string" ? parsed.company : "",
      title: typeof parsed.title === "string" ? parsed.title : "",
      location: typeof parsed.location === "string" ? parsed.location : "",
      salary: typeof parsed.salary === "string" ? parsed.salary : "Not specified",
      techStack: Array.isArray(parsed.techStack)
        ? parsed.techStack.filter((item: unknown) => typeof item === "string")
        : [],
    };

    const validated = responseSchema.safeParse(normalized);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: "Invalid AI response schema" },
        { status: 422 },
      );
    }

    return NextResponse.json({ success: true, data: validated.data });
  } catch (error) {
    console.error("Gemini API Error:", error);
    const message =
      error instanceof Error && error.message ? error.message : "AI parsing failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
