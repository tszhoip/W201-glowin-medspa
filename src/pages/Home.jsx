import { Link } from 'react-router-dom'
import { topTreatments } from '../lib/treatments'
import Button from '../components/ui/Button'
import HomeTreatments from '../components/HomeTreatments'
import { SHOW_TESTIMONIALS } from '../lib/features'
import FocusImage from '../components/FocusImage'
import bannerFocusRaw from '../assets/images/home/banners/focus.txt?raw'
import Section from '../components/ui/Section'
import Highlighted from '../lib/highlight'
import { collectGroup, parseContent } from '../lib/loadContent'
import homeRaw from '../content/home.txt?raw'
import globalRaw from '../content/global.txt?raw'

const c = parseContent(homeRaw)
const testimonials = collectGroup(c, 'TESTIMONIAL', ['QUOTE', 'NAME'])

// Hero banner: one photo from assets/images/home/banners/ picked at random on each visit.
// To add or remove a banner, just add or delete a .jpg in that folder.
// Name a bright photo "...-bright.jpg" to give it a darker overlay so the white headline stays readable.
// Each banner's must-see area (the face; kept in view on narrow screens, desktop stays centered) is set in banners/focus.txt.
const banners = Object.entries(import.meta.glob('../assets/images/home/banners/*.jpg', { eager: true, import: 'default' })).sort(
  ([a], [b]) => a.localeCompare(b),
)
// Local preview only: ?banner=2 always shows the 2nd banner
const forced = import.meta.env.DEV && Number(new URLSearchParams(window.location.search).get('banner'))
// Random on each visit, but never the same photo twice in a row (the last one is remembered in this browser)
function pickBanner() {
  if (forced) return forced - 1
  let last = -1
  try {
    last = Number(localStorage.getItem('glowin-last-banner') ?? -1)
  } catch {
    // storage blocked (private mode etc.): plain random
  }
  let i = Math.floor(Math.random() * banners.length)
  if (banners.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (banners.length - 1))) % banners.length
  try {
    localStorage.setItem('glowin-last-banner', String(i))
  } catch {
    // ignore
  }
  return i
}
const [heroFile, heroBanner] = banners[pickBanner()] || banners[0]
const bannerKeep = Object.fromEntries(
  bannerFocusRaw
    .split('\n')
    .map((line) => line.trim().split(/\s+/))
    .filter((cols) => cols[0] && !cols[0].startsWith('#') && cols.length >= 5)
    .map(([name, ...edges]) => {
      const [left, top, right, bottom] = edges.map((v) => parseFloat(v) / 100)
      return [name, { left, top, right, bottom }]
    }),
)
const heroKeep = bannerKeep[heroFile.split('/').pop()]
const heroIsBright = heroFile.endsWith('-bright.jpg')
const g = parseContent(globalRaw)

// Address comes from global.txt (FOOTER_ADDRESS): street on line 1, city/state/zip on line 2. Also drives the map.
const [street, ...cityParts] = g.FOOTER_ADDRESS.split(',')
const cityLine = cityParts.join(',').trim()
const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(g.FOOTER_ADDRESS)}&output=embed`

// Hidden for now. Set to true to bring the "Top Treatments" section back (data: Top Treatment column in treatments.xlsx).
const SHOW_TOP_TREATMENTS = false

export default function Home() {
  return (
    <div>
      {/* Hero (sits below the fixed header) */}
      <section className="hero">
        <FocusImage
          src={heroBanner}
          keep={heroKeep}
          alt={c.HERO_HEADLINE.replaceAll('*', '')}
          className="absolute inset-0 w-full h-full"
        />
        <div className={`absolute inset-0 ${heroIsBright ? 'bg-black/30' : 'bg-black/10'}`} />
        <div className="relative h-full flex items-center justify-center">
          <div className="text-center text-white px-6 max-w-3xl">
            <h1 className="type-h1 mb-6">
              <Highlighted text={c.HERO_HEADLINE} />
            </h1>
            <Button to="/book-now" variant="light" size="xl">
              {c.HERO_CTA}
            </Button>
          </div>
        </div>
      </section>

      {/* Intro statement - *asterisks* in the copy become the serif highlight */}
      <section>
        <div className="page-container pt-12 pb-[28px] md:pb-16">
          <p className="type-statement md:ml-[25%]">
            <Highlighted text={c.INTRO} />
          </p>
        </div>
      </section>

      {/* Top Treatments - featured rows from the spreadsheet ("Top Treatment" column) */}
      {SHOW_TOP_TREATMENTS && (
        <Section innerClassName="pb-0">
          <h2 className="type-h1 mb-8">Top Treatments</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topTreatments.map((t) => (
              <Link
                key={t.slug}
                to={`/treatments/${t.slug}`}
                className="img-frame group relative block aspect-[417/372]"
              >
                {t.introImage && (
                  <img
                    src={t.introImage}
                    alt={t.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                )}
                <div className={`absolute inset-0 ${heroIsBright ? 'bg-black/30' : 'bg-black/10'}`} />
                <p className="type-h1 absolute inset-0 flex items-center justify-center text-center text-white px-3">
                  {t.shortName}
                </p>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <HomeTreatments copy={c} />

      {/* Your Voice Matters (hidden while SHOW_TESTIMONIALS is off) */}
      {SHOW_TESTIMONIALS && (
      <Section>
        <h2 className="type-kicker mb-10">{c.TESTIMONIALS_TITLE}</h2>

        {/* Quotes: TESTIMONIAL_n_QUOTE / TESTIMONIAL_n_NAME in home.txt (add or remove by numbering) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {testimonials.map((t) => (
            <div key={t.name + t.quote} className="card card-outlined card-interactive">
              <p className="text-sm text-ink-soft leading-relaxed mb-4">{t.quote}</p>
              <p className="text-xs text-ink-soft">— {t.name}</p>
            </div>
          ))}
        </div>
      </Section>
      )}

      {/* Instagram Section - Hidden for now */}

      {/* Location / Direction */}
      <Section>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="text-sm text-ink-soft space-y-2">
            <p>{street}</p>
            <p>{cityLine}</p>
          </div>

          <iframe
            src={mapSrc}
            title="Map"
            width="100%"
            height="300"
            className="border-0 rounded-card"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Section>
    </div>
  )
}
