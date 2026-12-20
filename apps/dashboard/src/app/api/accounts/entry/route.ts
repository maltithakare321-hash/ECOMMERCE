import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@ecom/database";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  const [ledgers, vouchers] = await Promise.all([
    prisma.accLedger.findMany({ orderBy: { name: "asc" } }),
    prisma.accVoucher.findMany({ include: { ledger: true }, orderBy: { date: "desc" }, take: 100 }),
  ]);
  return NextResponse.json({ ledgers, vouchers });
}

export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    if (b.newLedger) {
      const l = await prisma.accLedger.create({ data: { name: b.newLedger, type: b.ledgerType || "EXPENSE" } });
      return NextResponse.json({ ledger: l });
    }
    if (!b.ledgerId || !b.amount || b.amount <= 0)
      return NextResponse.json({ error: "Ledger aur amount zaruri hai" }, { status: 400 });
    const count = await prisma.accVoucher.count();
    const v = await prisma.accVoucher.create({
      data: {
        number: `AV-${String(count + 1).padStart(5, "0")}`,
        date: b.date ? new Date(b.date) : new Date(),
        type: b.type, ledgerId: b.ledgerId, amount: Number(b.amount),
        mode: b.mode || "CASH", narration: b.narration || null,
      },
    });
    revalidatePath("/dashboard/accounts");
    return NextResponse.json({ voucher: v });
  } catch (e: any) {
    if (e.code === "P2002") return NextResponse.json({ error: "Ledger naam pehle se hai" }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}