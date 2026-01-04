import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Textarea from "../components/Textarea";
import Input from "../components/Input";

export default function JobDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState("Hi, I can complete this job with clean code and fast delivery.");
  const [bidAmount, setBidAmount] = useState(150);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get(`/jobs/${id}`)
      .then((res) => setJob(res.data.job))
      .finally(() => setLoading(false));
  }, [id]);

  const apply = async () => {
    setError("");
    setDone("");
    try {
      const res = await api.post(`/proposals/${id}/apply`, {
        coverLetter,
        bidType: job?.jobType || "fixed",
        bidAmount: Number(bidAmount),
      });
      if (res.data?.ok) setDone("Proposal submitted!");
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to apply");
    }
  };

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Loading...</div>;
  if (!job) return <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Job not found</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-slate-900">{job.title}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              {(job.skills || []).map((s) => <Badge key={s}>{s}</Badge>)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">{job.jobType?.toUpperCase()}</div>
            <div className="mt-1 text-base font-semibold text-slate-900">
              {job.jobType === "hourly" ? `$${job.budgetMin}-${job.budgetMax}/hr` : `$${job.budgetMin}-${job.budgetMax}`}
            </div>
            <div className="mt-1 text-xs text-slate-500">{job.experienceLevel}</div>
          </div>
        </div>

        <div className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{job.description}</div>

        <div className="mt-5 flex gap-2">
          <Button variant="ghost" onClick={() => nav(-1)}>Back</Button>
          <Button onClick={() => api.post(`/jobs/${job._id}/save`).then(()=>{})}>Quick Save</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Submit a Proposal</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <Input
            label={job.jobType === "hourly" ? "Your hourly rate ($/hr)" : "Your bid ($)"}
            type="number"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
          />
          <div className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
            Tip: A strong proposal includes timeline, deliverables, and similar projects.
          </div>
        </div>
        <div className="mt-3">
          <Textarea label="Cover letter" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
        </div>

        {error ? <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
        {done ? <div className="mt-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-800">{done}</div> : null}

        <div className="mt-4">
          <Button onClick={apply}>Apply</Button>
        </div>
      </div>
    </div>
  );
}
