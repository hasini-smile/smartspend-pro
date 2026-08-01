import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
);

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
    });

    const result = await model.generateContent(prompt);

    const response = await result.response;

    return NextResponse.json({
      answer: response.text(),
    });

  } catch (error: any) {
    console.error("Gemini Error:", error);

    return NextResponse.json(
      {
        answer: error?.message || String(error),
      },
      {
        status: 500,
      }
    );
  }
}