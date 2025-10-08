import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const hasPremiumAccess: boolean = !!body?.hasPremiumAccess;
    const baseCredits = hasPremiumAccess ? 50 : 10;

    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (!email) {
      return NextResponse.json(
        { error: "Unauthorized or missing email" },
        { status: 401 }
      );
    }

    // Ensure the column exists to prevent runtime errors if migrations haven't run
    try {
      await db.execute(
        sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "lastCreditReset" timestamp DEFAULT now()`
      );
    } catch (_) {
      // ignore if cannot alter table (e.g., insufficient permissions). We'll proceed.
    }

    // Fetch user by email
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));

    // If user does not exist, create with base credits and set last reset
    if (!existing?.length) {
      const insertResult = await db
        .insert(usersTable)
        .values({
          name: user?.fullName ?? "NA",
          email,
          credits: baseCredits,
          lastCreditReset: new Date(),
        })
        .returning();

      return NextResponse.json({ user: insertResult[0] });
    }

    const currentRecord = existing[0] as any;
    const lastReset = currentRecord?.lastCreditReset
      ? new Date(currentRecord.lastCreditReset)
      : undefined;
    const now = new Date();

    const needsReset = !lastReset || now.getTime() - lastReset.getTime() >= DAY_MS;

    // If user upgraded to Pro mid-cycle, top up today's allowance once
    if (
      hasPremiumAccess &&
      !needsReset &&
      typeof currentRecord?.credits === "number" &&
      currentRecord.credits < baseCredits &&
      currentRecord.credits <= 10 // prevents repeated top-ups after upgrade
    ) {
      await db
        .update(usersTable)
        .set({ credits: baseCredits, lastCreditReset: now })
        .where(eq(usersTable.email, email));

      const updated = await db.select().from(usersTable).where(eq(usersTable.email, email));
      return NextResponse.json({ user: updated[0] });
    }

    if (needsReset) {
      await db
        .update(usersTable)
        .set({ credits: baseCredits, lastCreditReset: now })
        .where(eq(usersTable.email, email));

      const updated = await db.select().from(usersTable).where(eq(usersTable.email, email));
      return NextResponse.json({ user: updated[0] });
    }

    // If no reset needed, just return the current record
    return NextResponse.json({ user: currentRecord });
  } catch (error) {
    console.error("/api/users POST error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: (error as Error)?.message },
      { status: 500 }
    );
  }
}