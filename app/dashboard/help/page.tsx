"use client";

import React, { useEffect, useState } from "react";
import { getStoredAuth } from "@/lib/api/client";
import { HelpHeader } from "./(components)/HelpHeader";
import { HelpFaqCard } from "./(components)/HelpFaqCard";
import { HelpContactCard } from "./(components)/HelpContactCard";

export default function HelpSupportPage() {
  const [studentEmail, setStudentEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const auth = getStoredAuth();
    if (auth?.email) setStudentEmail(auth.email);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitted(true);
    setSubject("");
    setMessage("");
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <HelpHeader />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <HelpFaqCard />

        <HelpContactCard
          studentEmail={studentEmail}
          subject={subject}
          onSubjectChange={setSubject}
          message={message}
          onMessageChange={setMessage}
          submitted={submitted}
          onResetSubmitted={() => setSubmitted(false)}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
