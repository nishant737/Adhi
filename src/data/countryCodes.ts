// Country codes for phone fields. `min`/`max` = digits allowed after the code (mobile numbers,
// without the leading 0 used for local dialling). `starts` = the digits a mobile number can begin with.
export type CountryCode = { iso: string; name: string; dial: string; min: number; max: number; starts?: string };

export const countryCodes: CountryCode[] = [
  { iso: "IN", name: "India", dial: "+91", min: 10, max: 10, starts: "6789" },
  { iso: "AE", name: "United Arab Emirates", dial: "+971", min: 9, max: 9, starts: "5" },
  { iso: "SA", name: "Saudi Arabia", dial: "+966", min: 9, max: 9, starts: "5" },
  { iso: "QA", name: "Qatar", dial: "+974", min: 8, max: 8, starts: "3567" },
  { iso: "KW", name: "Kuwait", dial: "+965", min: 8, max: 8, starts: "569" },
  { iso: "OM", name: "Oman", dial: "+968", min: 8, max: 8, starts: "79" },
  { iso: "BH", name: "Bahrain", dial: "+973", min: 8, max: 8, starts: "36" },
  { iso: "IL", name: "Israel", dial: "+972", min: 9, max: 9, starts: "5" },
  { iso: "GB", name: "United Kingdom", dial: "+44", min: 10, max: 10, starts: "7" },
  { iso: "IE", name: "Ireland", dial: "+353", min: 9, max: 9, starts: "8" },
  { iso: "DE", name: "Germany", dial: "+49", min: 10, max: 11, starts: "1" },
  { iso: "FR", name: "France", dial: "+33", min: 9, max: 9, starts: "67" },
  { iso: "IT", name: "Italy", dial: "+39", min: 9, max: 10, starts: "3" },
  { iso: "ES", name: "Spain", dial: "+34", min: 9, max: 9, starts: "67" },
  { iso: "PT", name: "Portugal", dial: "+351", min: 9, max: 9, starts: "9" },
  { iso: "NL", name: "Netherlands", dial: "+31", min: 9, max: 9, starts: "6" },
  { iso: "PL", name: "Poland", dial: "+48", min: 9, max: 9 },
  { iso: "MT", name: "Malta", dial: "+356", min: 8, max: 8, starts: "79" },
  { iso: "CH", name: "Switzerland", dial: "+41", min: 9, max: 9, starts: "7" },
  { iso: "US", name: "United States", dial: "+1", min: 10, max: 10, starts: "2-9" },
  { iso: "CA", name: "Canada", dial: "+1", min: 10, max: 10, starts: "2-9" },
  { iso: "AU", name: "Australia", dial: "+61", min: 9, max: 9, starts: "4" },
  { iso: "NZ", name: "New Zealand", dial: "+64", min: 8, max: 10 },
  { iso: "SG", name: "Singapore", dial: "+65", min: 8, max: 8, starts: "89" },
  { iso: "MY", name: "Malaysia", dial: "+60", min: 9, max: 10, starts: "1" },
  { iso: "JP", name: "Japan", dial: "+81", min: 10, max: 10, starts: "789" },
  { iso: "MV", name: "Maldives", dial: "+960", min: 7, max: 7, starts: "79" },
  { iso: "NP", name: "Nepal", dial: "+977", min: 10, max: 10, starts: "9" },
  { iso: "LK", name: "Sri Lanka", dial: "+94", min: 9, max: 9, starts: "7" },
  { iso: "BD", name: "Bangladesh", dial: "+880", min: 10, max: 10, starts: "1" },
  { iso: "ZA", name: "South Africa", dial: "+27", min: 9, max: 9, starts: "678" },
];

// "IN" -> 🇮🇳
export const flagOf = (iso: string) =>
  String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
