import { MetadataRoute } from 'next'
import { BUSINESS_CATEGORIES, CATEGORIES, CITIES, BusinessItem, ProfessionalItem, CompanyItem, JobItem } from '@/lib/data'
import { getAllBusinesses } from '@/lib/db-service'
import { getAllProfessionals } from '@/lib/professional-service'
import { getAllCompanies } from '@/lib/company-service'
import { getAllJobs } from '@/lib/job-service'
import { getPublicJobPath } from '@/lib/job-url'
import { BLOG_POSTS } from '@/lib/blog-data'
import {
  getPopulatedCategoryCityPairs,
  getPopulatedCategorySubcategoryPairs,
  normalizeCitySlug,
  isUsCity,
  isPakistaniCity,
  isPakistaniEntity,
  normalizeBusinessCategoryId
} from '@/lib/directory-helpers'
import { POPULAR_SERVICES, getServiceBySlug, getSubcategoryHref } from '@/lib/services-data'

export const revalidate = 86400 // Revalidate sitemap XML every 24h (ISR budget: was hourly)

function safeDate(input?: string | null, fallback: Date = new Date()): Date {
  if (!input) return fallback
  const d = new Date(input)
  return isNaN(d.getTime()) ? fallback : d
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.biznestusa.com'
  const currentDate = new Date()
  const canonicalUrl = (path: string) => path === '/' ? `${baseUrl}/` : `${baseUrl}/${path.replace(/^\/+|\/+$/g, '')}/`

  // 1. Homepage
  const homepageRoute = {
    url: canonicalUrl('/'),
    lastModified: currentDate,
    changeFrequency: 'daily' as const,
    priority: 1.0,
  }

  // 2. Core Portal Hubs
  const corePages = [
    '/business-directory',
    '/professional-directory',
    '/categories',
    '/cities',
    '/jobs',
    '/post-job',
    '/companies',
    '/add-company',
    '/professionals',
    '/add-professional',
    '/blog',
    '/add-business',
    '/html-sitemap',
    '/about',
    '/contact',
    '/careers',
    '/advertise-with-us',
    '/faqs',
    '/help-center',
    '/support'
  ].map((route) => ({
    url: canonicalUrl(route),
    lastModified: currentDate,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // 3. Policy & Trust Pages
  const policyPages = [
    '/privacy',
    '/terms',
    '/cookie-policy',
    '/disclaimer',
    '/editorial-policy',
    '/community-guidelines',
    '/business-listing-guidelines',
    '/verification-policy',
    '/refund-policy',
    '/accessibility',
    '/report-listing',
    '/report-abuse'
  ].map((route) => ({
    url: canonicalUrl(route),
    lastModified: currentDate,
    changeFrequency: 'yearly' as const,
    priority: 0.3,
  }))

  // Fetch approved entities
  let rawBusinesses: BusinessItem[] = []
  try {
    rawBusinesses = await getAllBusinesses(false)
  } catch (err) {
    console.error('Error fetching businesses for sitemap:', err)
  }

  let rawJobs: JobItem[] = []
  try {
    rawJobs = await getAllJobs(false)
  } catch (err) {
    console.error('Error fetching jobs for sitemap:', err)
  }

  let rawProfessionals: ProfessionalItem[] = []
  try {
    rawProfessionals = await getAllProfessionals(false)
  } catch (err) {
    console.error('Error fetching professionals for sitemap:', err)
  }

  let rawCompanies: CompanyItem[] = []
  try {
    rawCompanies = await getAllCompanies(false)
  } catch (err) {
    console.error('Error fetching companies for sitemap:', err)
  }

  // 4. Industry Categories — populated only (empty category pages are thin
  // and were diluting crawl budget; a category is emitted only when at
  // least one approved US listing belongs to it).
  const populatedCategoryIds = new Set(
    rawBusinesses.filter(b => !isPakistaniEntity(b)).map(b => normalizeBusinessCategoryId(b))
  )
  const categoryRoutes = CATEGORIES
    .filter((cat) => populatedCategoryIds.has(cat.id))
    .map((cat) => ({
      url: canonicalUrl(`/category/${cat.id}`),
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 0.9,
    }))

  // 5. Active Cities (Only index cities that are verified US cities)
  const activeCitySlugs = new Set<string>()
  rawBusinesses.forEach(b => {
    if (!isPakistaniEntity(b)) {
      if (b.city && isUsCity(b.city) && !isPakistaniCity(b.city)) activeCitySlugs.add(normalizeCitySlug(b.city))
      if (b.cities) b.cities.forEach(c => {
        if (isUsCity(c) && !isPakistaniCity(c)) activeCitySlugs.add(normalizeCitySlug(c))
      })
    }
  })
  rawJobs.forEach(j => {
    if (!isPakistaniEntity(j) && j.city && isUsCity(j.city) && !isPakistaniCity(j.city)) {
      activeCitySlugs.add(normalizeCitySlug(j.city))
    }
  })
  rawProfessionals.forEach(p => {
    if (!isPakistaniEntity(p) && p.city && isUsCity(p.city) && !isPakistaniCity(p.city)) {
      activeCitySlugs.add(normalizeCitySlug(p.city))
    }
  })
  activeCitySlugs.delete('usa')
  activeCitySlugs.delete('united-states')
  activeCitySlugs.delete('remote')
  activeCitySlugs.delete('nationwide')

  const cityRoutes = Array.from(activeCitySlugs).map((citySlug) => ({
    url: canonicalUrl(`/city/${citySlug}`),
    lastModified: currentDate,
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }))

  // 6. Populated Category + City Landing Pages (Only combinations with real listings)
  const populatedCategoryCityPairs = getPopulatedCategoryCityPairs(rawBusinesses)
  const categoryCityRoutes = populatedCategoryCityPairs
    .filter(pair => isUsCity(pair.citySlug) && !isPakistaniCity(pair.citySlug))
    .map((pair) => ({
      url: canonicalUrl(`/category/${pair.categorySlug}/${pair.citySlug}`),
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    }))

  // 6b. Subcategory Landing Pages — populated only (a subcategory route is
  // emitted only when at least one approved listing exists for it, so the
  // sitemap never points at an empty subcategory page).
  const populatedCategorySubcategoryPairs = getPopulatedCategorySubcategoryPairs(rawBusinesses)
  const categorySubcategoryRoutes = populatedCategorySubcategoryPairs.map((pair) => ({
    url: canonicalUrl(`/category/${pair.categorySlug}/${pair.subcategorySlug}`),
    lastModified: currentDate,
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }))

  // 7. Approved Business Pages (Strict USA Only)
  const approvedBusinesses = rawBusinesses.filter(b => 
    b.status === 'approved' && 
    Boolean(b.slug && b.slug.trim()) &&
    b.slug !== 'verified-business' &&
    b.hasSinglePage !== false &&
    !isPakistaniEntity(b)
  )
  const businessRoutes = approvedBusinesses.map((biz) => ({
    url: canonicalUrl(`/business/${biz.slug}`),
    lastModified: safeDate(biz.approvedAt || biz.submittedAt, currentDate),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  // 8. Active Approved Job Openings (Strict USA Only)
  const approvedJobs = rawJobs.filter((job) => 
    job.status === 'approved' && 
    Boolean(job.slug || job.id) &&
    !isPakistaniEntity(job)
  )
  const jobRoutes = approvedJobs.map((job) => ({
    url: canonicalUrl(getPublicJobPath(job)),
    lastModified: safeDate(job.postedDate || job.postedAt, currentDate),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  // 9. Approved Companies (Strict USA Only)
  const approvedCompanies = rawCompanies.filter((comp) => 
    comp.status === 'approved' && 
    Boolean(comp.slug && comp.slug.trim()) &&
    !isPakistaniEntity(comp)
  )
  const companyRoutes = approvedCompanies.map((comp) => ({
    url: canonicalUrl(`/companies/${comp.slug}`),
    lastModified: currentDate,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  // 10. Approved Professional Profiles (Strict USA Only)
  const approvedPros = rawProfessionals.filter((pro) => 
    pro.status === 'approved' && 
    (pro.profileStatus || 'APPROVED') === 'APPROVED' && 
    Boolean(pro.username || pro.slug) &&
    !isPakistaniEntity(pro)
  )
  const professionalRoutes = approvedPros.map((pro) => ({
    url: canonicalUrl(`/professionals/${pro.username || pro.slug}`),
    lastModified: safeDate(pro.approvedAt || pro.submittedAt || pro.verifiedAt, currentDate),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  // 11. Blog Post Pages
  const rawPostsList = Object.values(BLOG_POSTS)
  const blogPostsBySlug = new Map<string, { slug: string; date: string }>()
  for (const post of rawPostsList) {
    if (post && post.slug && !blogPostsBySlug.has(post.slug)) {
      blogPostsBySlug.set(post.slug, post)
    }
  }
  const allBlogPosts = Array.from(blogPostsBySlug.values())
  const blogRoutes = allBlogPosts.map((post) => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: safeDate(post.date, currentDate),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  // 12. Specialized Sub-Services Landing Pages (Plumbers, Roofers, Electricians, Dog Groomers, etc.)
  // Populated only: a service slug is emitted only when its page would show
  // at least one listing, mirroring app/services/[slug]/page.tsx — keyword
  // match against the business/professional text blob. (The page's
  // parent-category fallback compares biz.category — a display name — to the
  // parent slug, so it never fires for seed or form-submitted listings and
  // is not relied on here.) rawBusinesses/rawProfessionals are
  // approved-only, so the approved-only filter is unchanged.
  const allServiceSlugs = new Set<string>()
  POPULAR_SERVICES.forEach((srv) => allServiceSlugs.add(srv.slug))
  BUSINESS_CATEGORIES.forEach((cat) => {
    cat.subcategories.forEach((sub) => {
      const href = getSubcategoryHref(sub, cat.id)
      const slug = href.replace(/^\/services\//, '').replace(/\/$/, '')
      if (slug) allServiceSlugs.add(slug)
    })
  })

  const populatedServiceSlugs = Array.from(allServiceSlugs).filter((slug) => {
    const service = getServiceBySlug(slug)
    if (!service) return false
    const keywords = service.searchKeywords.map((k) => k.toLowerCase())
    const bizMatch = rawBusinesses.some((biz) => {
      if (isPakistaniEntity(biz)) return false
      const textBlob = `${biz.name} ${biz.category} ${biz.description || ''} ${(biz.services || []).join(' ')} ${(biz.detailedServices || []).join(' ')}`.toLowerCase()
      return keywords.some((kw) => textBlob.includes(kw))
    })
    if (bizMatch) return true
    return rawProfessionals.some((pro) => {
      if (isPakistaniEntity(pro)) return false
      const textBlob = `${pro.name} ${pro.title} ${pro.category} ${pro.bio || ''} ${(pro.skills || []).join(' ')}`.toLowerCase()
      return keywords.some((kw) => textBlob.includes(kw))
    })
  })

  const serviceRoutes = [
    {
      url: canonicalUrl('/services'),
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    ...populatedServiceSlugs.map((slug) => ({
      url: canonicalUrl(`/services/${slug}`),
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }))
  ]

  // Combine all routes
  const allRoutes = [
    homepageRoute,
    ...corePages,
    ...policyPages,
    ...categoryRoutes,
    ...categorySubcategoryRoutes,
    ...serviceRoutes,
    ...cityRoutes,
    ...categoryCityRoutes,
    ...businessRoutes,
    ...jobRoutes,
    ...companyRoutes,
    ...professionalRoutes,
    ...blogRoutes,
  ]

  // Deduplicate entries by URL to ensure XML validity
  const seenUrls = new Set<string>()
  const deduplicatedRoutes: MetadataRoute.Sitemap = []

  for (const item of allRoutes) {
    if (!seenUrls.has(item.url)) {
      seenUrls.add(item.url)
      deduplicatedRoutes.push(item)
    }
  }

  return deduplicatedRoutes
}
