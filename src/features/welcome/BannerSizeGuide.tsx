import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { AVATAR, BANNER } from '@/lib/constants'
import { PAGE_META } from '@/lib/seo'
import { blankDoc, TEMPLATES } from '@/lib/templates'
import { enterEditor, PageLink, REPO_URL } from './shared'

/** LinkedIn's own page for the cover image specification. */
export const LINKEDIN_SPEC_URL = 'https://www.linkedin.com/help/linkedin/answer/a568217/add-or-change-the-background-photo-on-your-profile'
const CONSTANTS_URL = `${REPO_URL}/blob/main/src/lib/constants.ts`

/** Where each photo circle overlaps the banner, in banner pixels, derived from the measured positions. */
const cover = (device: keyof typeof AVATAR) => {
  const a = AVATAR[device]
  return { left: a.x, right: a.x + a.d, top: a.y, diameter: a.d, share: Math.round((a.d / BANNER.width) * 100) }
}
const DESKTOP = cover('desktop')
const MOBILE = cover('mobile')
/** The clear area used by every Openbanner template: content starts at this x. */
const TEMPLATE_CONTENT_X = 590
/** A typical phone is about this many CSS pixels wide; the banner spans roughly the screen. */
const PHONE_WIDTH = 390
const onPhone = (px: number) => Math.round((px * PHONE_WIDTH) / BANNER.width)

