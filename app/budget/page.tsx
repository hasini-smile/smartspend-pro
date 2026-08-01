"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";

export default function BudgetPage() {
  const [budget, setBudget] = useState("");
  const [budgetId, setBudgetId] = useState<string | null>(null);

  useEffect(() => {
    loadBudget();
  }, []);

  async function loadBudget() {
    const snapshot = await getDocs(collection(db, "budget"));

    if (!snapshot.empty) {
      const document = snapshot.docs[0];

      setBudgetId(document.id);
      setBudget(document.data().amount.toString());
    }
  }

  async function handleSaveBudget() {
    if (!budget) {
      alert("Please enter a budget.");
      return;
    }

    try {
      if (budgetId) {
        await updateDoc(doc(db, "budget", budgetId), {
          amount: Number(budget),
        });

        alert("Budget updated!");
      } else {
        const newDoc = await addDoc(collection(db, "budget"), {
          amount: Number(budget),
        });

        setBudgetId(newDoc.id);

        alert("Budget saved!");
      }
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-10">

        <div className="bg-white rounded-2xl shadow-sm border p-8">

          <h1 className="text-3xl font-bold">
            Monthly Budget
          </h1>

          <p className="mt-2 text-slate-600">
            Set your monthly spending limit.
          </p>

          <div className="mt-8">

            <label className="block mb-2 font-medium">
              Budget Amount (₹)
            </label>

            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Enter monthly budget"
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />

          </div>

          <button
            onClick={handleSaveBudget}
            className="mt-8 rounded-lg bg-emerald-600 px-6 py-3 text-white font-semibold hover:bg-emerald-700"
          >
            {budgetId ? "Update Budget" : "Save Budget"}
          </button>

        </div>

      </main>
    </div>
  );
}