/**
 * Static fallback content for The Book Barn.
 * Every value here is overridden at runtime by rows in the database
 * (website_settings / hero_banners / service_sections), so the admin can
 * change them without a code change. These defaults keep the site fast and
 * fully rendered on first paint and during SSR.
 */

export type BusinessSettings = {
  name: string;
  tagline: string;
  company: string;
  description: string;
  logo_url: string | null;
  favicon_url: string | null;
};

export type ContactSettings = {
  address_lines: string[];
  phones: string[];
  email: string;
  whatsapp: string;
  map_embed_url: string;
  map_link: string;
};

export type HoursSettings = { weekday: string; sunday: string };
export type SocialSettings = Record<string, string>;

export const DEFAULT_BUSINESS: BusinessSettings = {
  name: "The Book Barn",
  tagline: "More Than a Bookstore",
  company: "Emerald Enterprises",
  description:
    "The Book Barn is a one-stop destination for academic books, story books, competitive books, school supplies, office supplies, printing, Xerox services, book fairs, exhibitions and library setup.",
  logo_url: null,
  favicon_url: null,
};

export const DEFAULT_CONTACT: ContactSettings = {
  address_lines: [
    "Shop No. 6",
    "Hennur Bagalur Main Road",
    "Next to Sriram Luxor Apartments",
    "Kannur",
    "Bangalore - 560077",
  ],
  phones: ["+91 96117 72177", "+91 70229 95778"],
  email: "print.emeraldenterprises@gmail.com",
  whatsapp: "919611772177",
  map_embed_url:
    "https://www.google.com/maps?q=Hennur%20Bagalur%20Main%20Road%2C%20Kannur%2C%20Bangalore%20560077&output=embed",
  map_link:
    "https://www.google.com/maps/search/?api=1&query=Hennur+Bagalur+Main+Road+Kannur+Bangalore+560077",
};

export const DEFAULT_HOURS: HoursSettings = {
  weekday: "Monday - Saturday: 9:00 AM - 9:00 PM",
  sunday: "Sunday: 10:00 AM - 2:00 PM",
};

export const DEFAULT_SOCIAL: SocialSettings = {
  facebook: "#",
  instagram: "#",
  twitter: "#",
  youtube: "#",
};

export type ServiceItem = {
  title: string;
  slug: string;
  description: string;
  icon: string;
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    title: "Academic Books",
    slug: "academic-books",
    description: "Curated textbooks and reference titles for every board, class and syllabus.",
    icon: "GraduationCap",
  },
  {
    title: "Story Books",
    slug: "story-books",
    description: "Picture books, chapter books and timeless classics for every young reader.",
    icon: "BookOpen",
  },
  {
    title: "Competitive Books",
    slug: "competitive-books",
    description: "Trusted preparation material for entrance and competitive examinations.",
    icon: "Trophy",
  },
  {
    title: "Activity Books",
    slug: "activity-books",
    description: "Colouring, puzzles and skill-building workbooks that make learning joyful.",
    icon: "Palette",
  },
  {
    title: "STEAM Books",
    slug: "steam-books",
    description: "Science, technology, engineering, art and maths titles that spark curiosity.",
    icon: "FlaskConical",
  },
  {
    title: "School Supplies",
    slug: "school-supplies",
    description: "Notebooks, stationery, geometry sets and everything a classroom needs.",
    icon: "Backpack",
  },
  {
    title: "Office Supplies",
    slug: "office-supplies",
    description: "Files, paper, stationery and daily essentials for busy workplaces.",
    icon: "Briefcase",
  },
  {
    title: "Printing",
    slug: "printing",
    description: "High-quality colour and black-and-white printing for every requirement.",
    icon: "Printer",
  },
  {
    title: "Xerox",
    slug: "xerox",
    description: "Fast, crisp photocopying with bulk and same-day turnaround.",
    icon: "Copy",
  },
  {
    title: "Library Setup",
    slug: "library-setup",
    description: "End-to-end library planning, cataloguing and stocking for institutions.",
    icon: "Library",
  },
  {
    title: "Book Fairs",
    slug: "book-fairs",
    description: "On-site book fairs organised for schools and communities.",
    icon: "Tent",
  },
  {
    title: "School Exhibitions",
    slug: "school-exhibitions",
    description: "Curated exhibitions that bring reading culture into your campus.",
    icon: "Presentation",
  },
];

export const DEFAULT_HERO = {
  heading: "More Than a Bookstore",
  subheading:
    "Academic Books, Story Books, Printing, Xerox, School Supplies, Library Setup and much more.",
  primary_label: "Explore Services",
  primary_href: "/services",
  secondary_label: "Contact Us",
  secondary_href: "/contact",
  image_url: null as string | null,
  overlay_opacity: 0.6,
};

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Printing", to: "/printing" },
  { label: "Library Setup", to: "/library-setup" },
  { label: "Contact", to: "/contact" },
] as const;

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (num: string, text = "Hello! I would like to know more about The Book Barn.") =>
  `https://wa.me/${num.replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}`;