const UPDATED = new Date(`${PAGE_META.guide.updated}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

const link = 'font-medium text-fg underline decoration-black/25 underline-offset-[3px] transition-colors hover:decoration-black/60'
const primary =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#111] px-5 text-[15px] font-semibold text-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-[background-color,transform] duration-150 hover:bg-[#2b2b2b] active:scale-[0.98]'

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mt-14 scroll-mt-6 text-[clamp(22px,2.6vw,28px)] leading-[1.2] font-extrabold tracking-[-0.025em] text-balance">
      {children}
    </h2>
  )
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-[17px] leading-[1.7] text-pretty text-[#3d3c39]">{children}</p>
}

/**
 * The banner at scale with both photo circles over it, the area the templates
 * keep clear, and the measurements. Drawn from the same constants the editor uses.
 */
function CoverageDiagram() {
  const H = 640
  const circle = (device: keyof typeof AVATAR, stroke: string, fill: string) => {
    const a = AVATAR[device]
    return <circle cx={a.x + a.d / 2} cy={a.y + a.d / 2} r={a.d / 2} fill={fill} stroke={stroke} strokeWidth={5} strokeDasharray={device === 'mobile' ? '18 12' : undefined} />
  }
  return (
    <figure className="mt-8">
      <svg viewBox={`0 0 ${BANNER.width} ${H}`} role="img" aria-labelledby="coverage-diagram-title" className="w-full">
        <title id="coverage-diagram-title">{`A ${BANNER.width} by ${BANNER.height} pixel LinkedIn banner. The profile photo covers its bottom-left corner: about x ${DESKTOP.left} to ${DESKTOP.right} on desktop and x ${MOBILE.left} to ${MOBILE.right} on mobile. Content placed right of x ${TEMPLATE_CONTENT_X} stays clear on both.`}</title>
        <defs>
          <clipPath id="banner-clip">
            <rect width={BANNER.width} height={BANNER.height} rx={14} />
          </clipPath>
          <pattern id="clear-hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="22" height="22" fill="#e8f3ea" />
            <rect width="8" height="22" fill="#dcecdf" />
          </pattern>
        </defs>
        <rect width={BANNER.width} height={BANNER.height} rx={14} fill="#ececeb" />
        <rect x={TEMPLATE_CONTENT_X} width={BANNER.width - TEMPLATE_CONTENT_X} height={BANNER.height} fill="url(#clear-hatch)" clipPath="url(#banner-clip)" />
        <text x={TEMPLATE_CONTENT_X + 40} y={92} fontSize={40} fontWeight={700} fill="#2f6b3a">
          Clear on desktop and mobile
        </text>
        <text x={TEMPLATE_CONTENT_X + 40} y={142} fontSize={30} fill="#4c7a55">
          x ≥ {TEMPLATE_CONTENT_X}, where Openbanner's templates put text
        </text>
        <text x={40} y={70} fontSize={30} fill="#77756f">
          Top band: clear on both
        </text>
        <line x1={0} x2={BANNER.width} y1={BANNER.height} y2={BANNER.height} stroke="#cfcfcc" strokeWidth={3} />
        {circle('mobile', '#c2410c', 'rgba(234, 88, 12, 0.10)')}
        {circle('desktop', '#be185d', 'rgba(219, 39, 119, 0.16)')}
        <text x={MOBILE.right + 60} y={470} fontSize={30} fill="#be185d" fontWeight={600}>
          Desktop photo: {DESKTOP.diameter} px wide, x {DESKTOP.left}–{DESKTOP.right}
        </text>
        <text x={MOBILE.right + 60} y={520} fontSize={30} fill="#c2410c" fontWeight={600}>
          Mobile photo: {MOBILE.diameter} px wide, x {MOBILE.left}–{MOBILE.right}
        </text>
        <text x={MOBILE.right + 60} y={580} fontSize={26} fill="#77756f">
          Below the line is the profile card, not the banner.
        </text>
      </svg>
      <figcaption className="mt-3 text-sm leading-relaxed text-subtle">
        To scale, in banner pixels. The photo positions are Openbanner's measurements of LinkedIn's current layouts, not figures LinkedIn publishes.
      </figcaption>
    </figure>
  )
}

function SpecTable() {
  const rows: [string, ReactNode][] = [
    ['Recommended size', `${BANNER.width} × ${BANNER.height} pixels`],
    ['Shape', '4:1 (four times as wide as it is tall)'],
    ['File types', 'JPG or PNG'],
    ['Maximum file size', 'Under 8 MB'],
  ]
  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
      <table className="w-full text-left text-[15px]">
        <caption className="sr-only">LinkedIn cover image specification</caption>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-black/[0.06] last:border-0">
              <th scope="row" className="w-[45%] px-5 py-3.5 font-medium text-muted">
                {label}
              </th>
              <td className="px-5 py-3.5 font-semibold">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The LinkedIn banner size guide: the spec, what the photo covers, and how to keep text readable. */
export function BannerSizeGuide() {
  return (
    <article className="mx-auto max-w-[44rem] px-4 pt-6 sm:px-6">
      <p className="text-sm font-medium text-subtle">
        <PageLink to="home" className="transition-colors hover:text-fg">
          Openbanner
        </PageLink>{' '}
        / Guide
      </p>
      <h1 className="mt-5 text-[clamp(32px,4.4vw,48px)] leading-[1.08] font-extrabold tracking-[-0.04em] text-balance">
        LinkedIn banner size: {BANNER.width} × {BANNER.height} pixels
      </h1>
      <p className="mt-4 text-sm text-subtle">
        Updated <time dateTime={PAGE_META.guide.updated}>{UPDATED}</time>
      </p>
      <p className="mt-6 text-[19px] leading-[1.6] text-pretty text-[#2f2e2b]">
        The recommended LinkedIn banner size is <strong>{BANNER.width} × {BANNER.height} pixels</strong>, a JPG or PNG file under 8 MB. LinkedIn now calls it the
        cover image (it used to be the background photo). The size is the easy part. What catches most people out is the profile photo, which sits on top of the
        banner's bottom-left corner and covers more of it on a phone than on a laptop.
      </p>

      <nav aria-label="On this page" className="mt-8 rounded-2xl bg-black/[0.03] px-5 py-4 text-[15px]">
        <p className="font-semibold">On this page</p>
        <ul className="mt-2 grid gap-1.5 text-muted">
          <li><a className="hover:text-fg" href="#specification">The official specification</a></li>
          <li><a className="hover:text-fg" href="#photo-coverage">What your profile photo covers</a></li>
          <li><a className="hover:text-fg" href="#safe-zones">Where text is safe</a></li>
          <li><a className="hover:text-fg" href="#text-size">Text size that survives a phone screen</a></li>
          <li><a className="hover:text-fg" href="#format">PNG or JPG?</a></li>
          <li><a className="hover:text-fg" href="#common-problems">Blurry, cropped or hidden: common problems</a></li>
        </ul>
      </nav>

      <H2 id="specification">The official specification</H2>
      <P>
        These are the figures from{' '}
        <a className={link} href={LINKEDIN_SPEC_URL} target="_blank" rel="noreferrer">
          LinkedIn's help page for cover images
        </a>
        . Some older guides list a 4 MB limit or GIF support; LinkedIn's own page says 8 MB and lists JPG and PNG only.
      </P>
      <SpecTable />
      <P>
        LinkedIn also notes that how the image appears "may change based on the size of your web browser window and screen resolution", so leave a little room
        around the edges rather than running text right up to them.
      </P>

      <H2 id="photo-coverage">What your profile photo covers</H2>
      <P>
        LinkedIn says the cover image appears behind your profile photo, but it does not publish where the photo sits. Openbanner measures it so the editor can warn
        you, and the measurements are{' '}
        <a className={link} href={CONSTANTS_URL} target="_blank" rel="noreferrer">
          in its source code
        </a>
        . They are close approximations of the current layouts and may drift when LinkedIn changes its design.
      </P>
      <ul className="mt-4 grid gap-2 text-[17px] leading-[1.6] text-[#3d3c39]">
        <li>
          <strong>Desktop:</strong> the photo is about {DESKTOP.diameter} px across in banner pixels (roughly {DESKTOP.share}% of the banner's width). It covers from x{' '}
          {DESKTOP.left} to {DESKTOP.right}, from y {DESKTOP.top} down to the bottom edge.
        </li>
        <li>
          <strong>Mobile:</strong> the photo is about {MOBILE.diameter} px across (roughly {MOBILE.share}% of the width). It covers from x {MOBILE.left} to {MOBILE.right}
          , from y {MOBILE.top} down.
        </li>
      </ul>
      <CoverageDiagram />
      <P>
        The mobile circle is the one to design around. It is about a third larger than the desktop one, so a name or logo that clears the photo on your laptop can
        still end up behind it on a phone, which is where many people will see your profile.
      </P>

      <H2 id="safe-zones">Where text is safe</H2>
      <P>Put together, the two layouts leave two areas you can rely on:</P>
      <ul className="mt-4 list-disc space-y-2 pl-6 text-[17px] leading-[1.6] text-[#3d3c39] marker:text-subtle">
        <li>
          <strong>The right side.</strong> Everything right of about x {MOBILE.right} clears both photos. Openbanner's templates start their text at x {TEMPLATE_CONTENT_X}
          , which leaves a margin, so the right {Math.round(((BANNER.width - TEMPLATE_CONTENT_X) / BANNER.width) * 100)}% of the banner is yours.
        </li>
        <li>
          <strong>The top band.</strong> Neither photo reaches above y {DESKTOP.top}, so a thin strip across the top is clear too. It suits a pattern or a short
          line, less so your main message, which reads better at eye level on the right.
        </li>
      </ul>
      <P>
        Keep the bottom-left corner for background only: a colour, a texture, the part of a photo that doesn't matter. If you design in Openbanner, the editor shows
        both circles over your banner and tells you when text or an icon slips behind either one.
      </P>

      <H2 id="text-size">Text size that survives a phone screen</H2>
      <P>
        On a phone the banner is shown at roughly the width of the screen. A typical phone is around {PHONE_WIDTH} points wide, so the banner is drawn at about a
        quarter of its real size. That shrinks text a lot:
      </P>
      <div className="mt-6 overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
        <table className="w-full text-left text-[15px]">
          <caption className="sr-only">Banner text size and its approximate size on a phone</caption>
          <thead className="bg-black/[0.03] text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Text height in the banner</th>
              <th scope="col" className="px-5 py-3 font-medium">On a {PHONE_WIDTH}-point phone</th>
              <th scope="col" className="px-5 py-3 font-medium">Readable?</th>
            </tr>
          </thead>
          <tbody>
            {[
              [32, 'Too small to read'],
              [48, 'Small, fine for a detail line'],
              [64, 'Comfortable'],
              [96, 'Easy, good for a headline'],
            ].map(([px, verdict]) => (
              <tr key={px} className="border-t border-black/[0.06]">
                <td className="px-5 py-3 font-semibold">{px} px</td>
                <td className="px-5 py-3">about {onPhone(px as number)} pt</td>
                <td className="px-5 py-3 text-muted">{verdict}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <P>
        As a rule of thumb, keep your main line at 64 px or more and nothing smaller than about 44 px. These are estimates from the arithmetic above; screens vary,
        so check the mobile preview before you upload.
      </P>

      <H2 id="format">PNG or JPG?</H2>
      <P>
        Use <strong>PNG</strong> when the banner is mostly text, flat colour or gradients: edges stay crisp and there are no compression smudges around letters. Use{' '}
        <strong>JPG</strong> when the banner is mostly a photo, where it gives a much smaller file with no visible difference. Either way, stay under 8 MB.
      </P>
      <P>
        Openbanner exports at {BANNER.width} × {BANNER.height}, or at {BANNER.width * 2} × {BANNER.height * 2}: the same 4:1 shape at twice the resolution, which can
        look sharper on high-density screens. It checks the file against the 8 MB limit before you download.
      </P>

      <H2 id="common-problems">Blurry, cropped or hidden: common problems</H2>
      <h3 className="mt-6 text-[18px] font-semibold">My banner looks blurry</h3>
      <P>
        Usually the image was smaller than {BANNER.width} × {BANNER.height} and LinkedIn stretched it, or a JPG was saved at low quality. Export at full size (or
        twice), and use PNG if the banner is mostly text.
      </P>
      <h3 className="mt-6 text-[18px] font-semibold">Part of my image got cut off</h3>
      <P>
        The image is probably not 4:1. A banner has to be four times as wide as it is tall, so a photo straight from a camera (3:2 or 4:3) has to be cropped to a
        thin strip and loses most of its height. Design at {BANNER.width} × {BANNER.height} from the start.
      </P>
      <h3 className="mt-6 text-[18px] font-semibold">My text is hidden behind my photo</h3>
      <P>
        The text is in the bottom-left corner. Move it right of about x {MOBILE.right}, and check the mobile layout, not only the desktop one.
      </P>

      <section aria-labelledby="guide-cta" className="mt-16 rounded-3xl bg-tint-blue px-6 py-9 sm:px-9">
        <h2 id="guide-cta" className="text-[clamp(22px,2.6vw,28px)] leading-[1.2] font-extrabold tracking-[-0.025em]">
          Make one at the right size
        </h2>
        <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-[#3a4752]">
          Openbanner is a free banner maker that shows your design on a LinkedIn profile, with both photo positions marked. Start blank or from one of{' '}
          {TEMPLATES.length} templates that already keep clear of the photo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className={primary} onClick={() => enterEditor(blankDoc())}>
            Start designing <ArrowRight className="size-4" />
          </button>
          <PageLink
            to="templates"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-white px-5 text-[15px] font-semibold text-fg shadow-[0_0_0_1px_rgb(0_0_0/0.12)] transition-colors hover:bg-white/80"
          >
            Browse templates
          </PageLink>
        </div>
      </section>

      <p className="mt-10 text-sm leading-relaxed text-subtle">
        Sources: the specification is from{' '}
        <a className="underline underline-offset-2 hover:text-fg" href={LINKEDIN_SPEC_URL} target="_blank" rel="noreferrer">
          LinkedIn Help <ArrowUpRight className="inline size-3" />
        </a>
        ; the photo positions are Openbanner's own measurements. Spotted something out of date?{' '}
        <a className="underline underline-offset-2 hover:text-fg" href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">
          Open an issue
        </a>
        .
      </p>
    </article>
  )
}
