import type { DetailsPrefill } from "../../BuyerDetailsStep";

/**
 * What the lessee entered in the TIS, as the RA form receives it.
 * The RA comes after the TIS, so its "Lessee information" step starts from
 * these answers instead of empty fields. The TIS form itself lives on the
 * tis-old branch; it doesn't save its answers yet, so these are the sample
 * answers its Review shows. Swap them for the submitted TIS once there is
 * a backend.
 */
export const TIS_LESSEE: Required<DetailsPrefill> = {
  personal: {
    Prefix: "Mr",
    "First Name": "John",
    "Middle Name": "Ranson",
    "Last Name": "Doe",
    Suffix: "Jr.",
    "Date of Birth": "1996-08-12",
    Religion: "Catholic",
    "Civil Status": "Single",
    Nationality: "Filipino",
    Citizenship: "Filipino",
    Gender: "Male",
  },
  birthPlace: {
    Country: "Philippines",
    "State/Province": "Metro Manila (NCR)",
    "City/Municipality": "Quezon City",
  },
  contact: {
    "Email Address 1": "dr.alvarez@email.com",
    "Email Address 2": "luna.nova@email.com",
    "Mobile Number 1": "917 984 3485",
    "Mobile Number 2": "917 349 2938",
    Landline: "2 8234 2345",
  },
};

/** "1996-08-12" → "08/12/1996", for the review pages. */
export function usDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${m}/${d}/${y}` : iso;
}
