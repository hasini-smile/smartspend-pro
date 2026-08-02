"use client";
import { Navbar } from "@/components/navbar";
import { AIInsights } from "@/components/ai-insights";
import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Dashboard() {
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [categoryTotals, setCategoryTotals] = useState<
    Record<string, number>
  >({});
  const [budget, setBudget] = useState(0);
  useEffect(() => {
    const q = query(
      collection(db, "transactions"),
      orderBy("date", "desc")
    );

    const budgetUnsubscribe = onSnapshot(
      collection(db, "budget"),
      (snapshot) => {
        snapshot.forEach((doc) => {
          const data = doc.data();
          setBudget(Number(data.amount || 0));
        });
      }
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let totalIncome = 0;
      let totalExpenses = 0;
      const totals: Record<string, number> = {};

      const recent = snapshot.docs.map((doc) => {
        const data = doc.data();

        if (data.type === "Income") {
          totalIncome += Number(data.amount);
        } else {
          totalExpenses += Number(data.amount);
          totals[data.category] =
            (totals[data.category] || 0) + Number(data.amount);
        }

        return {
          id: doc.id,
          ...data,
        };
      });

      setIncome(totalIncome);
      setExpenses(totalExpenses);
      setRecentTransactions(recent.slice(0, 5));
      setCategoryTotals(totals);
    });

    return () => {
      unsubscribe();
      budgetUnsubscribe();
    };
  }, []);

  const remaining = budget - expenses;

  const progress =
    budget > 0
      ? Math.min((expenses / budget) * 100, 100)
      : 0;


  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">

      {/* NAVBAR */}
      {/* <Navbar /> */}

      {/* MAIN CONTAINER */}
      <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">

        {/* HEADER */}
        <div>
          <h1 className="text-4xl font-bold text-slate-900">
            Dashboard
          </h1>
          <p className="text-slate-600 mt-2">
            Overview of your financial activity
          </p>
        </div>

        {/* STATS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-sm text-slate-600">Total Income</p>
            <p className="text-2xl font-bold text-emerald-600 mt-2">
              ₹{income.toLocaleString()}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-sm text-slate-600">Total Expenses</p>
            <p className="text-2xl font-bold text-red-500 mt-2">
              ₹{expenses.toLocaleString()}
            </p>
          </div>



          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-sm text-slate-600">Savings</p>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              ₹{(income - expenses).toLocaleString()}
            </p>
          </div>

        </div>

        {/* QUICK ACTIONS */}
          <div className="bg-white rounded-2xl border shadow-sm p-6">

            <h2 className="text-lg font-semibold text-slate-900 mb-5">
              Quick Actions
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <a
                href="/transactions"
                className="rounded-xl border border-slate-200 p-5 hover:bg-slate-50 transition"
              >
                <p className="text-3xl">➕</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Add Transaction
                </p>
              </a>

              <a
                href="/budget"
                className="rounded-xl border border-slate-200 p-5 hover:bg-slate-50 transition"
              >
                <p className="text-3xl">💰</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Budget
                </p>
              </a>

              <a
                href="/analytics"
                className="rounded-xl border border-slate-200 p-5 hover:bg-slate-50 transition"
              >
                <p className="text-3xl">📊</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Analytics
                </p>
              </a>

            </div>

          </div>

        {/* BUDGET PROGRESS */}
        <div className="bg-white rounded-2xl border shadow-sm p-6">

          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            Monthly Budget Progress
          </h2>

          <div className="flex justify-between text-sm text-slate-600">
            <span>
              ₹{expenses.toLocaleString()} spent
            </span>

            <span>
              ₹{budget.toLocaleString()} budget
            </span>
          </div>

          <div className="mt-4 h-4 w-full rounded-full bg-slate-200 overflow-hidden">

            <div
              className={`h-full transition-all duration-500 ${
                progress < 70
                  ? "bg-emerald-500"
                  : progress < 90
                  ? "bg-yellow-500"
                  : "bg-red-500"
              }`}
              style={{ width: `${progress}%` }}
            />

          </div>

          <div className="mt-4 flex justify-between">

            <span className="text-sm text-slate-600">
              {progress.toFixed(1)}% Used
            </span>

            <span
              className={`text-sm font-medium ${
                remaining >= 0
                  ? "text-emerald-600"
                  : "text-red-600"
              }`}
            >
              Remaining ₹{remaining.toLocaleString()}
            </span>

          </div>

        </div>  

        {/* MONTHLY SPENDING */}
        <div className="bg-white rounded-2xl border shadow-sm p-6">

          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            Monthly Spending by Category
          </h2>

          {Object.keys(categoryTotals).length === 0 ? (

            <p className="text-slate-500">
              No expenses recorded.
            </p>

          ) : (

            <div className="space-y-4">

              {Object.entries(categoryTotals).map(([category, amount]) => (

                <div
                  key={category}
                  className="flex items-center justify-between"
                >

                  <div className="flex items-center gap-3">

                    <span className="text-2xl">
                      {{
                        Food: "🍔",
                        Shopping: "🛍️",
                        Education: "🎓",
                        Transport: "🚌",
                        Entertainment: "🎬",
                        Salary: "💼",
                        Freelance: "💻",
                      }[category] || "💰"}
                    </span>

                    <span className="font-medium text-slate-900">
                      {category}
                    </span>

                  </div>

                  <span className="font-semibold text-red-600">
                    ₹{amount.toLocaleString()}
                  </span>

                </div>

              ))}

              <hr className="my-4" />

              <div className="flex justify-between font-semibold text-slate-900">

                <span>Total Categories</span>

                <span>
                  {Object.keys(categoryTotals).length}
                </span>

              </div>

            </div>

          )}

        </div>

        {/* RECENT TRANSACTIONS */}
        <div className="bg-white rounded-2xl border shadow-sm p-6">

          

          <h2 className="text-lg font-semibold mb-5 text-slate-900">
            Recent Transactions
          </h2>

          <div className="space-y-4">

            {recentTransactions.length === 0 ? (

              <p className="text-slate-500">
                No transactions yet.
              </p>

            ) : (

              recentTransactions.map((transaction) => (

                <div
                  key={transaction.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                >

                  <div>

                    <p className="font-medium text-slate-900">
                      {transaction.category}
                    </p>

                    <p className="text-sm text-slate-500">
                      {transaction.date}
                    </p>

                  </div>

                  <p
                    className={`font-semibold ${
                      transaction.type === "Income"
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {transaction.type === "Income" ? "+" : "-"}₹
                    {transaction.amount.toLocaleString()}
                  </p>

                </div>

              ))

            )}

          </div>

        </div>

        <div className="mt-6 flex justify-end">

          <a
            href="/transactions"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition"
          >
            View All Transactions →
          </a>

        </div>

        {/* AI INSIGHTS */}
        <AIInsights />

      </main>
    </div>
  );
}