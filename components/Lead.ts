export type LeadType = {
  id: number;
  company: string;
  contactPerson: string;
  role: string;
  phone: string;
  email: string;
  status: "Prospect" | "Contacted" | "Qualified" | "Quote" | "Won" | "Lost";
  followUpDate: string;
};
