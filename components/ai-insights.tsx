"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

export function AIInsights() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    loadTransactions();
  }, []);

  async function loadTransactions() {
    try {
      const snapshot = await getDocs(collection(db, "transactions"));

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTransactions(data);
      console.log("AI loaded transactions:", data);
    } catch (error) {
      console.error("Error loading transactions:", error);
    }
  }

  async function handleAsk() {
    if (!query.trim()) return;

    setLoading(true);
    setResponse("");

    try {
      const prompt = `
  You are SmartSpend AI.

  Here are the user's transactions:

  ${JSON.stringify(transactions, null, 2)}

  The user asks:

  "${query}"

  Answer only using the transaction data above.

  Be concise, friendly, and helpful.

  Use ₹ for currency.
  `;

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
        }),
      });

      const data = await res.json();

      setResponse(data.answer);
    } catch (error) {
      console.error(error);
      setResponse("Unable to contact SmartSpend AI.");
    }

    setLoading(false);
  }

  return (
    <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
      
      <h2 className="text-lg font-semibold text-slate-900">
        Ask SmartSpend AI
      </h2>

      <input
        className="w-full border rounded-lg p-2 text-sm"
        placeholder="e.g. How much did I spend on food?"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <button
        onClick={handleAsk}
        disabled={loading}
        className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50"
      >
        {loading ? "Thinking..." : "Ask"}
      </button>

      {response && (
        <div className="mt-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border">
          {response}
        </div>
      )}

    </div>
  );
}