"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

interface FloatingMenuProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  matchTriggerWidth?: boolean;
  minWidth?: number;
}

function FloatingMenu({
  anchorRef,
  open,
  onClose,
  options,
  value,
  onChange,
  matchTriggerWidth = false,
  minWidth = 190,
}: FloatingMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width?: number;
    minWidth: number;
    maxHeight: number;
  } | null>(null);

  const updatePosition = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const gap = 6;
    const estimatedMenuHeight = Math.min(options.length * 36 + 12, 280);

    const spaceBelow = viewportH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward = spaceBelow < Math.min(estimatedMenuHeight, 180) && spaceAbove > spaceBelow;

    const maxHeight = Math.max(140, Math.min(280, openUpward ? spaceAbove - gap : spaceBelow - gap));
    const targetMinWidth = matchTriggerWidth ? Math.max(rect.width, minWidth) : minWidth;

    let left = rect.left;
    const effectiveWidth = matchTriggerWidth ? rect.width : Math.max(rect.width, targetMinWidth);
    if (left + effectiveWidth > viewportW - 12) {
      left = Math.max(12, viewportW - effectiveWidth - 12);
    }

    const actualHeight = menuRef.current?.offsetHeight || Math.min(estimatedMenuHeight, maxHeight);
    const top = openUpward ? Math.max(12, rect.top - actualHeight - gap) : rect.bottom + gap;

    setCoords({
      top,
      left,
      width: matchTriggerWidth ? rect.width : undefined,
      minWidth: targetMinWidth,
      maxHeight,
    });
  }, [anchorRef, matchTriggerWidth, minWidth, options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const raf = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(raf);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        anchorRef.current &&
        !anchorRef.current.contains(target)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };

    const handleViewportChange = () => updatePosition();

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [open, onClose, anchorRef, updatePosition]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={menuRef}
      role="listbox"
      style={{
        position: "fixed",
        top: coords ? `${coords.top}px` : "-9999px",
        left: coords ? `${coords.left}px` : "-9999px",
        width: coords?.width ? `${coords.width}px` : undefined,
        minWidth: coords ? `${coords.minWidth}px` : `${minWidth}px`,
        maxWidth: "min(340px, calc(100vw - 24px))",
        maxHeight: coords ? `${coords.maxHeight}px` : "280px",
      }}
      className="z-[150] overflow-y-auto no-scrollbar rounded-2xl bg-white dark:bg-[#111f2c] border border-slate-200/90 dark:border-slate-700/70 shadow-xl shadow-slate-900/12 p-1.5 animate-in fade-in-0 zoom-in-95 duration-100"
    >
      {options.map((opt) => {
        const selected = String(opt.value) === String(value);
        return (
          <button
            key={opt.value}
            type="button"
            role="option"
            aria-selected={selected}
            onClick={() => {
              onChange(opt.value);
              onClose();
            }}
            className={`w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
              selected
                ? "bg-[#EAF5F2] dark:bg-emerald-950/60 text-[#0A5C4C] dark:text-emerald-300 font-bold"
                : "text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100/90 dark:hover:bg-slate-800/70"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="truncate">{opt.label}</div>
              {opt.description && (
                <div className="text-[11px] font-normal text-slate-400 dark:text-slate-400 truncate mt-0.5">
                  {opt.description}
                </div>
              )}
            </div>
            {selected && (
              <Check className="w-3.5 h-3.5 text-[#0A5C4C] dark:text-emerald-400 shrink-0 stroke-[2.5]" />
            )}
          </button>
        );
      })}
    </div>,
    document.body
  );
}

/* ------------------------------------------------------------------ */
/* FormSelect: Clean full-width dropdown for forms & modals           */
/* ------------------------------------------------------------------ */
interface FormSelectProps {
  value: string | number;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function FormSelect({
  value,
  onChange,
  options,
  placeholder = "Select option",
  className = "",
  disabled = false,
  size = "md",
}: FormSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedOption = options.find((o) => String(o.value) === String(value));
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  const heightClass = size === "sm" ? "h-8 px-2.5 text-xs rounded-lg" : "py-2.5 px-3.5 text-xs rounded-xl";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 bg-slate-50 hover:bg-slate-100/70 dark:bg-[#162838] border transition-all text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${heightClass} ${
          open
            ? "border-[#0A5C4C] ring-2 ring-[#0A5C4C]/12 bg-white dark:bg-[#111f2c]"
            : "border-slate-200 dark:border-slate-700/70"
        } ${className}`}
      >
        <span
          className={`truncate ${
            selectedOption
              ? "font-semibold text-slate-800 dark:text-slate-100"
              : "text-slate-400"
          }`}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#0A5C4C]" : ""
          }`}
        />
      </button>

      <FloatingMenu
        anchorRef={triggerRef}
        open={open}
        onClose={() => setOpen(false)}
        options={options}
        value={String(value)}
        onChange={onChange}
        matchTriggerWidth
        minWidth={140}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* MultiFormSelect: Dropdown box with "None" default & multi-select   */
/* ------------------------------------------------------------------ */
interface MultiFormSelectProps {
  values: string[];
  onChange: (values: string[]) => void;
  options: SelectOption[];
  noneLabel?: string;
  className?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function MultiFormSelect({
  values,
  onChange,
  options,
  noneLabel = "None",
  className = "",
  disabled = false,
  size = "md",
}: MultiFormSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const gap = 6;
    const estimatedMenuHeight = Math.min((options.length + 1) * 38 + 12, 280);

    const spaceBelow = viewportH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward =
      spaceBelow < Math.min(estimatedMenuHeight, 180) && spaceAbove > spaceBelow;

    const maxHeight = Math.max(
      140,
      Math.min(280, openUpward ? spaceAbove - gap : spaceBelow - gap)
    );

    let left = rect.left;
    const width = Math.max(rect.width, 200);
    if (left + width > viewportW - 12) {
      left = Math.max(12, viewportW - width - 12);
    }

    const actualHeight =
      menuRef.current?.offsetHeight || Math.min(estimatedMenuHeight, maxHeight);
    const top = openUpward
      ? Math.max(12, rect.top - actualHeight - gap)
      : rect.bottom + gap;

    setCoords({ top, left, width: rect.width, maxHeight });
  }, [options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const raf = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(raf);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  const selectedLabels = options
    .filter((o) => values.includes(o.value))
    .map((o) => o.label);

  const displayLabel =
    selectedLabels.length === 0 ? noneLabel : selectedLabels.join(", ");

  const heightClass =
    size === "sm"
      ? "h-8 px-2.5 text-xs rounded-lg"
      : "py-2.5 px-3.5 text-xs rounded-xl";

  const toggleOption = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 bg-slate-50 hover:bg-slate-100/70 dark:bg-[#162838] border transition-all text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${heightClass} ${
          open
            ? "border-[#0A5C4C] ring-2 ring-[#0A5C4C]/12 bg-white dark:bg-[#111f2c]"
            : "border-slate-200 dark:border-slate-700/70"
        } ${className}`}
      >
        <span
          className={`truncate ${
            selectedLabels.length > 0
              ? "font-semibold text-slate-800 dark:text-slate-100"
              : "font-medium text-slate-500 dark:text-slate-400"
          }`}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#0A5C4C]" : ""
          }`}
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-multiselectable="true"
            style={{
              position: "fixed",
              top: coords ? `${coords.top}px` : "-9999px",
              left: coords ? `${coords.left}px` : "-9999px",
              width: coords ? `${coords.width}px` : undefined,
              minWidth: "200px",
              maxWidth: "min(420px, calc(100vw - 24px))",
              maxHeight: coords ? `${coords.maxHeight}px` : "280px",
            }}
            className="z-[150] overflow-y-auto no-scrollbar rounded-2xl bg-white dark:bg-[#111f2c] border border-slate-200/90 dark:border-slate-700/70 shadow-xl shadow-slate-900/12 p-1.5 animate-in fade-in-0 zoom-in-95 duration-100"
          >
            {/* Default "None" reset option */}
            <button
              type="button"
              role="option"
              aria-selected={values.length === 0}
              onClick={() => {
                onChange([]);
                setOpen(false);
              }}
              className={`w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                values.length === 0
                  ? "bg-[#EAF5F2] dark:bg-emerald-950/60 text-[#0A5C4C] dark:text-emerald-300 font-bold"
                  : "text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-100/90 dark:hover:bg-slate-800/70"
              }`}
            >
              <span>{noneLabel}</span>
              {values.length === 0 && (
                <Check className="w-3.5 h-3.5 text-[#0A5C4C] dark:text-emerald-400 shrink-0 stroke-[2.5]" />
              )}
            </button>

            {options.length > 0 && (
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
            )}

            {options.map((opt) => {
              const selected = values.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => toggleOption(opt.value)}
                  className={`w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#EAF5F2] dark:bg-emerald-950/60 text-[#0A5C4C] dark:text-emerald-300 font-bold"
                      : "text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100/90 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{opt.label}</div>
                    {opt.description && (
                      <div className="text-[11px] font-normal text-slate-400 dark:text-slate-400 truncate mt-0.5">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {selected && (
                    <Check className="w-3.5 h-3.5 text-[#0A5C4C] dark:text-emerald-400 shrink-0 stroke-[2.5]" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* PillFilterSelect: Clean toolbar filter pill ("Subject: All ▾")     */
/* ------------------------------------------------------------------ */
interface PillFilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}

export function PillFilterSelect({
  label,
  value,
  onChange,
  options,
}: PillFilterSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedOption = options.find((o) => o.value === value) || options[0];
  const isActive =
    value !== "all" &&
    value !== "All" &&
    !value.endsWith(": All") &&
    value !== "";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs cursor-pointer transition-all select-none ${
          open
            ? "bg-white dark:bg-[#111f2c] border-[#0A5C4C] ring-2 ring-[#0A5C4C]/12 text-[#0A5C4C]"
            : isActive
            ? "bg-[#EAF5F2] dark:bg-emerald-950/50 border-[#0A5C4C]/35 text-[#0A5C4C] dark:text-emerald-300"
            : "bg-white dark:bg-[#111f2c] border-slate-200 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70"
        }`}
      >
        <span className="font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
          {label}:
        </span>
        <span className="font-bold text-slate-800 dark:text-slate-100 max-w-[140px] truncate">
          {selectedOption?.label ?? value}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#0A5C4C]" : ""
          }`}
        />
      </button>

      <FloatingMenu
        anchorRef={triggerRef}
        open={open}
        onClose={() => setOpen(false)}
        options={options}
        value={value}
        onChange={onChange}
        minWidth={200}
      />
    </>
  );
}
