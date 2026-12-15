import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import { Metadata } from 'next'
import Link from 'next/link'
import ListingLogo from '@/components/listing-logo'
import { 
  Search, MapPin, Building2, Briefcase, Users, ShieldCheck, ArrowRight, 
  Sparkles, CheckCircle2, ChevronRight, UserPlus, Plus, ExternalLink,
  Laptop, HeartPulse, UtensilsCrossed, Car, GraduationCap, Wrench, Scissors, Grid,
  PawPrint, Scale, Sparkle, PartyPopper, Home, HardHat, ShoppingBag, DollarSign
} from 'lucide-react'
import { 
  BUSINESS_CATEGORIES, 
  PROFESSIONAL_CATEGORIES, 
  TOP_CITIES, 
  US_STATES, 
  BusinessItem, 
  ProfessionalItem, 
  JobItem 
} from '@/lib/data'
import { getAllBusinesses } from '@/lib/db-service'
import { getAllJobs } from '@/lib/job-service'
import { getAllProfessionals } from '@/lib/professional-service'
import { getPublicJobPath } from '@/lib/job-url'
import { getSubcategoryHref } from '@/lib/services-data'
import { normalizeBusinessCategoryId } from '@/lib/directory-helpers'

export const revalidate = 604800

export const metadata: Metadata = {
  title: "Find Local Businesses, Professionals & Jobs in the USA",
  description: "Search approved local businesses, skilled professionals, and open jobs in New York, Chicago, Austin, and 150+ US cities. Free to browse, no sign-up needed.",
  alternates: {
    canonical: 'https://www.biznestusa.com/',
  },
  openGraph: {
    title: "Find Local Businesses, Professionals & Jobs in the USA",
    description: "Search approved local businesses, skilled professionals, and open jobs in New York, Chicago, Austin, and 150+ US cities. Free to browse, no sign-up needed.",
    url: 'https://www.biznestusa.com/',
    siteName: 'BizNestUSA',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Find Local Businesses, Professionals & Jobs in the USA",
    description: "Search approved local businesses, skilled professionals, and open jobs in New York, Chicago, Austin, and 150+ US cities. Free to browse, no sign-up needed.",
  },
}

const FAQS = [
  {
    question: 'What is BizNestUSA?',
    answer: 'BizNestUSA is a US business directory where you can find local businesses, skilled professionals, and open jobs in 158 cities across 39 states and Washington, D.C. Search is free — no sign-up needed to browse listings.'
  },
  {
    question: 'How do I find a business near me?',
    answer: 'Type what you need — for example "plumber", "dentist", or "restaurant" — then pick your city or state. You can also browse by category, such as Home Services, Technology, Food & Restaurants, or Automotive, and by city pages like New York, Chicago, or Austin.'
  },
  {
    question: 'How much does it cost to list a business?',
    answer: 'Business submission is free. Submit your business details and every listing is reviewed before it goes live.'
  },
  {
    question: 'Are the businesses on BizNestUSA verified?',
    answer: 'Every listing is reviewed by our team before it is published, and listings with no review stay hidden. The Verified badge is separate: an admin awards it only after checking a business or professional. A listing without the badge is approved, not verified.'
  },
  {
    question: 'How can individual professionals create a profile?',
    answer: 'Professionals in technology, healthcare, design, finance, legal, and skilled trades can create a public profile showing their skills, experience, and open-to-work status, so clients and employers in their city can find them.'
  },
  {
    question: 'How do job postings work on the platform?',
    answer: 'Employers post open roles linked to their business profile, with job type, remote, hybrid, or on-site status, salary ranges, and a direct application link. Job seekers can filter by state, city, and workplace type — for example, remote software jobs.'
  }
]

