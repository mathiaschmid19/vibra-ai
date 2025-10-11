import { db } from "@/config/db";
import { chatTable, frameTable, projectTable, usersTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { projectId, frameId, messages } = await req.json();
        const user = await currentUser();
        const email = user?.primaryEmailAddress?.emailAddress;
        
        if (!email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }
        
        // Check if user has credits before proceeding
        const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
        const userRow = existing?.[0] as any;
        const credits = userRow?.credits ?? 0;
        
        if (credits <= 0) {
            return NextResponse.json(
                { error: "Insufficient credits" },
                { status: 403 }
            );
        }
        
        // Create Project
        const projectResult = await db.insert(projectTable).values({
            projectId: projectId,
            createdBy: email,
        });

        // Create Frame
        const frameResult = await db.insert(frameTable).values({
            frameId: frameId,
            projectId: projectId,
        });

        // Save user message
        const chatResult = await db.insert(chatTable).values({
            chatMessage: messages,
            createdBy: email,
            frameId: frameId,
        });

        return NextResponse.json({
            projectId, frameId, messages
        });
    } catch (error) {
        console.error("Project creation error:", error);
        return NextResponse.json(
            { error: "Failed to create project", details: (error as Error)?.message },
            { status: 500 }
        );
    }
}