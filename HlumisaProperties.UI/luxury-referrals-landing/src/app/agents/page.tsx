"use client";

import { AgentForm } from "../agent-form";
import { useEffect } from "react";

export default function AgentsPage() {
  useEffect(() => {
    document.title = "Hlumisa Properties | Agent Sign-Up";
  }, []);

  return (
    <main className="main-bg gpu-layer min-h-screen px-4 py-8 text-white sm:px-8 lg:px-12">
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-center gap-8 sm:gap-10">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10">
          <div className="space-y-4 sm:space-y-6">
            <p className="text-[10px] uppercase tracking-[0.4em] text-amber-200/80 sm:text-xs sm:tracking-[0.5em]">
              Hlumisa Properties
            </p>
            <h1 className="max-w-3xl text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] drop-shadow-[0_0_25px_rgba(255,255,255,0.3)] sm:text-5xl sm:leading-[0.98] sm:tracking-[-0.05em] sm:drop-shadow-[0_0_35px_rgba(255,255,255,0.35)] lg:text-6xl xl:text-7xl">
              Looking for property agents in Mdantsane, East London & Kwanobuhle
            </h1>
            <p className="max-w-2xl text-base leading-7 text-stone-300 sm:text-lg sm:leading-8 lg:text-xl">
              We need someone who owns their own car — or has access to a car. It doesn&apos;t matter who owns it, as long
              as you don&apos;t use public transport and can drive.
            </p>
            <p className="max-w-2xl text-base leading-7 text-stone-300 sm:text-lg sm:leading-8 lg:text-xl">
              Want to make money from selling homes? We&apos;ll even train you — training is provided, so you don&apos;t need to
              be a professional. If you have a car and want to earn from property, fill in your name and number below and
              we&apos;ll get back to you.
            </p>
          </div>

          <AgentForm />
        </div>
      </section>
    </main>
  );
}
