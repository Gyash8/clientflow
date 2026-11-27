export type LeadType = {
  id: string;
  company: string;
  contactPerson: string;
  role: string;
  phone: string;
  email: string;
  status: "Prospect" | "Contacted" | "Qualified" | "Quote" | "Won" | "Lost";
  followUpDate: string;
};
