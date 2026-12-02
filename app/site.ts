/**
 * Single source of truth for the things every page's metadata needs.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * The production domain is aklahomes.com (confirmed Oct 9, 2026).
 *
 * `SITE_URL` is what absolute URLs in the sitemap, the canonical tags and the
 * social link previews are built from. NEXT_PUBLIC_SITE_URL in the hosting
 * environment overrides it; leave that unset or set it to the same domain.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://aklahomes.com"
).replace(/\/$/, "");

export const AGENT = {
  name: "Alexandra Kerr",
  jobTitle: "REALTOR® · Estates Director · Senior Real Estate Specialist",
  license: "01911486",
  phone: "+1-310-795-1440",
  email: "alexandra.kerr@compass.com",
  brokerage: "Compass",
  instagram: "https://instagram.com/alexandrakerrlarealestate",
  /** Her Google Business Profile. Every printed office address links here. */
  mapUrl: "https://www.google.com/maps/place/Alexandra+Kerr,+Real+Estate+Professional/@34.0981458,-118.3318844,17z/data=!3m1!4b1!4m6!3m5!1s0x80c2bfb911188413:0xb4deb0a7b2892059!8m2!3d34.0981458!4d-118.3318844!16s%2Fg%2F11vq55jb8l",
  office: {
    street: "6430 W Sunset Blvd, 6th Floor",
    city: "Los Angeles",
    region: "CA",
    postalCode: "90028",
    country: "US",
    phone: "+1-323-593-6999",
  },
  /** Areas served, for the structured data. Mirrors the neighborhoods page. */
  areas: [
    "Los Feliz",
    "Hollywood Hills",
    "Silver Lake",
    "Hancock Park",
    "Windsor Square",
    "Sunset Strip",
    "Echo Park",
    "Beverly Hills",
    "Brentwood",
    "Santa Monica",
    "Venice",
    "Mar Vista",
  ],
} as const;

export const SITE_NAME = `${AGENT.name} — Los Angeles Real Estate`;

/** Default share image. Absolute, because scrapers don't resolve relative paths. */
export const OG_IMAGE = `${SITE_URL}/opengraph-image`;

/* ---------------------------------------------------------------------------
 * IDX Broker — the full MLS search.
 *
 * Alexandra's own listings render on this site (app/properties). Searching the
 * whole MLS (California Regional MLS) happens on IDX Broker's hosted pages,
 * which wear this site's header and footer through the wrapper at
 * /idx-wrapper (see app/idx-wrapper/route.ts). Every link to those pages is
 * built here, so moving IDX to a custom subdomain later (e.g.
 * search.alexandrakerr.com) is a one-line change.
 * ------------------------------------------------------------------------- */
export const IDX_URL = "https://seda2.idxbroker.com";

export const IDX = {
  mapSearch: `${IDX_URL}/idx/map/mapsearch`,
  advancedSearch: `${IDX_URL}/idx/search/advanced`,
  addressSearch: `${IDX_URL}/idx/search/address`,
  listingIdSearch: `${IDX_URL}/idx/search/listingid`,
  results: `${IDX_URL}/idx/results/listings`,
  openHouses: `${IDX_URL}/idx/featuredopenhouse`,
  emailAlerts: `${IDX_URL}/idx/search/emailupdatesignup`,
  signup: `${IDX_URL}/idx/usersignup`,
  login: `${IDX_URL}/idx/userlogin`,
  account: `${IDX_URL}/idx/myaccount`,
  mortgage: `${IDX_URL}/idx/mortgage`,
  marketReports: `${IDX_URL}/idx/market-reports`,
  browseByCity: `${IDX_URL}/idx/searchbycity`,
} as const;

/** CRMLS on IDX Broker (from the API: mls/approvedmls). */
export const IDX_MLS_ID = "e025";

/** Sale vs. rent, as IDX property-type codes (mls/propertytypes/e025):
 *  sfr = Residential (for sale), lse = Lease. */
export const IDX_LISTING_TYPES = [
  { value: "sfr", label: "Buy" },
  { value: "lse", label: "Rent" },
] as const;

/** Home types, sent as a_propSubType[]. Every value is a CRMLS sub-type that
 *  exists under both Residential and Residential Lease. */
export const IDX_HOME_TYPES = [
  { value: "", label: "Home Type" },
  { value: "Single Family Residence", label: "House" },
  { value: "Condominium", label: "Condo" },
  { value: "Townhouse", label: "Townhouse" },
  { value: "Duplex", label: "Duplex" },
] as const;

/** A link to full-MLS search results on IDX. Every parameter here was checked
 *  against the live results page (the "N Listings" count changes with each):
 *  pt (sfr / lse), ccz=city + city[] (IDX city IDs, app/home-search/cities.ts)
 *  or ccz=zipcode + zipcode[], lp/hp (price range), bd (min beds), tb (min
 *  baths), a_propSubType[] (home type), srt (sort). */
export function idxResultsUrl(f: {
  zips?: readonly string[];
  cityIds?: readonly string[];
  pt?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  homeType?: string;
}): string {
  const p = new URLSearchParams();
  p.set("idxID", IDX_MLS_ID);
  p.set("pt", f.pt || "sfr");
  if (f.zips?.length) {
    p.set("ccz", "zipcode");
    for (const z of f.zips) p.append("zipcode[]", z);
  } else if (f.cityIds?.length) {
    p.set("ccz", "city");
    for (const c of f.cityIds) p.append("city[]", c);
  }
  if (f.minPrice) p.set("lp", String(f.minPrice));
  if (f.maxPrice) p.set("hp", String(f.maxPrice));
  if (f.beds) p.set("bd", String(f.beds));
  if (f.baths) p.set("tb", String(f.baths));
  if (f.homeType) p.append("a_propSubType[]", f.homeType);
  p.set("srt", "newest");
  return `${IDX.results}?${p.toString()}`;
}
