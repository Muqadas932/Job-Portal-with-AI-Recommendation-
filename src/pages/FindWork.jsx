import { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import JobCard from "../components/JobCard";
import Input from "../components/Input";
import Button from "../components/Button";
import { useNavigate } from "react-router-dom";

const TABS = [
  { key: "best", label: "Best Matches" },
  { key: "recent", label: "Most Recent" },
];

export default function FindWork() {
  const nav = useNavigate();
  const [tab, setTab] = useState("best");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [jobType, setJobType] = useState("");
  const [savedIds, setSavedIds] = useState(new Set());

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const sk = skill.trim().toLowerCase();
    return jobs.filter((j) => {
      const okQ = !qq || (j.title + " " + j.description + " " + (j.skills || []).join(" ")).toLowerCase().includes(qq);
      const okSkill = !sk || (j.skills || []).some((s) => String(s).toLowerCase().includes(sk));
      const okExp = !experienceLevel || j.experienceLevel === experienceLevel;
      const okType = !jobType || j.jobType === jobType;
      return okQ && okSkill && okExp && okType;
    });
  }, [jobs, q, skill, experienceLevel, jobType]);

  const load = async () => {
    setLoading(true);
    try {
      if (tab === "best") {
        const res = await api.get("/feed/best-matches");
        setJobs(res.data.jobs || []);
      } else {
        const res = await api.get("/feed/most-recent");
        setJobs(res.data.jobs || []);
      }
      // Saved list (for button state)
      const s = await api.get("/jobs/saved");
      const ids = new Set((s.data.jobs || []).map((j) => j._id));
      setSavedIds(ids);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [tab]);

  const onOpen = (job) => nav(`/jobs/${job._id}`);

  const onSave = async (job) => {
    const res = await api.post(`/jobs/${job._id}/save`);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (res.data.saved) next.add(job._id);
      else next.delete(job._id);
      return next;
    });
  };

  const onHide = async (job) => {
    await api.post(`/jobs/${job._id}/hide`);
    setJobs((prev) => prev.filter((j) => j._id !== job._id));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Find Work</h1>
            <p className="text-sm text-slate-600">A feed like “Best Matches” with AI-style ranking.</p>
          </div>

          <div className="flex gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-xl px-3 py-2 text-sm transition ${
                  tab === t.key ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g., react, node" />
          <Input label="Skill filter" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="e.g., tailwind" />
          <label className="block">
            <span className="mb-1 block text-sm text-slate-600">Experience</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              <option value="">Any</option>
              <option value="entry">Entry</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm text-slate-600">Job type</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">Any</option>
              <option value="fixed">Fixed</option>
              <option value="hourly">Hourly</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{filtered.length}</span> jobs
          </div>
          <Button variant="ghost" onClick={load}>Refresh</Button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          Loading jobs...
        </div>
      ) : filtered.length ? (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onOpen={onOpen}
              onSave={onSave}
              onHide={onHide}
              saved={savedIds.has(job._id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
          No jobs found. Try another search or switch tabs.
        </div>
      )}
    </div>
  );
}
