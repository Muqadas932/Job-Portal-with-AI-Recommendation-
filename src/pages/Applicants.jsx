import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";
import Button from "../components/Button";

export default function Applicants() {
  const { jobId } = useParams();
  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState([]);

  const load = async () => {
    setLoading(true);
    const res = await api.get(`/proposals/job/${jobId}`);
    setProposals(res.data.proposals || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [jobId]);

  const setStatus = async (id, status) => {
    await api.put(`/proposals/${id}/status`, { status });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">Applicants</h1>
        <p className="text-sm text-slate-600">Review proposals and update statuses.</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Loading...</div>
      ) : proposals.length ? (
        <div className="space-y-3">
          {proposals.map((p) => (
            <div key={p._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{p.freelancerId?.name}</div>
                  <div className="text-xs text-slate-500">{p.freelancerId?.email} • Status: {p.status}</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setStatus(p._id, "shortlisted")}>Shortlist</Button>
                  <Button onClick={() => setStatus(p._id, "hired")}>Hire</Button>
                  <Button variant="ghost" onClick={() => setStatus(p._id, "rejected")}>Reject</Button>
                </div>
              </div>
              <div className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{p.coverLetter}</div>
              <div className="mt-2 text-xs text-slate-500">Bid: {p.bidType} • {p.bidAmount}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          No proposals yet.
        </div>
      )}
    </div>
  );
}
