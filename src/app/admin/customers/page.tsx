"use client";

import { useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

// Mock data
const mockCustomers = [
  {
    id: "1",
    name: "আহমেদ হাসান",
    phone: "01712345678",
    email: "ahmed@example.com",
    totalSpent: 25000,
    orderCount: 12,
    status: "ACTIVE",
    riskLevel: "LOW",
    tags: ["VIP"],
  },
  {
    id: "2",
    name: "ফাতিমা খান",
    phone: "01812345678",
    email: "fatima@example.com",
    totalSpent: 42000,
    orderCount: 18,
    status: "ACTIVE",
    riskLevel: "LOW",
    tags: ["VIP", "Wholesale"],
  },
  {
    id: "3",
    name: "রহিম উদ্দিন",
    phone: "01912345678",
    email: null,
    totalSpent: 8000,
    orderCount: 3,
    status: "ACTIVE",
    riskLevel: "MEDIUM",
    tags: [],
  },
  {
    id: "4",
    name: "নাজমা বেগম",
    phone: "01612345678",
    email: "nazma@example.com",
    totalSpent: 15000,
    orderCount: 7,
    status: "BLOCKED",
    riskLevel: "HIGH",
    tags: ["Fraud"],
  },
  {
    id: "5",
    name: "করিম সাহেব",
    phone: "01512345678",
    email: null,
    totalSpent: 62000,
    orderCount: 25,
    status: "ACTIVE",
    riskLevel: "LOW",
    tags: ["VIP"],
  },
];

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedRisk, setSelectedRisk] = useState("All");

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "LOW":
        return "green";
      case "MEDIUM":
        return "yellow";
      case "HIGH":
        return "red";
      case "BLACKLISTED":
        return "red";
      default:
        return "gray";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500">Manage your customer relationships</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export
          </button>
          <Link
            href="/customers/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Add Customer
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Customers</p>
          <p className="text-2xl font-bold text-gray-900">2,456</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-green-600">2,380</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">VIP Customers</p>
          <p className="text-2xl font-bold text-purple-600">156</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">High Risk</p>
          <p className="text-2xl font-bold text-red-600">23</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">New This Month</p>
          <p className="text-2xl font-bold text-blue-600">145</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by name, phone, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-10 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
            <option>Blocked</option>
          </select>
          <select
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option>All Risk Levels</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Customer
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Contact
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Orders
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Total Spent
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Risk
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Tags
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {mockCustomers.map((customer) => (
              <tr
                key={customer.id}
                className="hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() =>
                  (window.location.href = `/customers/${customer.id}`)
                }
              >
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-medium text-indigo-600">
                      {customer.name.charAt(0)}
                    </div>
                    <Link
                      href={`/customers/${customer.id}`}
                      className="font-medium text-gray-900 hover:text-indigo-600"
                    >
                      {customer.name}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="text-sm text-gray-900">{customer.phone}</p>
                  <p className="text-xs text-gray-500">
                    {customer.email || "No email"}
                  </p>
                </td>
                <td className="px-4 py-4 text-sm text-gray-900">
                  {customer.orderCount} orders
                </td>
                <td className="px-4 py-4 text-right font-medium text-gray-900">
                  {formatCurrency(customer.totalSpent)}
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium bg-${getRiskColor(customer.riskLevel)}-100 text-${getRiskColor(customer.riskLevel)}-700`}
                  >
                    {customer.riskLevel}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-1">
                    {customer.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          tag === "VIP"
                            ? "bg-purple-100 text-purple-700"
                            : tag === "Fraud"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                      customer.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : customer.status === "BLOCKED"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {customer.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3">
          <div className="text-sm text-gray-500">
            Showing 1 to {mockCustomers.length} of {mockCustomers.length}{" "}
            results
          </div>
          <div className="flex gap-1">
            <button
              className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
              disabled
            >
              Previous
            </button>
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-sm text-white">
              1
            </button>
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
