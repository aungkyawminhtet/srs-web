"use client";

import React from "react";
import { Send, Sparkles, X } from "lucide-react";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  COMMUNICATION_CHANNEL_OPTIONS,
  COMMUNICATION_QUICK_TEMPLATES,
  type CommunicationChannel,
  type ComposeMessageFormState,
  type DeliveryMessage,
  type QuickReplyTemplate,
} from "@/constants/admin/communications";

interface ViewMessageModalProps {
  message: DeliveryMessage | null;
  onClose: () => void;
}

export function ViewMessageModal({ message, onClose }: ViewMessageModalProps) {
  if (!message) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="text-[11px] font-mono text-slate-400">
          {message.id} · {message.channel}
        </div>
        <h3 className="text-lg font-black text-[#0B1E2B] font-display mt-0.5">
          {message.subject}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">To: {message.recipient}</p>
        <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-4 leading-relaxed">
          {message.body}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface ComposeMessageModalProps {
  isOpen: boolean;
  form: ComposeMessageFormState;
  onChange: (next: ComposeMessageFormState) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ComposeMessageModal({
  isOpen,
  form,
  onChange,
  onClose,
  onSubmit,
}: ComposeMessageModalProps) {
  if (!isOpen) return null;

  const applyTemplate = (tpl: QuickReplyTemplate) => {
    onChange({
      ...form,
      subject: tpl.subject,
      channel: tpl.channel,
      body: tpl.body,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-black text-[#0B1E2B] font-display">
            New Message
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {COMMUNICATION_QUICK_TEMPLATES.length > 0 && (
          <div className="mb-3.5 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#0A5C4C]" />
              <span>Quick Templates</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COMMUNICATION_QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-[#EAF5F2] border border-slate-200 text-[11px] font-semibold text-slate-700 hover:text-[#0A5C4C] transition-colors cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Recipient *
            </label>
            <input
              type="text"
              required
              value={form.recipient}
              onChange={(e) =>
                onChange({
                  ...form,
                  recipient: e.target.value,
                })
              }
              placeholder="Enter recipient"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Subject *
              </label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) =>
                  onChange({
                    ...form,
                    subject: e.target.value,
                  })
                }
                placeholder="Enter subject"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Channel
              </label>
              <FormSelect
                value={form.channel}
                onChange={(val) =>
                  onChange({
                    ...form,
                    channel: val as CommunicationChannel,
                  })
                }
                options={COMMUNICATION_CHANNEL_OPTIONS}
              />
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Message
            </label>
            <textarea
              rows={4}
              value={form.body}
              onChange={(e) => onChange({ ...form, body: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
