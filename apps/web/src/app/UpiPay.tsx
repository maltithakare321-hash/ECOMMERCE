"use client";
import { QRCodeSVG } from "qrcode.react";

export function UpiPay({ upiId, name, amount, note }: {
  upiId: string; name: string; amount: number; note?: string;
}) {
  if (!upiId) return <p className="text-xs text-red-500">Settings mein UPI ID daalo</p>;
  if (amount <= 0) return null;
  const link = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note || "Order")}`;
  return (
    <div className="border rounded-xl p-3 text-center bg-white">
      <QRCodeSVG value={link} size={160} className="mx-auto" />
      <p className="text-sm font-bold mt-2">₹{amount.toFixed(2)}</p>
      <p className="text-xs text-gray-500">{upiId}</p>
      <a href={link} className="mt-2 inline-block bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium md:hidden">
        UPI App se Pay karo
      </a>
    </div>
  );
}