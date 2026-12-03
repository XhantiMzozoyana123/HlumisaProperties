"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { formatZaPhone, validateZaPhone } from "@/lib/formatUtils";

type AgentForm = {
  fullName: string;
  phoneNumber: string;
};

const apiBaseUrl = "https://api.hlumisaproperties.online";

function apiUrl(path: string) {
  return `${apiBaseUrl}${path}`;
}

function isValidName(fullName: string): boolean {
  const trimmed = fullName.trim();
  if (trimmed.length < 2) return false;
  if (!/^[\p{L}\s'-]+$/u.test(trimmed)) return false;
  if (!/[aeiou]/i.test(trimmed)) return false;
  const letters = trimmed.replace(/\s/g, "");
  if (new Set(letters).size <= 1) return false;
  return true;
}

type AgentCardProps = {
  title: string;
  subtitle?: string;
  form: AgentForm;
  onChange: (updated: AgentForm) => void;
  nameError?: string;
  phoneError?: string;
  disabled?: boolean;
};

function AgentCard({ title, subtitle, form, onChange, nameError, phoneError, disabled }: AgentCardProps) {
  return (
    <div className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4 sm:rounded-[1.5rem] sm:p-5">
      <h3 className="text-lg font-semibold text-white sm:text-xl">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-stone-400">{subtitle}</p>}
      <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-4">
        <input
          className={`w-full rounded-xl border ${nameError ? "border-rose-500/70" : "border-white/10"} bg-black/40 px-3.5 py-3 text-sm text-white outline-none placeholder:text-stone-500 focus:border-amber-200/30 sm:rounded-2xl sm:px-4 ${disabled ? "disabled:opacity-50 disabled:cursor-not-allowed" : ""}`}
          placeholder="Full name"
          value={form.fullName}
          onChange={(e) => onChange({ ...form, fullName: e.target.value })}
          required
          disabled={disabled}
        />
        {nameError && <p className="mt-1 text-xs text-rose-400">{nameError}</p>}
        <input
          className={`w-full rounded-xl border ${phoneError ? "border-rose-500/70" : "border-white/10"} bg-black/40 px-3.5 py-3 text-sm text-white outline-none placeholder:text-stone-500 focus:border-amber-200/30 sm:rounded-2xl sm:px-4 ${disabled ? "disabled:opacity-50 disabled:cursor-not-allowed" : ""}`}
          placeholder="Phone number"
          type="tel"
          inputMode="tel"
          value={form.phoneNumber}
          onChange={(e) => onChange({ ...form, phoneNumber: formatZaPhone(e.target.value) })}
          required
          disabled={disabled}
        />
        {phoneError && <p className="mt-1 text-xs text-rose-400">{phoneError}</p>}
      </div>
    </div>
  );
}

export function AgentForm() {
  const [form, setForm] = useState<AgentForm>({
    fullName: "",
    phoneNumber: "",
  });
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const duplicateMessageRef = useRef<HTMLDivElement>(null);
  const successMessageRef = useRef<HTMLDivElement>(null);

  const STORAGE_KEY = "hlumisa_agent_captured";

  type CapturedAgent = {
    fullName: string;
    phoneNumber: string;
    capturedAt: string;
  };

  function getCapturedAgent(): CapturedAgent | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as CapturedAgent;
    } catch {
      return null;
    }
  }

  function saveCapturedAgent(f: AgentForm): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          fullName: f.fullName,
          phoneNumber: f.phoneNumber,
          capturedAt: new Date().toISOString(),
        })
      );
    } catch {
      // localStorage unavailable - server-side 409 remains the safety net.
    }
  }

  useEffect(() => {
    setHydrated(true);
    const captured = getCapturedAgent();
    if (captured) {
      setIsDuplicate(true);
    }
  }, []);

  useEffect(() => {
    if (isDuplicate && duplicateMessageRef.current) {
      duplicateMessageRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isDuplicate]);

  useEffect(() => {
    if (successMessage && successMessageRef.current) {
      successMessageRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [successMessage]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDuplicate) return;

    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);
    setIsDuplicate(false);

    let nextNameError = "";
    let nextPhoneError = "";

    if (!isValidName(form.fullName)) {
      nextNameError = "Please enter a real name.";
    }

    const phoneCheck = validateZaPhone(form.phoneNumber);
    if (!phoneCheck.valid) {
      nextPhoneError = "Please fill in a correct South African number (10 digits).";
    }

    if (nextNameError || nextPhoneError) {
      setNameError(nextNameError);
      setPhoneError(nextPhoneError);
      setSaving(false);
      return;
    }

    setNameError("");
    setPhoneError("");

    try {
      const response = await fetch(apiUrl("/api/agents"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          phoneNumber: form.phoneNumber,
          isDiscarded: false,
        }),
      });

      if (response.status === 409) {
        saveCapturedAgent(form);
        setIsDuplicate(true);
        setForm({ fullName: "", phoneNumber: "" });
        return;
      }

      if (!response.ok) {
        throw new Error("Something went wrong. Please try again.");
      }

      saveCapturedAgent(form);
      setForm({ fullName: "", phoneNumber: "" });
      setSuccessMessage("Thank you! We got your details. We will be in touch.");
    } catch (error) {
      if (!isDuplicate) {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }


  return (
    <div className="rounded-[2rem] border border-white/10 bg-black/20 p-6 sm:p-8">
      <h2 className="text-xl font-semibold text-white sm:text-2xl">Fill in your details</h2>

      <form className="mt-5 space-y-5 sm:mt-6 sm:space-y-6" onSubmit={handleSubmit}>
        <AgentCard
          title="Your name & phone"
          subtitle="We&apos;ll get back to you."
          form={form}
          onChange={(updated) => {
            setNameError("");
            setPhoneError("");
            setForm(updated);
          }}
          nameError={nameError}
          phoneError={phoneError}
          disabled={isDuplicate && hydrated}
        />

        <button
          className="w-full rounded-full bg-amber-200 px-6 py-3.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 sm:py-4"
          disabled={saving || (isDuplicate && hydrated)}
          type="submit"
        >
          {saving ? "Sending..." : "Send my details"}
        </button>
      </form>

      <p className="mt-4 text-sm text-stone-300">
        Fill in your name and number and we&apos;ll get back to you.
      </p>

      {isDuplicate && hydrated && (
        <div ref={duplicateMessageRef} className="mt-6 rounded-2xl border-2 border-emerald-300/40 bg-emerald-500/10 p-6 text-center shadow-[0_0_50px_rgba(52,211,153,0.25)] sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/20 sm:h-20 sm:w-20">
            <svg className="h-8 w-8 text-emerald-300 sm:h-10 sm:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold leading-tight text-white sm:text-3xl">You&apos;re already on our list</h3>
          <p className="mt-4 text-lg font-medium text-emerald-100 sm:text-xl">We have you already on our list — we&apos;ll be in touch soon.</p>
          <p className="mt-3 text-lg font-medium text-emerald-100 sm:text-xl">Don&apos;t panic, please. We will get back to you.</p>
        </div>
      )}

      {successMessage && (
        <div ref={successMessageRef} className="mt-6 rounded-2xl border-2 border-amber-200/40 bg-amber-400/10 p-6 text-center shadow-[0_0_50px_rgba(253,230,138,0.25)] sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-300/20 sm:h-20 sm:w-20">
            <svg className="h-8 w-8 text-amber-200 sm:h-10 sm:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold leading-tight text-amber-100 sm:text-3xl">Thank you! We got your details.</h3>
          <p className="mt-3 text-lg font-medium text-amber-100 sm:text-xl">We will contact you soon.</p>
          <p className="mt-4 text-base leading-relaxed text-amber-100/90 sm:text-lg">Fill in your name and number above and we&apos;ll get back to you. Don&apos;t panic.</p>
        </div>
      )}

      {errorMessage && <p className="mt-4 text-sm text-rose-200">{errorMessage}</p>}
    </div>
  );
}

