import { LeadType } from "./Lead";

type LeadCardProps = {
  lead: LeadType;
};

export default function LeadCard({ lead }: LeadCardProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm border">
      <h3 className="text-lg font-semibold text-gray-900">
        {lead.company}
      </h3>

      <p className="text-sm text-gray-500">
        {lead.contactPerson} — {lead.role}
      </p>

      <p className="mt-2 text-sm text-gray-600">
        {lead.email}
      </p>

      <p className="text-sm text-gray-600">
        {lead.phone}
      </p>

      <span className="mt-3 inline-block rounded-full bg-gray-100 px-3 py-1 text-sm">
        {lead.status}
      </span>

      <p className="mt-2 text-sm text-gray-500">
        Follow-up: {lead.followUpDate}
      </p>

    </div>
  );
}