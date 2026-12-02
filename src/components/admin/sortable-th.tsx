"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { cn } from "@/lib/utils";

export type SortDirection = "asc" | "desc";

export function SortableTh({
  label,
  column,
  activeColumn,
  direction,
  onSort,
  className,
}: {
  label: string;
  column: string;
  activeColumn: string;
  direction: SortDirection;
  onSort: (column: string) => void;
  className?: string;
}) {
  const active = activeColumn === column;
  const Icon = active ? (direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;

  return (
    <th className={cn("px-4 py-3 font-semibold", className)}>
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex items-center gap-1 transition-colors",
          active ? "text-[#032842]" : "hover:text-[#032842]/70",
        )}
      >
        {label}
        <Icon
          className={cn("h-3 w-3", active ? "opacity-80" : "opacity-35")}
          strokeWidth={2}
        />
      </button>
    </th>
  );
}

export function toggleSort(
  currentColumn: string,
  currentDirection: SortDirection,
  nextColumn: string,
): { column: string; direction: SortDirection } {
  if (currentColumn === nextColumn) {
    return {
      column: currentColumn,
      direction: currentDirection === "asc" ? "desc" : "asc",
    };
  }
  return { column: nextColumn, direction: "asc" };
}
