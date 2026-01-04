import { useEffect, useState } from "react";
import api from "../api/client";
import JobCard from "../components/JobCard";
import { useNavigate } from "react-router-dom";

export default function Saved() {
  const nav = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await api.get("/jobs/saved");
    setJobs(res.data.jobs || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onOpen = (job) => nav(`/jobs/${job._id}`);
  const onSave = async (job) => {
    await api.post(`/jobs/${job._id}/save`);
    load();
  };
  const onHide = async (job) => {
    await api.post(`/jobs/${job._id}/hide`);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">Saved Jobs</h1>
        <p className="text-sm text-slate-600">Your saved list.</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Loading...</div>
      ) : jobs.length ? (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} onOpen={onOpen} onSave={onSave} onHide={onHide} saved={true} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          No saved jobs yet.
        </div>
      )}
    </div>
  );
}
