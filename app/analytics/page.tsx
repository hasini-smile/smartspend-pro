"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { ChartData } from "chart.js";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function AnalyticsPage() {

    const [barChartData, setBarChartData] = useState<ChartData<"bar">>({
    labels: [],
    datasets: [
        {
        label: "Expenses",
        data: [],
        backgroundColor: [],
        },
    ],
    });

    const [pieChartData, setPieChartData] = useState<ChartData<"pie">>({
    labels: [],
    datasets: [
        {
        data: [],
        backgroundColor: [],
        },
    ],
    });

    const [lineChartData, setLineChartData] = useState<ChartData<"line">>({
    labels: [],
    datasets: [
        {
        label: "Expenses",
        data: [],
        borderColor: "#3b82f6",
        backgroundColor: "#3b82f6",
        tension: 0.3,
        },
    ],
    });

    useEffect(() => {
    const unsubscribe = onSnapshot(
        collection(db, "transactions"),
        (snapshot) => {
        const categoryTotals: Record<string, number> = {};
        const monthlyTotals: Record<string, number> = {};
        const categoryColors: Record<string, string> = {
        Food: "#10b981",          // Green
        Transport: "#3b82f6",     // Blue
        Shopping: "#f59e0b",      // Orange
        Entertainment: "#ef4444", // Red
        Education: "#8b5cf6",     // Purple
        Salary: "#06b6d4",        // Cyan
        Freelance: "#ec4899",     // Pink
        };

        snapshot.forEach((doc) => {
            const transaction = doc.data();

            if (transaction.type === "Expense") {
            const category = transaction.category;

            const month = transaction.date.substring(0, 7);

            monthlyTotals[month] =
              (monthlyTotals[month] || 0) +
              Number(transaction.amount);

            categoryTotals[category] =
                (categoryTotals[category] || 0) +
                Number(transaction.amount);
            }
        });

        const labels = Object.keys(categoryTotals);

        setBarChartData({
        labels,
        datasets: [
            {
            label: "Expenses",
            data: Object.values(categoryTotals),
            backgroundColor: labels.map(
                (label) => categoryColors[label] || "#64748b"
            ),
            },
        ],
        });

        setPieChartData({
        labels,
        datasets: [
            {
            data: Object.values(categoryTotals),
            backgroundColor: labels.map(
                (label) => categoryColors[label] || "#64748b"
            ),
            },
        ],
        });

        const months = Object.keys(monthlyTotals).sort();

        setLineChartData({
        labels: months,
        datasets: [
            {
            label: "Expenses",
            data: months.map((month) => monthlyTotals[month]),
            borderColor: "#3b82f6",
            backgroundColor: "#3b82f6",
            tension: 0.3,
            },
        ],
        });
        }


    );

    return () => unsubscribe();
    }, []);

    
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">

        <h1 className="text-4xl font-bold text-slate-900">
          Analytics
        </h1>

        <p className="mt-2 text-slate-600">
          Visualize your financial data with interactive charts.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-semibold">
            Monthly Expenses
          </h2>

            <div className="mt-8">
                <Bar
                    data={barChartData}
                    options={{
                        plugins: {
                        legend: {
                            display: false,
                        },
                        },
                    }}
                    />
            </div>

        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">


            <h2 className="text-2xl font-semibold">
                Expense Distribution
            </h2>

            <div className="mt-8 flex justify-center">
                <div className="w-96">
                <Pie
                    data={pieChartData}
                    options={{
                    plugins: {
                        legend: {
                        position: "bottom",
                        },
                    },
                    }}
                />
                </div>
            </div>
        </div>
        

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="text-2xl font-semibold">
            Monthly Spending Trend
        </h2>

        <div className="mt-8">

            <Line
            data={lineChartData}
            options={{
                plugins: {
                legend: {
                    display: false,
                },
                },
            }}
            />

        </div>

        </div>        

      </main>
    </div>
  );
}