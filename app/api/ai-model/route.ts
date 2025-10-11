import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { eq, gt, and, sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
    try {
        const { messages } = await req.json();

        // Enforce server-side credit gating
        const user = await currentUser();
        const email = user?.primaryEmailAddress?.emailAddress;
        if (!email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Use a SQL guard (credits > 0) to prevent negative credits from concurrent requests
        const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
        const userRow = existing?.[0] as any;
        const credits = userRow?.credits ?? 0;
        if (credits <= 0) {
            return NextResponse.json(
                { error: "Insufficient credits" },
                { status: 403 }
            );
        }

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "google/gemini-2.5-flash-preview-09-2025", // or any OpenRouter-supported model
                messages,
                stream: true, // enable streaming
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:3000", // optional
                    "X-Title": "Vibra AI", // optional
                },
                responseType: "stream", // important for streaming
            }
        );

        const stream = response.data;

        // Return as a web stream so frontend can consume
        const encoder = new TextEncoder();

        const readable = new ReadableStream({
            async start(controller) {
                stream.on("data", (chunk: any) => {
                    const payloads = chunk.toString().split("\n\n");
                    for (const payload of payloads) {
                        if (payload.includes("[DONE]")) {
                            controller.close();
                            return;
                        }
                        if (payload.startsWith("data:")) {
                            try {
                                const data = JSON.parse(payload.replace("data:", ""));
                                const text = data.choices[0]?.delta?.content;
                                if (text) {
                                    controller.enqueue(encoder.encode(text));
                                }
                            } catch (err) {
                                console.error("Error parsing stream", err);
                            }
                        }
                    }
                });

                stream.on("end", async () => {
                    // Decrement credit after successful stream completion (atomic)
                    try {
                        await db
                            .update(usersTable)
                            .set({
                                credits: sql`${usersTable.credits} - 1`
                            })
                            .where(
                                and(
                                    eq(usersTable.email, email),
                                    gt(usersTable.credits, 0) // Prevent going negative
                                )
                            );
                        console.log(`Credit decremented for ${email}`);
                    } catch (error) {
                        console.error("Failed to decrement credit:", error);
                    }
                    
                    controller.close();
                });

                stream.on("error", (err: any) => {
                    console.error("Stream error", err);
                    controller.error(err);
                });
            },
        });

        return new NextResponse(readable, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Transfer-Encoding": "chunked",
            },
        });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
}
