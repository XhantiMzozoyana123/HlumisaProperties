"use client";

import { useEffect, useState } from "react";
import { fetchAgents, createAgent, deleteAgent, toggleAgentDiscarded } from "@/lib/api";
import RequireZola from "@/components/RequireZola";
import { formatZaPhone } from "@/lib/formatUtils";

type Agent = Awaited<ReturnType<typeof fetchAgents>>[number];

export default function AgentsPage() {
  return (
    <RequireZola>
      <AgentsContent />
    </RequireZola>
  );
}

function AgentsContent() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showGreyed, setShowGreyed] = useState(false);
  const [fadingOutId, setFadingOutId] = useState<number | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    area: "",
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAgents();
        if (active) setAgents(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to load agents.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  const activeAgents = agents.filter((a) => !a.isDiscarded);
  const greyedAgents = agents.filter((a) => a.isDiscarded);
  const visibleAgents = showGreyed ? agents : activeAgents;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const newAgent = await createAgent({
        fullName: form.fullName,
        phoneNumber: form.phoneNumber,
        area: form.area,
        isDiscarded: false,
      });
      setAgents((current) => [newAgent, ...current]);
      setForm({ fullName: "", phoneNumber: "", area: "" });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create agent.");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this agent permanently?")) return;
    try {
      await deleteAgent(id);
      setAgents((current) => current.filter((a) => a.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete agent.");
    }
  }

  async function handleDiscard(id: number) {
    const target = agents.find((a) => a.id === id);
    if (!target) return;

    if (target.isDiscarded) {
      setAgents((current) => current.map((a) => a.id === id ? { ...a, isDiscarded: false } : a));
      try {
        await toggleAgentDiscarded(id);
      } catch (err) {
        console.warn("Failed to sync discard with server:", err);
      }
      return;
    }

    setFadingOutId(id);
    try {
      await toggleAgentDiscarded(id);
    } catch (err) {
      console.warn("Failed to sync discard with server:", err);
    }
    setTimeout(() => {
      setAgents((current) => current.map((a) => a.id === id ? { ...a, isDiscarded: true } : a));
      setFadingOutId(null);
    }, 500);
  }


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-white">Agents</h1>
        <p className="mt-1 text-sm text-stone-400">All property agents signed up via the agent landing page.</p>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-black/20 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Add new agent</h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3 sm:items-end">
          <div className="space-y-2">
            <label className="text-xs text-stone-400 uppercase tracking-[0.2em]">Full name</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm text-white outline-none focus:border-amber-200/30"
              placeholder="Full name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-stone-400 uppercase tracking-[0.2em]">Phone</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm text-white outline-none focus:border-amber-200/30"
              placeholder="Phone number"
              type="tel"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-stone-400 uppercase tracking-[0.2em]">Area</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm text-white outline-none focus:border-amber-200/30"
              placeholder="Area (e.g. Sandton)"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
            />
          </div>
          <button
            className="rounded-full bg-amber-200 px-6 py-3.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-100"
            type="submit"
          >
            Add agent
          </button>
        </form>
      </div>

      {error && <p className="mt-4 text-sm text-rose-200">{error}</p>}

      <div className="rounded-[2rem] border border-white/10 bg-black/20 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Agent list</h2>
          <button
            onClick={() => setShowGreyed(!showGreyed)}
            className="text-xs text-stone-400 hover:text-white underline"
          >
            {showGreyed ? "Hide greyed out" : "Show greyed out"}
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-sm text-stone-400">Loading agents...</p>
          ) : visibleAgents.length === 0 ? (
            <p className="text-sm text-stone-500">No agents yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-[0.2em] text-stone-500">
                  <th className="px-5 py-4 font-medium">Agent</th>
                  <th className="px-5 py-4 font-medium">Phone</th>
                  <th className="px-5 py-4 font-medium">Area</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleAgents.map((a) => (
                  <tr
                    key={a.id}
                    className={`border-b border-white/5 last:border-0 transition-all duration-500 ${
                      fadingOutId === a.id
                        ? "row-fade-out"
                        : a.isDiscarded
                          ? "opacity-40 bg-stone-900/20"
                          : "hover:bg-white/[0.02]"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <p className={`font-medium ${a.isDiscarded ? "text-stone-500 line-through" : "text-white"}`}>
                          {a.fullName}
                        </p>
                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-700">
                          Agent
                        </span>
                      </div>
                    </td>
                    <td className={`px-5 py-4 ${a.isDiscarded ? "text-stone-500" : "text-stone-400"}`}>
                      {formatZaPhone(a.phoneNumber)}
                    </td>
                    <td className={`px-5 py-4 max-w-[140px] truncate ${a.isDiscarded ? "text-stone-500" : "text-stone-400"}`}>
                      {a.area || "—"}
                    </td>
                    <td className="px-5 py-4">
                      {a.isDiscarded ? (
                        <span className="text-xs text-stone-500">Greyed out</span>
                      ) : (
                        <span className="text-xs text-emerald-400">Active</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {!a.isDiscarded ? (
                          <button
                            onClick={() => handleDiscard(a.id)}
                            className="rounded-full border border-stone-400/20 px-3 py-1 text-xs text-stone-400 transition hover:bg-stone-500/10"
                          >
                            Grey out
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDiscard(a.id)}
                            className="rounded-full border border-emerald-400/20 px-3 py-1 text-xs text-emerald-200 transition hover:bg-emerald-500/10"
                          >
                            Ungrey
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(a.id)}
                          className="rounded-full border border-rose-300/20 px-3 py-1 text-xs text-rose-200 transition hover:bg-rose-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="mt-4 text-sm text-stone-400">
          {activeAgents.length} active &middot; {greyedAgents.length} greyed out
        </p>
      </div>
    </div>
  );
}

