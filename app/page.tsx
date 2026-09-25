"use client";

import StatsCard from "@/components/StatCard";
import { leadsData } from "@/data/leads";
import { LeadType } from "@/components/Lead";
import LeadCard from "@/components/LeadCard";
import { useEffect, useState } from "react";

const today = new Date().toISOString().split("T")[0];
const prospectLeads = leadsData.filter((lead) => lead.status === "Prospect");
const wonLeads = leadsData.filter((lead) => lead.status === "Won");
const quoteLeads = leadsData.filter((leads) => leads.status === "Quote");

const upcomingFollowUpLeads = leadsData.filter(
  (lead) => lead.followUpDate >= today,
);

export default function Home() {
  const [deletingLeadId, setDeletingLeadId] = useState<number | null>(null);
  const [editingLeadId, setEditingLeadId] = useState<number | null>(null);
  const [savedLeads, setSavedLeads] = useState(leadsData);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchStatus, setSearchStatus] = useState("All");
  const [phoneNumber, setPhoneNumber] = useState("");
  // useEffect(() => {
  //   localStorage.setItem("clientflow-leads", JSON.stringify(savedLeads));
  // }, [savedLeads]);

  function handleDeleteLead(leadId: number) {
    const remainingLeads = savedLeads.filter((lead) => lead.id !== leadId);

    setSavedLeads(remainingLeads);
    localStorage.setItem("clientflow-leads", JSON.stringify(remainingLeads));
  }

  useEffect(() => {
    console.log("ClientFlow: Loading leads from localStorage");

    const storedLeads = localStorage.getItem("clientflow-leads");

    if (storedLeads) {
      const parsedLeads = JSON.parse(storedLeads);

      setSavedLeads(parsedLeads);
    }
  }, []);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  function handleEditLead(leadId: number) {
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
  }

  function handleUpdateLead() {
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
      status: leadToEdit.status,
      followUpDate: leadToEdit.followUpDate,
    };
    const updatedLeads = savedLeads.map((lead) => {
      if (lead.id === editingLeadId) {
        return updatedLead;
      }

      return lead;
    });
    setSavedLeads(updatedLeads);
    localStorage.setItem("clientflow-leads", JSON.stringify(updatedLeads));
    setEditingLeadId(null);
  }

  function handleSaveLead() {
    const newLead: LeadType = {
      id: savedLeads.length + 1,
      company: companyName,
      contactPerson: contactPerson,
      role: role,
      phone: phone,
      email: email,
      status: "Prospect" as const,
      followUpDate: today,
    };
    setSavedLeads([...savedLeads, newLead]);
    localStorage.setItem(
      "clientflow-leads",
      JSON.stringify([...savedLeads, newLead]),
    );
    setCompanyName("");
    setContactPerson("");
    setRole("");
    setPhone("");
    setEmail("");
  }
  const filteredLeads = savedLeads.filter((lead) =>
    lead.company.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (searchStatus === "All" || lead.status === searchStatus) &&
    lead.phone.includes(phoneNumber)
  );

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">ClientFlow</h1>
          <p className="mt-1 text-gray-500">
            Manage your clients, leads and follow-ups.
          </p>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Leads" value={savedLeads.length} />
          <StatsCard title="Prospects" value={prospectLeads.length} />
          <StatsCard title="Customers" value={wonLeads.length} />
          <StatsCard title="Follow-ups" value={upcomingFollowUpLeads.length} />
          <StatsCard title="Quotes" value={quoteLeads.length} />
        </section>

        <input
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search leads..."
          className="w-full rounded-lg border p-3"
        />

        <input
          type="text"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
          placeholder="Search by phone number..."
          className="mt-3 w-full rounded-lg border p-3"
        />

        <select
        value={searchStatus}
        onChange={(event) => setSearchStatus(event.target.value)}
        className="mt-3 w-full rounded-lg border p-3"
        >
          <option value="All">All</option>
          <option value="Prospect">Prospect</option>
          <option value="Lost">Lost</option>
          <option value="Qualified">Qualified</option>
          <option value="Follow-up">Follow-up</option>
          <option value="Contacted">Contacted</option>
          <option value="Won">Won</option>
          <option value="Quote">Quote</option>
        </select>




        {isFormOpen && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Add New Lead</h2>
            <input
              type="text"
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Company Name"
              className="mt-4 w-full rounded-lg border p-3"
            />
            <input
              type="text"
              value={contactPerson}
              onChange={(event) => setContactPerson(event.target.value)}
              placeholder="Contact Person"
              className="mt-4 w-full rounded-lg border p-3"
            />
            <input
              type="text"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              placeholder="Role"
              className="mt-4 w-full rounded-lg border p-3"
            />
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Phone Number"
              className="mt-4 w-full rounded-lg border p-3"
            />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email Address"
              className="mt-4 w-full rounded-lg border p-3"
            />
            <button
              onClick={
                editingLeadId !== null ? handleUpdateLead : handleSaveLead
              }
              className="mt-4 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Save Lead
            </button>
          </div>
        )}

        {/* Recent Leads */}
        <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Recent Leads
              </h2>
              <p className="text-sm text-gray-500">
                Your latest potential customers
              </p>
            </div>

            <button
              onClick={() => setIsFormOpen(true)}
              className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              + Add Lead
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-4">
              {(filteredLeads.length === 0) ? (
                <p className="text-gray-500">No Result found.</p>
              ) :
              (filteredLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onEdit={handleEditLead}
                  OnDelete={handleDeleteLead}
                />)
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
