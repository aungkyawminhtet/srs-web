"use client";

import React from "react";
import { Search, X, RotateCcw } from "lucide-react";
import { PillFilterSelect, type SelectOption } from "@/components/shared/CustomSelect";

/* ------------------------------------------------------------------ */
/* Compact search input (fixed width, never stretches across the page) */
/* ------------------------------------------------------------------ */
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}: SearchInputProps) {
  return (
    <div className={`relative w-full sm:w-64 shrink-0 ${className}`}>
      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 pl-8.5 pr-8 bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pill-style custom popover filter select ("Subject: All Subjects ▾") */
/* ------------------------------------------------------------------ */
export type FilterOption = SelectOption;

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
}

export function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <PillFilterSelect
      label={label}
      value={value}
      onChange={onChange}
      options={options}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar container: compact search on left, filters + reset on right */
/* ------------------------------------------------------------------ */
interface TableToolbarProps {
  search?: React.ReactNode;
  children?: React.ReactNode;
  onReset?: () => void;
  showReset?: boolean;
  right?: React.ReactNode;
}

export function TableToolbar({
  search,
  children,
  onReset,
  showReset,
  right,
}: TableToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 border-b border-slate-100 bg-white">
      <div className="flex flex-wrap items-center gap-2">
        {search}
        {!search && children}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {search && children}
        {onReset && showReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 h-9 px-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
        {right}
      </div>
    </div>
  );
}
