"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
} from "firebase/firestore";

export default function TransactionsPage() {

    const [type, setType] = useState("Expense");

    const [category, setCategory] = useState("Food");

    const expenseCategories = [
      "Food",
      "Transport",
      "Shopping",
      "Entertainment",
      "Education",
      "Bills",
      "Healthcare",
      "Other",
    ];

    const incomeCategories = [
      "Salary",
      "Freelance",
      "Bonus",
      "Investment",
      "Gift",
      "Other",
    ];

    const [amount, setAmount] = useState("");

    const [date, setDate] = useState("");

    const [notes, setNotes] = useState("");

    const [editingId, setEditingId] = useState<string | null>(null);

    console.log("Current editingId:", editingId);

    const [transactions, setTransactions] = useState<
      {
        id: string;
        type: string;
        category: string;
        amount: number;
        date: string;
        notes: string;
      }[]
    >([]);

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("All Time");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    useEffect(() => {
      loadTransactions();
    }, []);

    async function loadTransactions() {
      

      try {
        

        const querySnapshot = await getDocs(collection(db, "transactions"));

        

        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as {
            type: string;
            category: string;
            amount: number;
            date: string;
            notes: string;
          }),
        }));

        

        setTransactions(data);

        
      } catch (error) {
        console.error("Firestore Error:", error);
      }
    }

    async function handleDeleteTransaction(id: string) {
      try {
        await deleteDoc(doc(db, "transactions", id));

        setTransactions((prev) =>
          prev.filter((transaction) => transaction.id !== id)
        );

        console.log("Transaction deleted successfully.");
      } catch (error) {
        console.error("Error deleting transaction:", error);
      }
    }

    function handleEditTransaction(transaction: {

      id: string;
      type: string;
      category: string;
      amount: number;
      date: string;
      notes: string;
    }) {

      console.log("Editing ID:", transaction.id);
      setEditingId(transaction.id);

      setType(transaction.type);

      if (transaction.type === "Expense") {
        if (!expenseCategories.includes(transaction.category)) {
          setCategory(expenseCategories[0]);
        } else {
          setCategory(transaction.category);
        }
      } else {
        if (!incomeCategories.includes(transaction.category)) {
          setCategory(incomeCategories[0]);
        } else {
          setCategory(transaction.category);
        }
      }
      setAmount(transaction.amount.toString());
      setDate(transaction.date);
      setNotes(transaction.notes);
    }

    async function handleAddTransaction() {
      if (!amount || !date) {
        alert("Please enter both amount and date.");
        return;
      }

      const transactionData = {
        type,
        category,
        amount: Number(amount),
        date,
        notes,
      };

      try {
        if (editingId) {
          // Update existing transaction
          await updateDoc(
            doc(db, "transactions", editingId),
            transactionData
          );

          console.log("Transaction updated!");
        } else {
          // Add new transaction
          await addDoc(
            collection(db, "transactions"),
            transactionData
          );

          console.log("Transaction added!");
        }

        // Reload data
        await loadTransactions();

        // Reset form
        setEditingId(null);
        setType("Expense");
        setCategory("Food");
        setAmount("");
        setDate("");
        setNotes("");
      } catch (error) {
        console.error(error);
      }
    }

    


  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">

      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-slate-900">
            Transactions
          </h1>

          <p className="mt-2 text-slate-600">
            Add, manage and review your financial transactions.
          </p>
        </div>

        <div className="mt-6">

          <label className="mb-2 block text-sm font-medium text-slate-700">
            Search
          </label>

          <input
            type="text"
            placeholder="Search by category, notes, or type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none"
          />

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Type
              </label>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none"
              >
                <option>All</option>
                <option>Income</option>
                <option>Expense</option>
              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Category
              </label>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none"
              >
                <option>All</option>
                <option>Food</option>
                <option>Shopping</option>
                <option>Education</option>
                <option>Transport</option>
                <option>Entertainment</option>
                <option>Salary</option>
                <option>Freelance</option>
              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Time Period
              </label>

              <select
                value={dateFilter}
                onChange={(e) => {
                  const value = e.target.value;

                  setDateFilter(value);

                  if (value !== "Custom") {
                    setFromDate("");
                    setToDate("");
                  }
                }}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none"
              >
                <option>All Time</option>
                <option>Today</option>
                <option>This Week</option>
                <option>This Month</option>
                <option>Last Month</option>
                <option>This Year</option>
                <option>Custom</option>
              </select>

            </div>

          </div>

          {dateFilter === "Custom" && (

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  From Date
                </label>

                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  To Date
                </label>

                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none"
                />

              </div>

            </div>

          )}

        </div>

        {/* Add Transaction Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">

          <h2 className="text-2xl font-semibold text-slate-900 mb-6">
            Add New Transaction
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                Transaction Type
              </label>

              <select
                value={type}
                onChange={(e) => {
                  const selectedType = e.target.value;
                  setType(selectedType);

                  if (selectedType === "Expense") {
                    setCategory(expenseCategories[0]);
                  } else {
                    setCategory(incomeCategories[0]);
                  }
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900"
              >
                <option>Expense</option>
                <option>Income</option>
             </select>

            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900"
              >
                {(type === "Expense"
                  ? expenseCategories
                  : incomeCategories
                ).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>


            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                Amount
              </label>

              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-500"
              />

            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                Date
              </label>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900"
              />
            </div>

          </div>

          {/* Notes */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-slate-800 mb-2">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Optional notes..."
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-500"
            />
          </div>

          {/* Button */}
          <div className="mt-8">
            <button
              onClick={handleAddTransaction}
              className="rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 transition"
            >
              {editingId ? "Update Transaction" : "Add Transaction"}
            </button>
          </div>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">



          <h2 className="text-2xl font-semibold text-slate-900 mb-6">
            Transaction History
          </h2>

          {transactions.length === 0 ? (

            <p className="text-slate-500">
              No transactions added yet.
            </p>

          ) : (

            <table className="w-full">

              <thead>

                <tr className="border-b">

                  <th className="text-left py-3">Type</th>

                  <th className="text-left py-3">Category</th>

                  <th className="text-left py-3">Amount</th>

                  <th className="text-left py-3">Date</th>

                  <th className="text-left py-3">Notes</th>

                  <th className="text-center py-3">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {transactions
                  .filter((transaction) => {
                    const query = search.toLowerCase();

                    const matchesSearch =
                      transaction.category.toLowerCase().includes(query) ||
                      transaction.type.toLowerCase().includes(query) ||
                      (transaction.notes || "").toLowerCase().includes(query);

                    const matchesType =
                      typeFilter === "All" ||
                      transaction.type === typeFilter;

                    const matchesCategory =
                      categoryFilter === "All" ||
                      transaction.category === categoryFilter;

                    
                      

                      const today = new Date();
                      const transactionDate = new Date(transaction.date);

                      const startOfToday = new Date(
                        today.getFullYear(),
                        today.getMonth(),
                        today.getDate()
                      );

                      const endOfToday = new Date(startOfToday);
                      endOfToday.setDate(endOfToday.getDate() + 1);

                      const startOfWeek = new Date(today);
                      startOfWeek.setDate(today.getDate() - today.getDay());

                      const endOfWeek = new Date(startOfWeek);
                      endOfWeek.setDate(startOfWeek.getDate() + 7);

                      const thisMonth =
                        transactionDate.getFullYear() === today.getFullYear() &&
                        transactionDate.getMonth() === today.getMonth();

                      const lastMonthDate = new Date(today);
                      lastMonthDate.setMonth(today.getMonth() - 1);

                      const lastMonth =
                        transactionDate.getFullYear() === lastMonthDate.getFullYear() &&
                        transactionDate.getMonth() === lastMonthDate.getMonth();

                      const thisYear =
                        transactionDate.getFullYear() === today.getFullYear();

                      const customRange =
                        (!fromDate || transactionDate >= new Date(fromDate)) &&
                        (!toDate || transactionDate <= new Date(toDate));

                      const matchesDate =
                        dateFilter === "All Time" ||
                        (dateFilter === "Today" &&
                          transactionDate >= startOfToday &&
                          transactionDate < endOfToday) ||
                        (dateFilter === "This Week" &&
                          transactionDate >= startOfWeek &&
                          transactionDate < endOfWeek) ||
                        (dateFilter === "This Month" && thisMonth) ||
                        (dateFilter === "Last Month" && lastMonth) ||
                        (dateFilter === "This Year" && thisYear) ||
                        (dateFilter === "Custom" && customRange);

                    return (
                      matchesSearch &&
                      matchesType &&
                      matchesCategory &&
                      matchesDate
                    );
                  })
                  .map((transaction) => (

                  <tr
                    key={transaction.id}
                    className="border-b"
                  >

                    <td className="py-3">
                      {transaction.type}
                    </td>

                    <td className="py-3">
                      {transaction.category}
                    </td>

                    <td className="py-3 font-semibold">
                      ₹{transaction.amount}
                    </td>

                    <td className="py-3">
                      {transaction.date}
                    </td>

                    <td className="py-3">
                      {transaction.notes || "-"}
                    </td>

                    <td className="py-3">

                      <div className="flex gap-2 justify-center">

                        <button
                          onClick={() => {
                            console.log("Edit button clicked");
                            handleEditTransaction(transaction);
                          }}
                          className="rounded-lg bg-blue-500 px-3 py-1 text-sm font-medium text-white hover:bg-blue-600 transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteTransaction(transaction.id)}
                          className="rounded-lg bg-red-500 px-3 py-1 text-sm font-medium text-white hover:bg-red-600 transition"
                        >
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      </main>

    </div>
  );
}