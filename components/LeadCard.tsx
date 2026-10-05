import { LeadType } from "./Lead";

type LeadCardProps = {
  lead: LeadType;
  onEdit: (leadId: number) => void;
  onDelete: (leadId: number) => void;
  followUpStatus: string;
};
function getStatusClasses(status: LeadType["status"]) {
  if (status === "Prospect") {
    return "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/70";
  } else if (status === "Contacted") {
    return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70";
  } else if (status === "Qualified") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70";
  } else if (status === "Quote") {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/70";
  } else if (status === "Won") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70";
  } else if (status === "Lost") {
    return "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/70";
  }
}
function getFollowUpClasses(followUpStatus: string) {
  if (followUpStatus === "Overdue") {
    return "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/70";
  }

  if (followUpStatus === "Today") {
    return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70";
  }

  return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70";
}

function getStatusText(status: LeadType["status"]) {
  if (status === "Prospect") {
    return "Prospect";
  }
  if (status === "Contacted") {
    return "Contacted";
  }
  if (status === "Qualified") {
    return "Qualified";
  }
  if (status === "Quote") {
    return "Quote";
  }
  if (status === "Won") {
    return "Won";
  }
  if (status === "Lost") {
    return "Lost";
  }
}

export default function LeadCard({
  lead,
  onEdit,
  onDelete,
  followUpStatus,
}: LeadCardProps) {
  return (
    <div className="group rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-shadow hover:border-slate-300 hover:shadow-md">
      <h3 className="text-base font-semibold tracking-tight text-slate-900">
        {lead.company}
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        {lead.contactPerson} — {lead.role}
      </p>

      <p className="mt-3 text-sm text-slate-600">{lead.email}</p>

      <p className="mt-1 text-sm text-slate-600">{lead.phone}</p>

      <span
        className={`mt-3 inline-block rounded-md px-2.5 py-1 text-xs font-medium ${getStatusClasses(
          lead.status,
        )}`}
      >
        {lead.status}
      </span>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p className="text-sm text-slate-500">Follow-up: {lead.followUpDate}</p>

        <span
          className={`rounded-md px-2.5 py-1 text-xs font-medium ${getFollowUpClasses(
            followUpStatus,
          )}`}
        >
          {followUpStatus}
        </span>
      </div>

      <button
        onClick={() => onEdit(lead.id)}
        className="mt-4 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        Edit
      </button>
      <button
        onClick={() => onDelete(lead.id)}
        className="mt-4 ml-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
      >
        Delete
      </button>
    </div>
  );
}
