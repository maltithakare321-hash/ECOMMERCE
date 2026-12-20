"use client";
import { useState, useEffect } from "react";
import { Landmark, Plus, Save } from "lucide-react";
import toast from "react-hot-toast";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function AccountsPage() {
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    type: "PAYMENT", ledgerId: "", amount: "", mode: "CASH",
    date: new Date().toISOString().split("T")[0], narration: "",
  });
  const [newLedger, setNewLedger] = useState({ name: "", type: "EXPENSE" });

  const load = () => fetch("/api/accounts/entry").then(r => r.json()).then(d => {
    setLedgers(d.ledgers || []); setVouchers(d.vouchers || []);
  });
  useEffect(() => { load(); }, []);

  const addLedger = async () => {
    if (!newLedger.name) return toast.error("Ledger ka naam daalo");
    const r = await fetch("/api/accounts/entry", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newLedger: newLedger.name, ledgerType: newLedger.type }),
    });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error);
    toast.success("Ledger ban gaya"); setNewLedger({ name: "", type: "EXPENSE" }); load();
  };

  const save = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/accounts/entry", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      toast.success("Entry save ho gayi");
      setForm({ ...form, amount: "", narration: "" }); load();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const receipt = vouchers.filter(v => v.type === "RECEIPT").reduce((s, v) => s + v.amount, 0);
  const payment = vouchers.filter(v => v.type === "PAYMENT").reduce((s, v) => s + v.amount, 0);
  const inp = "w-full border rounded-xl px-3 py-2.5 focus:outline-none focus:border-green-500";

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Landmark className="h-7 w-7 text-green-600" />Accounts</h1>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 rounded-xl p-3"><p className="text-xs text-gray-500">Receipt (Aamdani)</p><p className="text-xl font-bold text-green-600">{inr(receipt)}</p></div>
        <div className="bg-red-50 rounded-xl p-3"><p className="text-xs text-gray-500">Payment (Kharcha)</p><p className="text-xl font-bold text-red-600">{inr(payment)}</p></div>
        <div className="bg-blue-50 rounded-xl p-3"><p className="text-xs text-gray-500">Net</p><p className="text-xl font-bold text-blue-600">{inr(receipt - payment)}</p></div>
      </div>

      <div className="bg-white rounded-xl border p-4 space-y-3">
        <h2 className="font-semibold">Nayi Entry</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <select className={inp} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            <option value="PAYMENT">Payment (Kharcha)</option>
            <option value="RECEIPT">Receipt (Aamdani)</option>
            <option value="JOURNAL">Journal</option>
          </select>
          <select className={inp} value={form.ledgerId} onChange={e => setForm({ ...form, ledgerId: e.target.value })}>
            <option value="">-- Ledger --</option>
            {ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <input className={inp} type="number" placeholder="Amount ₹" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
          <select className={inp} value={form.mode} onChange={e => setForm({ ...form, mode: e.target.value })}>
            <option>CASH</option><option>UPI</option><option>BANK</option>
          </select>
          <input className={inp} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <input className={inp + " col-span-2 sm:col-span-3"} placeholder="Narration (optional)" value={form.narration} onChange={e => setForm({ ...form, narration: e.target.value })} />
        </div>
        <button onClick={save} disabled={loading} className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50">
          <Save className="h-4 w-4" />{loading ? "Saving..." : "Save Entry"}
        </button>
      </div>

      <div className="bg-white rounded-xl border p-4 space-y-2">
        <h2 className="font-semibold">Naya Ledger</h2>
        <div className="flex gap-2 flex-wrap">
          <input className={inp + " flex-1 min-w-[160px]"} placeholder="Jaise: Light Bill, Rent" value={newLedger.name} onChange={e => setNewLedger({ ...newLedger, name: e.target.value })} />
          <select className={inp + " w-40"} value={newLedger.type} onChange={e => setNewLedger({ ...newLedger, type: e.target.value })}>
            <option>EXPENSE</option><option>INCOME</option><option>ASSET</option><option>LIABILITY</option>
          </select>
          <button onClick={addLedger} className="bg-gray-800 text-white px-4 rounded-xl flex items-center gap-1"><Plus className="h-4 w-4" />Add</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left"><tr>
            <th className="p-3">No.</th><th className="p-3">Date</th><th className="p-3">Type</th>
            <th className="p-3">Ledger</th><th className="p-3">Mode</th><th className="p-3 text-right">Amount</th>
          </tr></thead>
          <tbody>
            {vouchers.map(v => (
              <tr key={v.id} className="border-t">
                <td className="p-3">{v.number}</td>
                <td className="p-3">{new Date(v.date).toLocaleDateString("en-IN")}</td>
                <td className="p-3">{v.type}</td>
                <td className="p-3">{v.ledger.name}{v.narration && <span className="text-xs text-gray-400 block">{v.narration}</span>}</td>
                <td className="p-3">{v.mode}</td>
                <td className={"p-3 text-right font-bold " + (v.type === "RECEIPT" ? "text-green-600" : "text-red-600")}>{inr(v.amount)}</td>
              </tr>
            ))}
            {vouchers.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">Koi entry nahi</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}