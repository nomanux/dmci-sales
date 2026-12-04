import { emptyPerson, type IdImage, type Person } from "./fields";

/** Everything the client enters in the CRF form, kept in one place so Review can show it. */

export type Spouse = Person & { id: IdImage };

export type CoBuyer = Person & {
  key: number;
  email: string;
  mobileCode: string;
  mobile: string;
  civilStatus: string;
  id: IdImage;
  spouse: Spouse;
};

export type CrfData = {
  privacyAgreed: boolean;
  buyerId: IdImage;
  personal: Person & { email: string; confirmEmail: string };
  accountType: "individual" | "company";
  companyName: string;
  gender: string;
  civilStatus: string;
  nationality: string;
  mobileCode: string;
  mobile: string;
  landlineCode: string;
  landline: string;
  country: string;
  region: string;
  city: string;
  barangay: string;
  street: string;
  spouse: Spouse;
  coBuyers: CoBuyer[];
  inquiredThrough: string;
  learnedFrom: string[];
  boothExhibit: string;
  salesOffice: string;
  otherSources: string;
  locations: string[];
  properties: string[];
  confirmed: boolean;
};

export const emptySpouse = (): Spouse => ({ ...emptyPerson(), id: null });

let coBuyerKey = 0;
export const emptyCoBuyer = (): CoBuyer => ({
  ...emptyPerson(),
  key: ++coBuyerKey,
  email: "",
  mobileCode: "+63",
  mobile: "",
  civilStatus: "",
  id: null,
  spouse: emptySpouse(),
});

export const initialCrfData = (): CrfData => ({
  privacyAgreed: false,
  buyerId: null,
  personal: { ...emptyPerson(), email: "", confirmEmail: "" },
  accountType: "individual",
  companyName: "",
  gender: "",
  civilStatus: "",
  nationality: "",
  mobileCode: "+63",
  mobile: "",
  landlineCode: "+63",
  landline: "",
  country: "",
  region: "",
  city: "",
  barangay: "",
  street: "",
  spouse: emptySpouse(),
  coBuyers: [],
  inquiredThrough: "",
  learnedFrom: [],
  boothExhibit: "",
  salesOffice: "",
  otherSources: "",
  locations: [],
  properties: [],
  confirmed: false,
});

/** The agent who sent the CRF link (comes from the link in production). */
export const AGENT = { name: "Japanese Francisco Test Mendlgo Zalameda", salesGroup: "Sample group Name" };

export const INQUIRY_CHANNELS = ["Online", "Agent/Broker", "Phone Hotline", "Booth Exhibit", "Sales Office", "Referral"];

export const LOCATIONS = ["Metro Manila", "Quezon City", "Pasig", "Taguig", "Makati", "Mandaluyong", "Parañaque", "Las Piñas", "Cavite", "Laguna", "Rizal", "Cebu", "Boracay"];

export const PROPERTIES = [
  "Alea Residences",
  "Asteria Residences",
  "Accolade Place",
  "Allegra Garden Place",
  "Anissa Heights",
  "Arista Place",
  "Aston Place",
  "Atherton",
  "Acacia Estates",
  "Alta Vista de Boracay",
  "Valeron Tower",
];

export const SALES_OFFICES = ["Head Office", "Alea Residences Showroom", "Asteria Residences Showroom", "Valeron Tower Showroom"];
