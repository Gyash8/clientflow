"use client";

import { useEffect, useState } from "react";
import { LeadType } from "@/components/Lead";
import LeadCard from "@/components/LeadCard";
import Sidebar from "@/components/Sidebar";

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit form states
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<LeadType["status"]>("Prospect");
  const [followUpDate, setFollowUpDate] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [apiError, setApiError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [followUpFilter, setFollowUpFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  // Fetch all leads
  useEffect(() => {
    async function fetchLeads() {
      try {
        const response = await fetch("/api/leads");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch leads");
        }

        setLeads(data.leads);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsLoading(false);
      }
    }

    fetchLeads();
  }, []);

  // Open edit form with existing lead data
  function handleEditLead(leadId: string) {
    const leadToEdit = leads.find((lead) => lead.id === leadId);

    if (!leadToEdit) return;

    setEditingLeadId(leadId);
    setCompanyName(leadToEdit.company);
    setContactPerson(leadToEdit.contactPerson);
    setRole(leadToEdit.role);
    setPhone(leadToEdit.phone);
    setEmail(leadToEdit.email);
    setStatus(leadToEdit.status);
    setFollowUpDate(leadToEdit.followUpDate);
    setApiError("");
    setIsFormOpen(true);
  }

  // Update lead in MongoDB
  async function handleUpdateLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const leadToEdit = leads.find((lead) => lead.id === editingLeadId);

    if (!leadToEdit) return;

    const updatedLead = {
      id: leadToEdit.id,
      company: companyName,
      contactPerson,
      role,
      phone,
      email,
      status,
      followUpDate,
    };

    try {
      setApiError("");

      const response = await fetch("/api/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedLead),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Lead update nahi hui");
      }

      setLeads((currentLeads) =>
        currentLeads.map((lead) =>
          lead.id === editingLeadId ? { ...lead, ...updatedLead } : lead,
        ),
      );

      setIsFormOpen(false);
      setEditingLeadId(null);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Update failed");
    }
  }
  async function handleDeleteLead(leadId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lead?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/leads", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: leadId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete lead");
      }

      setLeads((currentLeads) =>
        currentLeads.filter((lead) => lead.id !== leadId),
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Delete failed");
    }
  }

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const filteredLeads = leads.filter((lead) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      lead.company.toLowerCase().includes(query) ||
      lead.contactPerson.toLowerCase().includes(query) ||
      lead.phone.includes(searchQuery);

    const matchesStatus =
      statusFilter === "All" || lead.status === statusFilter;

    const matchesFollowUp =
      followUpFilter === "All" ||
      (followUpFilter === "Overdue" &&
        lead.followUpDate !== "" &&
        lead.followUpDate < todayString) ||
      (followUpFilter === "Today" && lead.followUpDate === todayString) ||
      (followUpFilter === "Upcoming" && lead.followUpDate > todayString);

    return matchesSearch && matchesStatus && matchesFollowUp;
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 min-w-0 p-5 sm:p-8">
        <header className="mb-8 border-b border-slate-200 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            CRM MANAGEMENT
          </p>

          <h1 className="mt-1 text-3xl font-semibold text-slate-900">
            All Leads
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage all your potential customers in one place.
          </p>
        </header>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Search company, contact or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-slate-900"
          />
          <select
            value={followUpFilter}
            onChange={(e) => setFollowUpFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
          >
            <option value="All">All Follow-ups</option>
            <option value="Overdue">Overdue</option>
            <option value="Today">Today</option>
            <option value="Upcoming">Upcoming</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-slate-900"
          >
            <option value="All">All Statuses</option>
            <option value="Prospect">Prospect</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Quote">Quote</option>
            <option value="Won">Won</option>
            <option value="Lost">Lost</option>
          </select>
        </div>
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading leads...</p>
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : filteredLeads.length === 0 ? (
          <p className="text-sm text-slate-500">No leads found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onEdit={handleEditLead}
                onDelete={handleDeleteLead}
                followUpStatus="Upcoming"
              />
            ))}
          </div>
        )}
      </main>

      {/* Edit Lead Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">
                Edit Lead
              </h2>

              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingLeadId(null);
                }}
                className="text-xl text-slate-500 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateLead} className="space-y-4">
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company Name"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              />

              <input
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Contact Person"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              />

              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Role"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              />

              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              />

              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as LeadType["status"])
                }
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              >
                <option value="Prospect">Prospect</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Quote">Quote</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>

              <input
                type="date"
                required
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-slate-900"
              />

              {apiError && <p className="text-sm text-red-600">{apiError}</p>}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    setEditingLeadId(null);
                  }}
                  className="w-1/2 rounded-lg border border-slate-300 p-3 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-1/2 rounded-lg bg-slate-900 p-3 font-medium text-white hover:bg-slate-700"
                >
                  Update Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
