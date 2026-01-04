import { useEffect, useState } from "react";
import api from "../api/client";
import Button from "../components/Button";
import { Link } from "react-router-dom";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await api.get("/jobs/mine");
    setJobs(res.data.jobs || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const closeJob = async (id) => {
    await api.post(`/jobs/${id}/close`);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">My Jobs</h1>
        <p className="text-sm text-slate-600">Manage your posted jobs.</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Loading...</div>
      ) : jobs.length ? (
        <div className="space-y-3">
          {jobs.map((j) => (
            <div key={j._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900">{j.title}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {j.jobType} • {j.experienceLevel} • proposals: {j.proposalsCount} • status: {j.status}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    className="rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200"
                    to={`/job/${j._id}/applicants`}
                  >
                    Applicants
                  </Link>
                  {j.status === "open" ? (
                    <Button variant="ghost" onClick={() => closeJob(j._id)}>Close</Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          No jobs yet. Post your first job.
        </div>
      )}
    </div>
  );
}
