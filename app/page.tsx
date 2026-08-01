"use client";

import { useEffect, useState } from "react";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";

import { db } from "@/lib/firebase";

import {
  collection,
  onSnapshot,
} from "firebase/firestore";

export default function Home() {

  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [budget, setBudget] = useState(0);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "transactions"),
      (snapshot) => {
        let totalIncome = 0;
        let totalExpense = 0;

        snapshot.forEach((doc) => {
          const data = doc.data();

          if (data.type === "Income") {
            totalIncome += Number(data.amount);
          } else {
            totalExpense += Number(data.amount);
          }
        });

        setIncome(totalIncome);
        setExpenses(totalExpense);
      }
    );

    const unsubscribeBudget = onSnapshot(
      collection(db, "budget"),
      (snapshot) => {
        if (!snapshot.empty) {
          setBudget(Number(snapshot.docs[0].data().amount || 0));
        } else {
          setBudget(0);
        }
      }
    );

  return () => {
    unsubscribe();
    unsubscribeBudget();
  };
  }, []);

  const savings = income - expenses;

  const remainingBudget = budget - expenses;

  const budgetUsed =
    budget > 0
      ? Math.min((expenses / budget) * 100, 100)
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100">
      
      {/* NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        
        <div className="grid w-full max-w-6xl items-center gap-16 md:grid-cols-2">

          {/* LEFT SIDE */}
          <div className="space-y-6 text-center md:text-left">
            
            <h1 className="text-5xl md:text-6xl font-bold leading-tight text-primary drop-shadow-sm">
              Smart Finance,
              <br />
              Smarter Future
            </h1>

            <p className="text-lg text-muted-foreground max-w-md mx-auto md:mx-0">
              Track expenses, manage budgets, and get AI-powered insights
              that help you save more and spend better — built for students.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <Button size="lg">
                Get Started
              </Button>

              <Button variant="outline" size="lg">
                View Dashboard
              </Button>
            </div>

          </div>

          {/* RIGHT SIDE - DASHBOARD PREVIEW */}
          <div className="flex justify-center md:justify-end">
            
            <div className="w-full max-w-sm rounded-2xl border bg-white p-6 shadow-xl hover:shadow-2xl transition duration-300">

              <h2 className="mb-5 text-lg font-semibold text-slate-700">
                Monthly Overview
              </h2>

              {/* INCOME */}
              <div className="mb-4 flex justify-between items-center">
                <span className="text-slate-500">Income</span>
                <span className="font-semibold text-emerald-600">
                  ₹{income.toLocaleString()}
                </span>
              </div>

              {/* EXPENSES */}
              <div className="mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Expenses</span>
                  <span className="font-semibold text-red-500">
                    ₹{expenses.toLocaleString()}
                  </span>
                </div>

                {/* PROGRESS BAR */}
                <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-red-500"
                    style={{ width: `${budgetUsed}%` }}
                  />
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  {budgetUsed.toFixed(1)}% of monthly budget used
                </p>
              </div>

              {/* SAVINGS */}
              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-medium text-slate-700">
                  Savings
                </span>
                <span className="font-bold text-primary">
                  ₹{savings.toLocaleString()}
                </span>
              </div>

              {/* AI INSIGHT BOX */}
              <div className="mt-6 rounded-xl bg-slate-50 p-4 border">
                <p className="text-xs font-medium text-slate-500">
                  AI Insight
                </p>

                <p className="mt-1 text-sm text-slate-700">
                  You are spending most on food and transport.
                  Reducing food delivery could save ₹2,000/month.
                </p>
              </div>

            </div>

          </div>

        </div>
      </main>

      <div className="mt-8 rounded-2xl bg-white border border-slate-200 shadow-sm p-8">

        <h2 className="text-2xl font-bold text-slate-900">
          Monthly Budget
        </h2>


        <div className="mt-6 space-y-4">

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <p className="text-sm text-slate-800">
              Budget
            </p>

            <h3 className="mt-2 text-2xl font-semibold">
              ₹{budget.toLocaleString()}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <p className="text-sm text-slate-800">
              Spent
            </p>

            <h3 className="mt-2 text-2xl font-semibold text-red-600">
              ₹{expenses.toLocaleString()}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <p className="text-sm text-slate-800">
              Remaining
            </p>

            <h3
              className={`mt-2 text-2xl font-semibold ${
                remainingBudget >= 0
                  ? "text-emerald-600"
                  : "text-red-600"
              }`}
            >
              ₹{remainingBudget.toLocaleString()}
            </h3>
          </div>

        </div>

        <div className="mt-8">

          <div className="flex justify-between mb-2">

            <span className="font-medium">
              Budget Used
            </span>

            <span>
              {budgetUsed.toFixed(1)}%
            </span>

          </div>

          <div className="h-4 rounded-full bg-slate-200 overflow-hidden">

            <div
              className={`h-full transition-all duration-500 ${
                budgetUsed < 80
                  ? "bg-emerald-500"
                  : budgetUsed < 90
                  ? "bg-yellow-500"
                  : budgetUsed < 100
                  ? "bg-orange-500"
                  : "bg-red-600"
              }`}
              style={{
                width: `${budgetUsed}%`,
              }}
            />

          </div>

        </div>

      </div>

    </div>
  );
}