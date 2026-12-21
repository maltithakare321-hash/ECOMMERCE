import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@ecom/database";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ledgers: await prisma.accLedger.findMany({ orderBy: { name: "asc" } }) });
}
export async function POST(req: NextRequest) {
  const { name, type } = await req.json();
  if (!name) return NextResponse.json({ error: "Name zaruri hai" }, { status: 400 });
  try { return NextResponse.json({ ledger: await prisma.accLedger.create({ data: { name, type } }) }); }
  catch { return NextResponse.json({ error: "Naam pehle se hai" }, { status: 400 }); }
}
export async function PUT(req: NextRequest) {
  const { id, name, type } = await req.json();
  return NextResponse.json({ ledger: await prisma.accLedger.update({ where: { id }, data: { name, type } }) });
}
export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get("id")!;
  try { await prisma.accLedger.delete({ where: { id } }); return NextResponse.json({ success: true }); }
  catch { return NextResponse.json({ error: "Isme entries hain, delete nahi ho sakta" }, { status: 400 }); }
}