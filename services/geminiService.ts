import { AIParsedJob } from "../types";

export const parseJobDescription = async (
  text: string,
): Promise<AIParsedJob | null> => {
  if (!text) return null;

  try {
    const response = await fetch('/api/parse-job', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    const result = (await response.json()) as {
      success: boolean;
      data?: AIParsedJob;
      error?: string;
    };
    
    if (!result.success) {
      console.error('AI parsing failed:', result.error);
      return null;
    }

    if (!result.data) return null;
    return result.data;
  } catch (error) {
    console.error("AI parsing error:", error);
    return null;
  }
};

export const generateInterviewPrep = async (
  title: string,
  company: string,
  description: string,
  techStack: string[] = [],
): Promise<string> => {
  try {
    const response = await fetch("/api/interview-prep", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, company, description, techStack }),
    });

    const result = (await response.json()) as {
      success: boolean;
      data?: string;
      error?: string;
    };

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to generate interview prep");
    }

    return result.data || "No preparation content returned.";
  } catch (error) {
    console.error("Interview prep error:", error);
    return "Unable to generate interview prep right now.";
  }
};

export const generateFollowUpQuestions = async (
  title: string,
  company: string,
  description: string,
): Promise<string> => {
  try {
    const response = await fetch("/api/follow-up-questions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, company, description }),
    });

    const result = (await response.json()) as {
      success: boolean;
      data?: string;
      error?: string;
    };

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to generate follow-up questions");
    }

    return result.data || "No follow-up questions returned.";
  } catch (error) {
    console.error("Follow-up questions error:", error);
    return "Unable to generate follow-up questions right now.";
  }
};
