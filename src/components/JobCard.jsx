import Badge from "./Badge";
import Button from "./Button";

export default function JobCard({ job, onOpen, onSave, onHide, saved = false, showActions = true }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-900">{job.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">{job.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(job.skills || []).slice(0, 6).map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
          {job.matchWhy?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {job.matchWhy.slice(0, 3).map((w, idx) => (
                <span key={idx} className="rounded-xl bg-slate-50 px-2 py-1 text-xs text-slate-700">
                  {w}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="shrink-0 text-right">
          <div className="text-xs text-slate-500">{job.jobType?.toUpperCase()}</div>
          <div className="mt-1 text-sm font-semibold text-slate-900">
            {job.jobType === "hourly" ? `$${job.budgetMin}-${job.budgetMax}/hr` : `$${job.budgetMin}-${job.budgetMax}`}
          </div>
          {typeof job.matchScore === "number" ? (
            <div className="mt-2 text-xs text-brand-700">Match: {Math.round(job.matchScore * 100)}%</div>
          ) : null}
        </div>
      </div>

      {showActions ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => onOpen(job)} className="rounded-xl">View</Button>
          <Button variant="ghost" onClick={() => onSave(job)} className="rounded-xl">
            {saved ? "Unsave" : "Save"}
          </Button>
          <Button variant="ghost" onClick={() => onHide(job)} className="rounded-xl text-slate-500">
            Hide
          </Button>
        </div>
      ) : null}
    </div>
  );
}
