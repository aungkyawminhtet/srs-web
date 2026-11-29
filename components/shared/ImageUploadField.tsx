"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  UploadCloud,
  X,
  Camera,
  Trash2,
  Loader2,
  Link2,
  HardDrive,
  FileImage,
  CheckCircle2,
} from "lucide-react";
import { uploadImageFile } from "@/lib/api/upload";

interface ImageUploadFieldProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  folder?: "students" | "instructors" | "programs" | "tutors" | "general";
  aspectRatio?: "circle" | "square" | "banner";
  helperText?: string;
  required?: boolean;
}

export function ImageUploadField({
  value,
  onChange,
  label = "Upload Image",
  folder = "general",
  aspectRatio = "square",
  helperText = "PNG, JPG, WEBP up to 10MB",
  required = false,
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCircle = aspectRatio === "circle";
  const isBanner = aspectRatio === "banner";

  const handleProcessFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Image file exceeds the 10MB size limit.");
      return;
    }

    setErrorMessage(null);
    setIsUploading(true);

    try {
      const result = await uploadImageFile(file, folder);
      onChange(result.url);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isLocalStored = value && value.includes("/uploads/");

  return (
    <div className="space-y-2">
      {/* Header Label and URL Toggle */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
          {value && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                isLocalStored
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              <CheckCircle2 className="w-2.5 h-2.5" />
              {isLocalStored ? "Uploaded" : "External URL"}
            </span>
          )}
        </label>

        <button
          type="button"
          onClick={() => {
            setShowUrlInput(!showUrlInput);
            setErrorMessage(null);
          }}
          className="text-[11px] font-semibold text-[#0A5C4C] hover:text-[#08483b] hover:underline flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Link2 className="w-3 h-3" />
          {showUrlInput ? "Upload local file" : "Paste image URL"}
        </button>
      </div>

      {/* URL Input Mode */}
      {showUrlInput ? (
        <div className="space-y-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInputValue || value || ""}
              onChange={(e) => setUrlInputValue(e.target.value)}
              placeholder="https://images.unsplash.com/... or image link"
              className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C]"
            />
            <button
              type="button"
              onClick={() => {
                if (urlInputValue.trim()) {
                  onChange(urlInputValue.trim());
                  setShowUrlInput(false);
                }
              }}
              className="px-3.5 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl hover:bg-[#08483b] transition-all cursor-pointer shrink-0"
            >
              Apply
            </button>
          </div>

          {value && (
            <div className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-200/60">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={value} alt="Preview" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs text-slate-600 truncate flex-1">{value}</span>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-rose-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : isCircle ? (
        /* CIRCLE AVATAR LAYOUT (Clean Side-by-Side Avatar Uploader) */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
            isDragging
              ? "border-[#0A5C4C] bg-emerald-50/30"
              : "border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300"
          }`}
        >
          {/* Avatar Circle Preview */}
          <div
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className="relative w-20 h-20 rounded-full shrink-0 border-2 border-white shadow-md overflow-hidden bg-slate-100 flex items-center justify-center cursor-pointer group"
          >
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt="Headshot Preview"
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-100">
                <Camera className="w-6 h-6 stroke-[1.5]" />
              </div>
            )}

            {/* Hover overlay on the avatar */}
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="w-5 h-5" />
            </div>

            {isUploading && (
              <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            )}
          </div>

          {/* Right Action & Info Box */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0A5C4C] hover:border-[#0A5C4C] hover:bg-emerald-50/20 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0A5C4C]" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5 text-[#0A5C4C]" />
                    <span>{value ? "Change Photo" : "Upload Photo"}</span>
                  </>
                )}
              </button>

              {value && (
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              {helperText || "PNG, JPG or WEBP up to 10MB. Drag & drop or browse."}
            </p>
          </div>
        </div>
      ) : (
        /* RECTANGULAR / BANNER DROPZONE LAYOUT */
        <div>
          {value ? (
            /* Uploaded Preview State */
            <div
              className={`relative group border border-slate-200/90 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center shadow-2xs ${
                isBanner ? "w-full h-44" : "w-full sm:w-60 h-40"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt="Uploaded media preview"
                className="w-full h-full object-cover"
              />

              {/* Hover action overlay */}
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white p-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-white text-slate-900 text-xs font-bold rounded-xl shadow-xs hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-[#0A5C4C]" />
                  <span>Replace</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            /* Empty Dropzone State */
            <div
              onClick={() => !isUploading && fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                isDragging
                  ? "border-[#0A5C4C] bg-emerald-50/40"
                  : "border-slate-300 hover:border-[#0A5C4C] hover:bg-emerald-50/20 bg-slate-50/50"
              } ${isBanner ? "w-full py-8" : "w-full py-6"}`}
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <Loader2 className="w-7 h-7 text-[#0A5C4C] animate-spin" />
                  <span className="text-xs font-semibold text-slate-700">
                    Uploading image to {folder}...
                  </span>
                </div>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#0A5C4C] flex items-center justify-center shadow-2xs">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">
                      Click to upload <span className="font-normal text-slate-500">or drag &amp; drop</span>
                    </p>
                    <p className="text-[11px] text-slate-400">{helperText}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Error Message */}
      {errorMessage && (
        <p className="text-xs text-rose-600 font-semibold flex items-center gap-1 pt-0.5">
          <X className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}

export default ImageUploadField;
