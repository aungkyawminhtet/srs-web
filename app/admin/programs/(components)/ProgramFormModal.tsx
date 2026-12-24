"use client";

import React from "react";
import { Layers, Loader2, Plus, Trash2, X } from "lucide-react";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { FormSelect, MultiFormSelect } from "@/components/shared/CustomSelect";
import type { TutorItem } from "@/lib/api/types";
import {
  ICON_OPTIONS,
  STATE_OPTIONS,
  type AdminProgramFormState,
} from "@/constants/admin/programs";

interface ProgramFormModalProps {
  open: boolean;
  formMode: "create" | "edit";
  formState: AdminProgramFormState;
  setFormState: React.Dispatch<React.SetStateAction<AdminProgramFormState>>;
  formError: string | null;
  isSaving: boolean;
  subjectSelectOptions: { value: string; label: string }[];
  dynamicLevelOptions: string[];
  dynamicFormatOptions: string[];
  tutors: TutorItem[];
  isAddingSubject: boolean;
  setIsAddingSubject: React.Dispatch<React.SetStateAction<boolean>>;
  newSubjectName: string;
  setNewSubjectName: React.Dispatch<React.SetStateAction<string>>;
  isCreatingSubject: boolean;
  onQuickAddSubject: () => void;
  onSubjectSelect: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProgramFormModal({
  open,
  formMode,
  formState,
  setFormState,
  formError,
  isSaving,
  subjectSelectOptions,
  dynamicLevelOptions,
  dynamicFormatOptions,
  tutors,
  isAddingSubject,
  setIsAddingSubject,
  newSubjectName,
  setNewSubjectName,
  isCreatingSubject,
  onQuickAddSubject,
  onSubjectSelect,
  onClose,
  onSubmit,
}: ProgramFormModalProps) {
  if (!open) return null;

  const selectedSubjectValue = formState.subjectId
    ? formState.subjectId
    : formState.subject && formState.subject !== "General"
      ? formState.subject
      : "none";

  const resolvedSubjectOptions = subjectSelectOptions.some(
    (o) => o.value === selectedSubjectValue,
  )
    ? subjectSelectOptions
    : [
        subjectSelectOptions[0],
        {
          value: formState.subjectId || formState.subject,
          label: formState.subject,
        },
        ...subjectSelectOptions.slice(1),
      ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-full cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5 pr-8">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
            {formMode === "edit"
              ? "Manage Program Detail Page"
              : "Curriculum Builder"}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display mt-0.5">
            {formMode === "edit"
              ? `Edit ${formState.name}`
              : "Create New Program"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Every field below controls what learners see on the public program
            detail page (overview, summary sidebar, outcomes, curriculum
            breakdown, and mentors).
          </p>
        </div>

        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {formError}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-6 text-xs">
          {/* 1. Visual & Core Identity */}
          <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
            <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
              1. Program Identity &amp; Connected Subject
            </div>

            <ImageUploadField
              label="Course Cover Banner / Thumbnail"
              value={formState.thumbnail}
              onChange={(url) => setFormState({ ...formState, thumbnail: url })}
              folder="programs"
              aspectRatio="banner"
              helperText="16:9 banner displayed at top of program detail page."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Program Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState({ ...formState, name: e.target.value })
                  }
                  placeholder="Enter program title"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Subtitle / Headline (optional)
                </label>
                <input
                  type="text"
                  value={formState.headline}
                  onChange={(e) =>
                    setFormState({ ...formState, headline: e.target.value })
                  }
                  placeholder="Enter subtitle"
                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">
                    Connected Subject
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingSubject((prev) => !prev)}
                    className="text-[11px] font-bold text-sky-600 hover:text-sky-700 cursor-pointer"
                  >
                    {isAddingSubject ? "Cancel" : "+ New Subject"}
                  </button>
                </div>
                <FormSelect
                  value={selectedSubjectValue}
                  onChange={onSubjectSelect}
                  options={resolvedSubjectOptions}
                  className="bg-white"
                />
                {isAddingSubject && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onQuickAddSubject();
                        }
                      }}
                      placeholder="Enter new subject name"
                      className="flex-1 px-3 py-1.5 bg-white border border-sky-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={onQuickAddSubject}
                      disabled={isCreatingSubject || !newSubjectName.trim()}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isCreatingSubject ? "..." : "Add"}
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Grade / Learner Level
                </label>
                <input
                  type="text"
                  list="program-level-suggestions"
                  value={formState.grades}
                  onChange={(e) =>
                    setFormState({ ...formState, grades: e.target.value })
                  }
                  placeholder="Enter level or age"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                />
                <datalist id="program-level-suggestions">
                  {dynamicLevelOptions.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Badge Icon
                </label>
                <FormSelect
                  value={formState.iconName}
                  onChange={(val) =>
                    setFormState({ ...formState, iconName: val })
                  }
                  options={ICON_OPTIONS}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Publication Status
                </label>
                <FormSelect
                  value={formState.state}
                  onChange={(val) =>
                    setFormState({
                      ...formState,
                      state: val as "Published" | "Draft" | "Archived",
                    })
                  }
                  options={STATE_OPTIONS}
                />
              </div>
            </div>
          </div>

          {/* 2. Course Summary Sidebar Details */}
          <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
            <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
              2. Course Tuition &amp; Summary Sidebar
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Course Price
                </label>
                <input
                  type="text"
                  value={formState.price}
                  onChange={(e) =>
                    setFormState({ ...formState, price: e.target.value })
                  }
                  placeholder="Enter course price"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Session Duration
                </label>
                <input
                  type="text"
                  value={formState.duration}
                  onChange={(e) =>
                    setFormState({ ...formState, duration: e.target.value })
                  }
                  placeholder="Enter session duration"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Lessons / Package
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formState.lessonsCount}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      lessonsCount: e.target.value
                        ? Number(e.target.value)
                        : "",
                    })
                  }
                  placeholder="Enter lessons count"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Delivery Format
                </label>
                <input
                  type="text"
                  list="program-format-suggestions"
                  value={formState.format}
                  onChange={(e) =>
                    setFormState({ ...formState, format: e.target.value })
                  }
                  placeholder="Enter section or format"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                />
                <datalist id="program-format-suggestions">
                  {dynamicFormatOptions.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="font-bold text-slate-700 block mb-1">
                  Time &amp; Schedule Options
                </label>
                <input
                  type="text"
                  value={formState.scheduleOptions}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      scheduleOptions: e.target.value,
                    })
                  }
                  placeholder="Enter schedule options"
                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>
            </div>
          </div>

          {/* 3. Overview & What Students Will Master */}
          <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
            <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
              3. Overview &amp; Learning Outcomes (&quot;What students will
              master&quot;)
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Short Card Summary (Catalog Card)
              </label>
              <textarea
                rows={2}
                value={formState.promise}
                onChange={(e) =>
                  setFormState({ ...formState, promise: e.target.value })
                }
                placeholder="Enter short summary"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Full Detail Page Overview
              </label>
              <textarea
                rows={3}
                value={formState.overview}
                onChange={(e) =>
                  setFormState({ ...formState, overview: e.target.value })
                }
                placeholder="Enter overview"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">
                  What Students Will Master (Checkpoints)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormState({
                      ...formState,
                      features: [...formState.features, ""],
                    })
                  }
                  className="text-[11px] font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Checkpoint</span>
                </button>
              </div>

              <div className="space-y-2">
                {formState.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => {
                        const next = [...formState.features];
                        next[idx] = e.target.value;
                        setFormState({ ...formState, features: next });
                      }}
                      placeholder="Enter checkpoint"
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormState({
                          ...formState,
                          features: formState.features.filter(
                            (_, i) => i !== idx,
                          ),
                        })
                      }
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                      title="Remove outcome"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Curriculum Breakdown (Syllabus Modules) */}
          <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                <Layers className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>4. Curriculum Breakdown (Modules &amp; Topics)</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFormState({
                    ...formState,
                    syllabus: [
                      ...formState.syllabus,
                      {
                        title: "",
                        description: "",
                        hours: undefined,
                        topicsText: "",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF5F2] text-[#0A5C4C] font-bold text-[11px] hover:bg-[#d8ede7] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Module</span>
              </button>
            </div>

            <div className="space-y-3">
              {formState.syllabus.map((mod, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#0A5C4C] font-mono">
                      UNIT {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState({
                          ...formState,
                          syllabus: formState.syllabus.filter(
                            (_, i) => i !== idx,
                          ),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 p-1 rounded cursor-pointer"
                      title="Delete module"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                        Module Title
                      </label>
                      <input
                        type="text"
                        value={mod.title}
                        onChange={(e) => {
                          const next = [...formState.syllabus];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setFormState({ ...formState, syllabus: next });
                        }}
                        placeholder="Enter module title"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                        Est. Hours
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={mod.hours ?? ""}
                        onChange={(e) => {
                          const next = [...formState.syllabus];
                          next[idx] = {
                            ...next[idx],
                            hours: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          };
                          setFormState({ ...formState, syllabus: next });
                        }}
                        placeholder="Enter hours"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                      Module Summary
                    </label>
                    <input
                      type="text"
                      value={mod.description}
                      onChange={(e) => {
                        const next = [...formState.syllabus];
                        next[idx] = {
                          ...next[idx],
                          description: e.target.value,
                        };
                        setFormState({ ...formState, syllabus: next });
                      }}
                      placeholder="Enter module summary"
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-0.5">
                      Bullet Topics (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={mod.topicsText}
                      onChange={(e) => {
                        const next = [...formState.syllabus];
                        next[idx] = {
                          ...next[idx],
                          topicsText: e.target.value,
                        };
                        setFormState({ ...formState, syllabus: next });
                      }}
                      placeholder="Enter topics (one per line)"
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Connected Course Mentors Dropdown */}
          <div className="space-y-2 p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
            <label className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] font-mono block">
              5. Connected Course Mentors
            </label>
            <MultiFormSelect
              values={formState.instructorIds}
              onChange={(nextIds) =>
                setFormState({ ...formState, instructorIds: nextIds })
              }
              noneLabel="None"
              className="bg-white"
              options={tutors.map((tutor) => ({
                value: tutor._id,
                label: tutor.name,
                description: tutor.subject || tutor.title || "Instructor",
              }))}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {formMode === "edit"
                  ? "Save Program Details"
                  : "Create Program"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