const POPULAR_SEARCH_TERMS = [
  { label: 'Plumbers in Texas', query: 'Plumber', state: 'Texas' },
  { label: 'Restaurants in New York', query: 'Restaurant', state: 'New York' },
  { label: 'Dentists in New York', query: 'Dentist', state: 'New York' },
  { label: 'Software Developers in California', query: 'Software Developer', state: 'California' },
  { label: 'Attorneys in Illinois', query: 'Attorney', state: 'Illinois' },
  { label: 'Accountants in Georgia', query: 'Accountant', state: 'Georgia' },
  { label: 'Electricians in Ohio', query: 'Electrician', state: 'Ohio' },
  { label: 'Remote Software Jobs', query: 'Software Development', workplace: 'Remote' },
]

function getBusinessCategoryIcon(catId: string) {
  switch (catId) {
    case 'home-services': return <Wrench className="w-4 h-4 text-emerald-600" />
    case 'professional-services': return <Briefcase className="w-4 h-4 text-emerald-600" />
    case 'health-wellness': return <HeartPulse className="w-4 h-4 text-rose-600" />
    case 'restaurants-food': return <UtensilsCrossed className="w-4 h-4 text-amber-600" />
    case 'automotive': return <Car className="w-4 h-4 text-teal-600" />
    case 'beauty-personal-care': return <Scissors className="w-4 h-4 text-fuchsia-600" />
    case 'education': return <GraduationCap className="w-4 h-4 text-violet-600" />
    case 'technology': return <Laptop className="w-4 h-4 text-emerald-600" />
    case 'real-estate': return <Home className="w-4 h-4 text-emerald-600" />
    case 'construction': return <HardHat className="w-4 h-4 text-orange-600" />
    case 'retail': return <ShoppingBag className="w-4 h-4 text-pink-600" />
    case 'finance': return <DollarSign className="w-4 h-4 text-emerald-700" />
    case 'pets-animals': return <PawPrint className="w-4 h-4 text-emerald-600" />
    case 'legal-services': return <Scale className="w-4 h-4 text-emerald-700" />
    case 'cleaning-maintenance': return <Sparkle className="w-4 h-4 text-cyan-600" />
    case 'events-weddings': return <PartyPopper className="w-4 h-4 text-pink-600" />
    default: return <Building2 className="w-4 h-4 text-emerald-600" />
  }
}

