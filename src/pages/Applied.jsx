import { useEffect, useState } from "react";
import api from "../api/client";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";

export default function Applied() {
  const nav = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get("/proposals/mine")
      .then((res) => setProposals(res.data.proposals || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">Applied</h1>
        <p className="text-sm text-slate-600">Your submitted proposals.</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Loading...</div>
      ) : proposals.length ? (
        <div className="space-y-3">
          {proposals.map((p) => (
            <div key={p._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900">{p.jobId?.title}</div>
                  <div className="mt-1 text-xs text-slate-500">Status: {p.status}</div>
                </div>
                <Button variant="ghost" onClick={() => nav(`/jobs/${p.jobId?._id}`)}>View</Button>
              </div>
              <div className="mt-2 text-sm text-slate-700 line-clamp-3">{p.coverLetter}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          No applications yet.
        </div>
      )}
    </div>
  );
}
