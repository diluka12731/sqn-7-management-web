"use client";

import React from "react";

interface Column {
  key: string;
  label: string;
  width?: string;
  align?: "left" | "center" | "right";
}

interface TableProps<T extends Record<string, unknown>> {
  columns: Column[];
  data: T[];
  onRowClick?: (row: T, rowIdx: number) => void;
  loading?: boolean;
  emptyMessage?: string;
  striped?: boolean;
  hover?: boolean;
  className?: string;
}

export default function Table<T extends Record<string, unknown>>({
  columns,
  data,
  onRowClick,
  loading = false,
  emptyMessage = "No data available",
  striped = true,
  hover = true,
  className = "",
}: TableProps<T>) {
  const alignClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin">
          <svg
            className="w-8 h-8 text-blue-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-label="Loading table data"
            role="status"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-gray-500">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto rounded-lg border border-gray-200 ${className}`}>
      <table className="w-full">
        <thead>
          <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-6 py-4 font-semibold text-gray-900 ${
                  alignClass[column.align || "left"]
                } ${column.width ? `w-${column.width}` : ""}`}
                style={{ width: column.width }}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              onClick={() => onRowClick?.(row, idx)}
              className={`
                border-b border-gray-200 last:border-0
                ${striped && idx % 2 === 0 ? "bg-gray-50" : ""}
                ${hover && onRowClick ? "hover:bg-blue-50 cursor-pointer" : ""}
                transition-colors
              `}
            >
              {columns.map((column) => (
                <td
                  key={`${idx}-${column.key}`}
                  className={`px-6 py-4 text-gray-700 ${
                    alignClass[column.align || "left"]
                  }`}
                >
                  {String(row[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
