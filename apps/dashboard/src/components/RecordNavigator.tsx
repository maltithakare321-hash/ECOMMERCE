"use client";
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, Plus, Save, Trash2, X, Pencil } from "lucide-react";

interface Props {
  index: number;            // current record (0 based), -1 = new
  total: number;            // total records
  mode: "view" | "edit" | "new";
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  onAdd: () => void;
  onEdit: () => void;
  onSave: () => void;
  onDelete: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function RecordNavigator(p: Props) {
  const editing = p.mode !== "view";
  const btn = "px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1 border disabled:opacity-40 disabled:cursor-not-allowed";
  return (
    <div className="flex flex-wrap items-center gap-2 bg-gray-50 border rounded-xl p-2">
      <button className={btn} onClick={p.onFirst} disabled={editing || p.index <= 0}><ChevronsLeft className="h-4 w-4" />First</button>
      <button className={btn} onClick={p.onPrev} disabled={editing || p.index <= 0}><ChevronLeft className="h-4 w-4" />Prev</button>
      <span className="px-2 text-sm text-gray-600">
        {p.mode === "new" ? "Naya record" : p.total === 0 ? "0 / 0" : `${p.index + 1} / ${p.total}`}
      </span>
      <button className={btn} onClick={p.onNext} disabled={editing || p.index >= p.total - 1}>Next<ChevronRight className="h-4 w-4" /></button>
      <button className={btn} onClick={p.onLast} disabled={editing || p.index >= p.total - 1}>Last<ChevronsRight className="h-4 w-4" /></button>
      <div className="w-px h-6 bg-gray-300 mx-1" />
      <button className={btn + " text-green-700"} onClick={p.onAdd} disabled={editing}><Plus className="h-4 w-4" />Add</button>
      <button className={btn + " text-blue-700"} onClick={p.onEdit} disabled={editing || p.total === 0}><Pencil className="h-4 w-4" />Edit</button>
      <button className={btn + " bg-green-600 text-white"} onClick={p.onSave} disabled={!editing || p.loading}><Save className="h-4 w-4" />{p.loading ? "Saving..." : "Save"}</button>
      <button className={btn + " text-red-600"} onClick={p.onDelete} disabled={editing || p.total === 0}><Trash2 className="h-4 w-4" />Delete</button>
      <button className={btn} onClick={p.onCancel} disabled={!editing}><X className="h-4 w-4" />Cancel</button>
    </div>
  );
}