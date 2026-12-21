"use client";
import { useState, useEffect } from "react";
//  import { RecordNavigator } from "@/components/RecordNavigator";
import toast from "react-hot-toast";
import { RecordNavigator } from "../../../../components/RecordNavigator";


const empty = { id: "", name: "", type: "EXPENSE" };

export default function LedgerForm() {
  const [rows, setRows] = useState<any[]>([]);
  const [i, setI] = useState(-1);
  const [mode, setMode] = useState<"view" | "edit" | "new">("view");
  const [f, setF] = useState<any>(empty);
  const [loading, setLoading] = useState(false);

  const load = async (goto?: number) => {
    const d = await fetch("/api/ledgers").then(r => r.json());
    const list = d.ledgers || [];
    setRows(list);
    const n = goto ?? (list.length ? 0 : -1);
    setI(n); setF(list[n] || empty); setMode("view");
  };
  useEffect(() => { load(); }, []);

  const go = (n: number) => { setI(n); setF(rows[n]); };

  const save = async () => {
    setLoading(true);
    const r = await fetch("/api/ledgers", {
      method: mode === "new" ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    setLoading(false);
    if (!r.ok) return toast.error((await r.json()).error || "Error");
    toast.success("Saved");
    await load(mode === "new" ? rows.length : i);
  };

  const del = async () => {
    if (!confirm("Delete karna hai?")) return;
    await fetch(`/api/ledgers?id=${f.id}`, { method: "DELETE" });
    toast.success("Deleted");
    load(Math.max(0, i - 1));
  };

  const ro = mode === "view";
  return (
    <div className="space-y-4 max-w-2xl">
      <RecordNavigator
        index={i} total={rows.length} mode={mode} loading={loading}
        onFirst={() => go(0)} onPrev={() => go(i - 1)} onNext={() => go(i + 1)} onLast={() => go(rows.length - 1)}
        onAdd={() => { setF(empty); setMode("new"); }}
        onEdit={() => setMode("edit")}
        onSave={save} onDelete={del}
        onCancel={() => { setF(rows[i] || empty); setMode("view"); }}
      />
      <div className="bg-white border rounded-xl p-4 space-y-3">
        <input disabled={ro} value={f.name} onChange={e => setF({ ...f, name: e.target.value })}
          placeholder="Ledger name" className="w-full border rounded-xl px-3 py-2.5 disabled:bg-gray-100" />
        <select disabled={ro} value={f.type} onChange={e => setF({ ...f, type: e.target.value })}
          className="w-full border rounded-xl px-3 py-2.5 disabled:bg-gray-100">
          <option>EXPENSE</option><option>INCOME</option><option>ASSET</option><option>LIABILITY</option>
        </select>
      </div>
    </div>
  );
}