export default async function HomePage() {
  const [allBusinesses, allJobs, allProfessionals] = await Promise.all([
    getAllBusinesses().catch(() => [] as BusinessItem[]),
    getAllJobs().catch(() => [] as JobItem[]),
    getAllProfessionals().catch(() => [] as ProfessionalItem[])
  ])

  // Live counts — computed from the approved listings actually loaded above,
  // never hardcoded. getAllBusinesses/getAllJobs/getAllProfessionals already
  // return approved-only records by default.
  const allApprovedBusinesses = (allBusinesses || []).filter(b => b.status === 'approved' || !b.status)
  const allApprovedJobs = (allJobs || []).filter(j => j.status === 'approved' || !j.status)
  const allApprovedProfessionals = (allProfessionals || []).filter(p => p.status === 'approved' || !p.status)

  const businessCount = allApprovedBusinesses.length
  const jobCount = allApprovedJobs.length
  const professionalCount = allApprovedProfessionals.length
  const citiesCovered = new Set(
    allApprovedBusinesses.flatMap(b => [b.city, ...(b.cities || [])].filter(Boolean)),
  ).size

  const businessCountByCategory = new Map<string, number>()
  for (const b of allApprovedBusinesses) {
    const id = normalizeBusinessCategoryId(b)
    businessCountByCategory.set(id, (businessCountByCategory.get(id) || 0) + 1)
  }
  const businessCountByCity = new Map<string, number>()
  for (const b of allApprovedBusinesses) {
    const cities = new Set([b.city, ...(b.cities || [])].filter(Boolean))
    for (const c of cities) {
      const key = (c as string).toLowerCase()
      businessCountByCity.set(key, (businessCountByCity.get(key) || 0) + 1)
    }
  }

  // "Recently added" means most recently approved/submitted first.
  const byRecency = (a: { approvedAt?: string; submittedAt?: string; createdAt?: string; created_at?: string }, b: { approvedAt?: string; submittedAt?: string; createdAt?: string; created_at?: string }) =>
    +new Date(b.approvedAt || b.submittedAt || b.createdAt || b.created_at || 0) -
    +new Date(a.approvedAt || a.submittedAt || a.createdAt || a.created_at || 0)
  const approvedBusinesses = [...allApprovedBusinesses].sort(byRecency).slice(0, 6)
  const approvedJobs = [...allApprovedJobs].sort((a, b) =>
    +new Date(b.postedAt || b.postedDate || b.approvedAt || 0) -
    +new Date(a.postedAt || a.postedDate || a.approvedAt || 0)).slice(0, 4)
  const approvedProfessionals = [...allApprovedProfessionals].sort(byRecency).slice(0, 4)

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'BizNestUSA',
    url: 'https://www.biznestusa.com/',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://www.biznestusa.com/search?q={search_term_string}',
      'query-input': 'required name=search_term_string'
    },
    description: 'Search approved local businesses, skilled professionals, and open jobs across 39 states and Washington, D.C. — free to browse.'
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <main id="main-content" className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 pt-14 pb-20 md:pt-20 md:pb-24 px-4 sm:px-6 lg:px-8">
          <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-amber-400/10 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 w-96 h-96 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="relative max-w-5xl mx-auto text-center space-y-6">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-amber-300/40 text-amber-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Free business submission · Businesses, pros &amp; jobs in 39 states + D.C.</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Find a Plumber, Dentist, or Local Business <br className="hidden sm:inline" />
              <span className="text-amber-400">Near You</span>
            </h1>

            <p className="text-emerald-100/90 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Search approved local businesses, skilled professionals, and open jobs in New York, Chicago, Austin, San Francisco, and Seattle — 158 cities across 39 states and Washington, D.C. Free to browse, no sign-up needed to search.
            </p>

            {/* Global Hero Search */}
            <div className="max-w-3xl mx-auto bg-white rounded-3xl p-2.5 sm:p-3 shadow-2xl shadow-emerald-950/40 border border-white/60 text-left mt-8">
              <form action="/search" method="GET" role="search" aria-label="Search directory" className="grid grid-cols-1 md:grid-cols-12 gap-2">
                <div className="md:col-span-6 flex items-center gap-3 px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <label htmlFor="hero-search-q" className="sr-only">Keywords, business, skill or title</label>
                  <input
                    id="hero-search-q"
                    type="text"
                    name="q"
                    aria-label="Keywords, business, skill or title"
                    placeholder="e.g. Plumber, Web Developer, Dental Clinic..."
                    className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none"
                  />
                </div>

                <div className="md:col-span-4 flex items-center gap-2 px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <label htmlFor="hero-location-select" className="sr-only">City or State</label>
                  <select
                    id="hero-location-select"
                    name="location"
                    aria-label="Filter by City or State"
                    className="w-full bg-transparent text-slate-900 text-xs sm:text-sm focus:outline-none cursor-pointer"
                  >
                    <option value="">All States & Cities</option>
                    <optgroup label="Top Metros">
                      {TOP_CITIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Browse by State">
                      {US_STATES.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    aria-label="Search Directory"
                    className="w-full h-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-xl shadow-md shadow-amber-500/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Search</span>
                  </button>
                </div>
              </form>

              {/* Quick Search Chips */}
              <div className="pt-3 px-2 flex items-center gap-2 flex-wrap text-xs text-slate-600">
                <span className="font-semibold text-slate-600">Popular:</span>
                {POPULAR_SEARCH_TERMS.slice(0, 5).map((term, i) => (
                  <span key={term.label} className="inline-flex items-center gap-1.5">
                    <Link
                      href={`/search?q=${encodeURIComponent(term.query)}&location=${encodeURIComponent(term.state || '')}`}
                      className="hover:text-emerald-600 transition-colors"
                    >
                      {term.label}
                    </Link>
                    {i < 4 && <span className="text-slate-400">•</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Core Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto pt-6">
              <Link
                href="/add-business"
                className="p-3.5 bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl transition-all text-left flex items-center gap-3 group backdrop-blur-sm"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-amber-300">List Your Business — Free</h3>
                  <p className="text-xs text-emerald-100/80 font-medium">Free business submission — reviewed before it goes live</p>
                </div>
              </Link>

              <Link
                href="/add-professional"
                className="p-3.5 bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl transition-all text-left flex items-center gap-3 group backdrop-blur-sm"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-amber-300">Create Profile</h3>
                  <p className="text-xs text-emerald-100/80 font-medium">Get found by clients looking for your skills</p>
                </div>
              </Link>

              <Link
                href="/post-job"
                className="p-3.5 bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl transition-all text-left flex items-center gap-3 group backdrop-blur-sm"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-amber-300">Post a Job</h3>
                  <p className="text-xs text-emerald-100/80 font-medium">Reach job seekers across the USA</p>
                </div>
              </Link>
            </div>

          </div>
        </section>

        {/* LIVE DIRECTORY STATS — real counts computed from the approved
            listings loaded above; nothing here is a hardcoded literal. */}
        <section aria-label="Directory statistics" className="bg-emerald-950 text-white px-4 sm:px-6 lg:px-8 py-8 border-y border-amber-400/20">
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">{businessCount.toLocaleString()}</p>
              <p className="text-xs text-emerald-100/80 font-medium mt-1">Approved Businesses</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">{professionalCount.toLocaleString()}</p>
              <p className="text-xs text-emerald-100/80 font-medium mt-1">Professional Profiles</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">{jobCount.toLocaleString()}</p>
              <p className="text-xs text-emerald-100/80 font-medium mt-1">Open Job Postings</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">{citiesCovered.toLocaleString()}</p>
              <p className="text-xs text-emerald-100/80 font-medium mt-1">Cities With Listings</p>
            </div>
          </div>
        </section>

        {/* 2. THE THREE CONNECTED PILLARS (Business -> Jobs -> Professionals) */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Integrated Platform</span>
            <h2 className="text-2xl font-bold text-slate-900">One Connected Ecosystem</h2>
            <p className="text-xs text-slate-600">
              Search by service and city, compare real businesses and professionals, and apply to open jobs — all in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-300 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Find a Local Business</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Search plumbers, dentists, restaurants, contractors, and more by city and service. Every listing is reviewed before it goes live.
              </p>
              <Link href="/search" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline pt-1">
                <span>Find a Business Near You</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-300 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Hire a Skilled Professional</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Find developers, designers, doctors, accountants, attorneys, and tradespeople — with skills, experience, and open-to-work status.
              </p>
              <Link href="/professionals" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline pt-1">
                <span>Find a Professional</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-300 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Find a Job Near You</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Open roles from real employers — Amazon, Walmart, Google, Pfizer, and more. Filter remote, hybrid, or on-site jobs by state and city.
              </p>
              <Link href="/jobs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline pt-1">
                <span>Browse Open Jobs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. BUSINESS DIRECTORY CATEGORIES */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Local Services</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Find a Business by Category
              </h2>
            </div>
            <Link href="/categories" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUSINESS_CATEGORIES.map((cat) => {
              const catCount = businessCountByCategory.get(cat.id) || 0
              return (
              <div
                key={cat.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
                      {getBusinessCategoryIcon(cat.id)}
                    </div>
                    <Link href={`/category/${cat.id}`} className="font-bold text-slate-900 text-sm hover:text-emerald-600">
                      {cat.name}
                    </Link>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
                    {catCount} {catCount === 1 ? 'listing' : 'listings'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 line-clamp-1">{cat.desc}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {cat.subcategories.slice(0, 4).map((sub) => (
                    <Link
                      key={sub}
                      href={getSubcategoryHref(sub, cat.id)}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/80 transition-colors"
                    >
                      {sub}
                    </Link>
                  ))}
                  {cat.subcategories.length > 4 && (
                    <Link
                      href={`/category/${cat.id}`}
                      className="text-[11px] px-2 py-0.5 rounded-md text-emerald-600 font-medium hover:underline"
                    >
                      +{cat.subcategories.length - 4} more
                    </Link>
                  )}
                </div>
              </div>
              )
            })}
          </div>
        </section>

        {/* 4. PROFESSIONAL DIRECTORY CATEGORIES */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Individual Talent</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Hire a Professional by Skill
              </h2>
            </div>
            <Link href="/professionals" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              <span>All Professionals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROFESSIONAL_CATEGORIES.map((proCat) => {
              const proCount = allApprovedProfessionals.filter((p) =>
                (p.category || '').toLowerCase() === proCat.name.toLowerCase() ||
                proCat.professions.some((pr) => pr.toLowerCase() === (p.profession || '').toLowerCase()),
              ).length
              return (
              <div
                key={proCat.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-900 text-sm">{proCat.name}</h3>
                    <p className="text-[11px] text-slate-500">{proCat.desc}</p>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
                    {proCount} {proCount === 1 ? 'profile' : 'profiles'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {proCat.professions.slice(0, 3).map((prof) => (
                    <Link
                      key={prof}
                      href={`/professionals?profession=${encodeURIComponent(prof)}`}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/80 transition-colors"
                    >
                      {prof}
                    </Link>
                  ))}
                  {proCat.professions.length > 3 && (
                    <Link
                      href={`/professionals?category=${encodeURIComponent(proCat.name)}`}
                      className="text-[11px] px-2 py-0.5 rounded-md text-emerald-600 font-medium hover:underline"
                    >
                      +{proCat.professions.length - 3} more
                    </Link>
                  )}
                </div>
              </div>
              )
            })}
          </div>
        </section>

        {/* 5. TOP LOCATIONS (USA METROS & STATES) */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">National Reach</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Find Businesses in Your City
              </h2>
            </div>
            <Link href="/cities" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              <span>View All Cities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {TOP_CITIES.map((city) => {
              const cityCount = businessCountByCity.get(city.toLowerCase()) || 0
              return (
              <Link
                key={city}
                href={`/city/${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className="p-3 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-slate-700 hover:text-emerald-800 transition-colors flex items-center justify-between text-xs font-medium group"
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                  <span className="truncate">{city}</span>
                </div>
                <span className="text-[11px] font-bold text-slate-500 group-hover:text-emerald-600 shrink-0">
                  {cityCount} {cityCount === 1 ? 'listing' : 'listings'}
                </span>
              </Link>
              )
            })}
          </div>
        </section>

        {/* 6. RECENT BUSINESSES (REAL DATA ONLY) */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Live Directory</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Recently Added Businesses
              </h2>
            </div>
            {approvedBusinesses.length > 0 && (
              <Link href="/search" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                <span>View All Businesses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {approvedBusinesses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {approvedBusinesses.map((biz) => (
                <div key={biz.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3">
                    <ListingLogo
                      name={biz.name}
                      src={biz.logo}
                      size={44}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="truncate">
                      <Link href={`/business/${biz.slug}`} className="font-bold text-slate-900 text-sm hover:text-emerald-600 truncate block">
                        {biz.name}
                      </Link>
                      <p className="text-xs text-slate-500 truncate">{biz.category} • {biz.city}, {biz.state || biz.province || 'USA'}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{biz.description}</p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">{biz.phone || 'Contact via profile'}</span>
                    <Link href={`/business/${biz.slug}`} aria-label={`View profile for ${biz.name}`} className="text-emerald-600 font-semibold hover:underline">
                      View Profile &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3 max-w-xl mx-auto">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">No businesses listed yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Be the first to list your company and connect with customers searching for local services in your city.
              </p>
              <Link
                href="/add-business"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>List Your Business Now</span>
              </Link>
            </div>
          )}
        </section>

        {/* 7. RECENT JOBS (REAL DATA ONLY) */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Career Opportunities</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Jobs Hiring Now Across the USA
              </h2>
            </div>
            {approvedJobs.length > 0 && (
              <Link href="/jobs" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                <span>View All Jobs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {approvedJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {approvedJobs.map((job) => (
                <div key={job.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between gap-3 hover:border-emerald-300 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ListingLogo
                        name={job.company}
                        src={job.companyLogo}
                        size={40}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{job.title}</h3>
                        <p className="text-xs text-slate-500">{job.company} • {job.city}, {job.state || 'USA'}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {job.workplaceType || job.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{job.description}</p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{job.salary}</span>
                    <Link href={getPublicJobPath(job)} aria-label={`Apply for ${job.title} at ${job.company}`} className="text-emerald-600 font-semibold hover:underline">
                      Apply Now &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3 max-w-xl mx-auto">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">No open positions posted yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Are you hiring? Post your opening on BizNestUSA to reach skilled professionals across the United States.
              </p>
              <Link
                href="/post-job"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post an Open Role</span>
              </Link>
            </div>
          )}
        </section>

        {/* 8. RECENT PROFESSIONALS (REAL DATA ONLY) */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Skilled Talent</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Professionals Open to Work
              </h2>
            </div>
            {approvedProfessionals.length > 0 && (
              <Link href="/professionals" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                <span>View All Professionals</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {approvedProfessionals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {approvedProfessionals.map((pro) => (
                <div key={pro.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3 hover:border-slate-300 transition-colors">
                  <div className="flex items-center gap-3">
                    <ListingLogo
                      name={pro.name}
                      src={pro.avatar}
                      size={44}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="truncate">
                      <Link href={`/professionals/${pro.username}`} className="font-bold text-slate-900 text-sm hover:text-emerald-600 truncate block">
                        {pro.name}
                      </Link>
                      <p className="text-xs text-slate-500 truncate">{pro.profession}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{pro.bio}</p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">{pro.city}, {pro.state || 'USA'}</span>
                    <Link href={`/professionals/${pro.username}`} aria-label={`View profile for ${pro.name}`} className="text-emerald-600 font-semibold hover:underline">
                      View Profile &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3 max-w-xl mx-auto">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">No professional profiles created yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Showcase your skills, portfolio, and experience. Join our directory as a certified professional or consultant.
              </p>
              <Link
                href="/add-professional"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Professional Profile</span>
              </Link>
            </div>
          )}
        </section>

        {/* 9. PLATFORM FAQS */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Business Search, Listing &amp; Jobs — FAQs</h2>
            <p className="text-xs text-slate-500">How to find a business, list your company, and apply for jobs on BizNestUSA.</p>
          </div>

          <div className="divide-y divide-slate-200 bg-white rounded-xl border border-slate-200 px-6 shadow-xs">
            {FAQS.map((faq, i) => (
              <div key={i} className="py-4 space-y-1">
                <h3 className="text-sm font-bold text-slate-900">{faq.question}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 10. FINAL CTA — free listing CTA */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="bg-emerald-600 rounded-2xl px-6 py-10 sm:px-10 text-center space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Own a Business? Get Found by Customers Searching in Your City
            </h2>
            <p className="text-sm text-emerald-100 max-w-2xl mx-auto leading-relaxed">
              List your business free. Submit in minutes — we review every listing before it goes live. Searching is always free.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/add-business"
                className="px-5 py-2.5 bg-white text-emerald-700 font-semibold text-sm rounded-xl shadow-xs hover:bg-emerald-50 transition-colors"
              >
                List Your Business — Free
              </Link>
              <Link
                href="/search"
                className="px-5 py-2.5 bg-emerald-700 text-white font-semibold text-sm rounded-xl border border-emerald-500 hover:bg-emerald-800 transition-colors"
              >
                Search Businesses Free
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
