import { useState } from "react";
import api from "../api/client";
import Input from "../components/Input";
import Textarea from "../components/Textarea";
import Button from "../components/Button";

const splitTags = (s) => s.split(",").map(x => x.trim()).filter(Boolean);

export default function PostJob() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillsText, setSkillsText] = useState("react, node, mongodb");
  const [jobType, setJobType] = useState("fixed");
  const [experienceLevel, setExperienceLevel] = useState("intermediate");
  const [budgetMin, setBudgetMin] = useState(100);
  const [budgetMax, setBudgetMax] = useState(300);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const create = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      await api.post("/jobs", {
        title,
        description,
        skills: splitTags(skillsText.toLowerCase()),
        jobType,
        experienceLevel,
        budgetMin: Number(budgetMin),
        budgetMax: Number(budgetMax),
        location: "Remote",
      });
      setMsg("Job posted successfully!");
      setTitle("");
      setDescription("");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Failed to post job");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">Post a Job</h1>
        <p className="text-sm text-slate-600">Clients can post jobs and receive freelancer applications.</p>
      </div>

      <form onSubmit={create} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Build React Admin Dashboard" />
        <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Write full requirements..." />
        <Input label="Skills (comma separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm text-slate-600">Job type</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="fixed">Fixed</option>
              <option value="hourly">Hourly</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm text-slate-600">Experience</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              <option value="entry">Entry</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Input label={jobType === "hourly" ? "Min rate ($/hr)" : "Min budget ($)"} type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} />
          <Input label={jobType === "hourly" ? "Max rate ($/hr)" : "Max budget ($)"} type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} />
        </div>

        {err ? <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</div> : null}
        {msg ? <div className="rounded-xl bg-brand-50 p-3 text-sm text-brand-800">{msg}</div> : null}

        <Button type="submit">Post Job</Button>
      </form>
    </div>
  );
}
