import { db } from "@/config/db";
import { chatTable, frameTable } from "@/config/schema";
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const frameId = searchParams.get("frameId");
    const projectId = searchParams.get("projectId");

    if (!frameId) {
      return NextResponse.json(
        { error: "Missing required query param 'frameId'" },
        { status: 400 }
      );
    }

    const frameResult = await db
      .select()
      .from(frameTable)
      .where(eq(frameTable.frameId, frameId));

    if (!frameResult || frameResult.length === 0) {
      return NextResponse.json(
        { error: "Frame not found" },
        { status: 404 }
      );
    }

    const chatResult = await db
      .select()
      .from(chatTable)
      .where(eq(chatTable.frameId, frameId));

    const finalResult = {
      ...frameResult[0],
      chatMessages: chatResult?.[0]?.chatMessage ?? [],
      projectId,
    };

    return NextResponse.json(finalResult);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error", details: (error as Error)?.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { designCode, frameId, projectId } = await req.json();

    if (!frameId || !projectId) {
      return NextResponse.json(
        { error: "Missing required fields 'frameId' or 'projectId'" },
        { status: 400 }
      );
    }

    await db
      .update(frameTable)
      .set({ designCode })
      .where(
        and(eq(frameTable.frameId, frameId), eq(frameTable.projectId, projectId))
      );

    return NextResponse.json({ result: "updated" });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error", details: (error as Error)?.message },
      { status: 500 }
    );
  }
}