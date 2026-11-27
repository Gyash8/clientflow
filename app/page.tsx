"use client";

import StatsCard from "@/components/StatCard";
import { LeadType } from "@/components/Lead";
import LeadCard from "@/components/LeadCard";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  const today = new Date().toISOString().split("T")[0];
  function getFollowUpStatus(followUpDate: string) {
    if (followUpDate < today) {
      return "Overdue";
    }

    if (followUpDate === today) {
      return "Today";
    }

    return "Upcoming";
  }
  const [followUpDate, setFollowUpDate] = useState(today);
  const [searchFollowUp, setSearchFollowUp] = useState("All");
  const [status, setStatus] = useState<LeadType["status"]>("Prospect");
  const [deleteLeadId, setDeleteLeadId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState("");
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [savedLeads, setSavedLeads] = useState<LeadType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const prospectLeads = savedLeads.filter((lead) => lead.status === "Prospect");

  const wonLeads = savedLeads.filter((lead) => lead.status === "Won");

  const quoteLeads = savedLeads.filter((lead) => lead.status === "Quote");

  const overdueFollowUps = savedLeads.filter(
    (lead) => getFollowUpStatus(lead.followUpDate) === "Overdue",
  );

  const todayFollowUps = savedLeads.filter(
    (lead) => getFollowUpStatus(lead.followUpDate) === "Today",
  );

  const upcomingFollowUps = savedLeads.filter(
    (lead) => getFollowUpStatus(lead.followUpDate) === "Upcoming",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [searchStatus, setSearchStatus] = useState("All");
  const [phoneNumber, setPhoneNumber] = useState("");
  // useEffect(() => {
  //   localStorage.setItem("clientflow-leads", JSON.stringify(savedLeads));
  // }, [savedLeads]);

  function handleDeleteLead(leadId: string) {
    setDeleteLeadId(leadId);
  }

  async function confirmDeleteLead() {
    if (deleteLeadId === null) return;

    try {
      setApiError("");

      const response = await fetch("/api/leads", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: deleteLeadId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Lead delete nahi hui");
      }

      const remainingLeads = savedLeads.filter(
        (lead) => lead.id !== deleteLeadId,
      );

      setSavedLeads(remainingLeads);
      setDeleteLeadId(null);
    } catch (error) {
      console.error("Delete lead error:", error);

      setApiError(
        error instanceof Error
          ? error.message
          : "Lead delete nahi hui. Dobara try kar.",
      );
    }
  }

  useEffect(() => {
    async function fetchLeads() {
      try {
        setApiError("");

        const response = await fetch("/api/leads");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch leads");
        }

        setSavedLeads(data.leads);
      } catch (error) {
        console.error("Fetch leads error:", error);
        setApiError("Leads load nahi ho paayi. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchLeads();
  }, []);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  function handleEditLead(leadId: string) {
    const leadToEdit = savedLeads.find((lead) => lead.id === leadId);

    if (!leadToEdit) {
      return;
    }

    setEditingLeadId(leadId);
    setCompanyName(leadToEdit.company);
    setContactPerson(leadToEdit.contactPerson);
    setRole(leadToEdit.role);
    setPhone(leadToEdit.phone);
    setEmail(leadToEdit.email);
    setIsFormOpen(true);
    setStatus(leadToEdit.status);
    setFollowUpDate(leadToEdit.followUpDate);
  }

  async function handleUpdateLead() {
    const leadToEdit = savedLeads.find((lead) => lead.id === editingLeadId);

    if (!leadToEdit) {
      return;
    }

    const updatedLead = {
      id: leadToEdit.id,
      company: companyName,
      contactPerson: contactPerson,
      role: role,
      phone: phone,
      email: email,
      status: status,
      followUpDate: followUpDate,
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

      const updatedLeads = savedLeads.map((lead) => {
        if (lead.id === editingLeadId) {
          return { ...lead, ...updatedLead };
        }

        return lead;
      });

      setSavedLeads(updatedLeads);
      setEditingLeadId(null);

      setCompanyName("");
      setContactPerson("");
      setRole("");
      setPhone("");
      setEmail("");

      setIsFormOpen(false);
    } catch (error) {
      console.error("Update lead error:", error);

      setApiError(
        error instanceof Error
          ? error.message
          : "Lead update nahi hui. Dobara try kar.",
      );
    }
  }

  async function handleSaveLead() {
    try {
      setApiError("");

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company: companyName,
          contactPerson,
          role,
          phone,
          email,
          status,
          followUpDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Lead save nahi hui");
      }

      setSavedLeads((previousLeads) => [...previousLeads, data.lead]);
      setCompanyName("");
      setContactPerson("");
      setRole("");
      setPhone("");
      setEmail("");
      setStatus("Prospect");
      setFollowUpDate(today);
      setIsFormOpen(false);
    } catch (error) {
      console.error("Save lead error:", error);
      setApiError(
        error instanceof Error
          ? error.message
          : "Lead save nahi hui. Dobara try kar.",
      );
    }
  }
  const filteredLeads = savedLeads.filter(
    (lead) =>
      lead.company.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (searchStatus === "All" || lead.status === searchStatus) &&
      lead.phone.includes(phoneNumber) &&
      (searchFollowUp === "All" ||
        getFollowUpStatus(lead.followUpDate) === searchFollowUp),
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!companyName.trim()) {
      setFormErrors("Company name is required");
      return;
    }
    if (!contactPerson.trim()) {
      setFormErrors("Contact person is required");
      return;
    }
    if (!email.trim()) {
      setFormErrors("Email is required");
      return;
    }
    if (phone.trim() && !/^\d{10}$/.test(phone)) {
      setFormErrors("Please enter a valid 10-digit phone number");
      return;
    }
    setFormErrors("");

    if (editingLeadId !== null) {
      handleUpdateLead();
    } else {
      await handleSaveLead();
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm font-medium text-slate-500">Loading leads...</p>
      </main>
    );
  }
  return (
    
  <div className="min-h-screen bg-slate-50 flex">
    <Sidebar />

    <main className="flex-1 min-w-0">
      <div className="mx-auto w-full max-w-none px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-7 flex items-center justify-between border-b border-slate-200/80 pb-6">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              CRM Dashboard
            </p>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              ClientFlow
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your clients, leads and follow-ups in one place.
            </p>
          </div>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
          <StatsCard title="Total Leads" value={savedLeads.length} />
          <StatsCard title="Prospects" value={prospectLeads.length} />
          <StatsCard title="Customers" value={wonLeads.length} />
          <StatsCard title="Overdue" value={overdueFollowUps.length} />

          <StatsCard title="Today" value={todayFollowUps.length} />

          <StatsCard title="Upcoming" value={upcomingFollowUps.length} />
          <StatsCard title="Quotes" value={quoteLeads.length} />
        </section>

        <section className="mt-6 rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm sm:p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by company..."
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />

            <input
              type="text"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              placeholder="Search by phone..."
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />

            <select
              value={searchStatus}
              onChange={(event) => setSearchStatus(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            >
              <option value="All">All statuses</option>
              <option value="Prospect">Prospect</option>
              <option value="Lost">Lost</option>
              <option value="Qualified">Qualified</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Contacted">Contacted</option>
              <option value="Won">Won</option>
              <option value="Quote">Quote</option>
            </select>
            <select
              value={searchFollowUp}
              onChange={(event) => setSearchFollowUp(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            >
              <option value="All">All follow-ups</option>
              <option value="Overdue">Overdue</option>
              <option value="Today">Today</option>
              <option value="Upcoming">Upcoming</option>
            </select>
          </div>
        </section>

        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-[2px]">
            <div className="my-auto w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
              <form onSubmit={handleSubmit}>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {editingLeadId !== null ? "Edit Lead" : "Add New Lead"}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {editingLeadId !== null
                        ? "Update the lead details below."
                        : "Add a new potential customer to your pipeline."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="rounded-lg px-3 py-2 text-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="text"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder="Company Name"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(event) => setContactPerson(event.target.value)}
                    placeholder="Contact Person"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />

                  <input
                    type="text"
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                    placeholder="Role"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Phone Number"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email Address"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="status"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Status
                  </label>
                  <select
                    id="status"
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as LeadType["status"])
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  >
                    <option value="Prospect">Prospect</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Quote">Quote</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                <div className="mt-4">
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Follow-up Date
                  </label>

                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                  />
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
                  >
                    {editingLeadId !== null ? "Update Lead" : "Save Lead"}
                  </button>
                </div>
                {formErrors && (
                  <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                    {formErrors}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {/* Recent Leads */}
        <section className="mt-6 rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Recent Leads
              </h2>
              {apiError && (
                <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {apiError}
                </p>
              )}
              <p className="text-sm text-slate-500">
                Your latest potential customers
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Showing {filteredLeads.length} of {savedLeads.length} leads
              </p>
            </div>

            <button
              onClick={() => {
                setEditingLeadId(null);
                setCompanyName("");
                setContactPerson("");
                setRole("");
                setPhone("");
                setEmail("");
                setIsFormOpen(true);
                setStatus("Prospect");
                setFollowUpDate(today);
              }}
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
            >
              + Add Lead
            </button>
          </div>

          {deleteLeadId !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Delete Lead?
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Are you sure you want to delete this lead? This action cannot
                  be undone.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setDeleteLeadId(null)}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={confirmDeleteLead}
                    className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"
                  >
                    Delete Lead
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredLeads.length === 0 ? (
                <p className="text-sm text-slate-500">
                  {savedLeads.length === 0
                    ? "No leads yet. Click + Add Lead to get started."
                    : "No results found. Try a different search or filter."}
                </p>
              ) : (
                filteredLeads.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    onEdit={handleEditLead}
                    onDelete={handleDeleteLead}
                    followUpStatus={getFollowUpStatus(lead.followUpDate)}
                  />
                ))
              )}
            </div>
          </div>
              </section>
      </div>
    </main>
  </div>
  );
}