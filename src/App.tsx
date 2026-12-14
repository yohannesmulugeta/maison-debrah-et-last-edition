import ShowroomHQ, { ShowroomFilms } from './ShowroomHQ'
import './showroom-editorial.css'
import './maison-editorial-v2.css'
import { showroomPhoto, photoMeta } from './OriginalMedia'
import coverPhotos from './collection-cover-photos.json'
import { MaterialsPreview } from './MaterialsPreview'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { categories, categoryName, productCategory, productsInCategory, topCategories, type Product } from './data/catalog'
import { collectionShowroomScenes, homeShowroomScenes } from './data/projectImages'
import siteData from './data/site.json'
import { PolicyContent, type PolicyType } from './PolicyContent'
import { useInquirySubmission } from './inquiry'
import { hasPhoneCharacters, isValidPhone } from './phone'

const ETHIOPIA_CONTACT = siteData.contact
const HOME_CONTENT = siteData.home
const mediaHero = homeShowroomScenes.map((scene,index) => index === 1
 ? {...scene, label:'Living', alt:photoMeta['living-wide'].alt} : scene)
const GENERAL_WHATSAPP_MESSAGE = 'Hello Maison Debrah Ethiopia,\n\nI would like to learn more about your collection. Could you please assist me?\n\nThank you.'
const PHONE_ERROR = 'Enter 7–15 digits. Only spaces and a leading + are allowed.'
const whatsappUrl = (message: string) => `https://wa.me/${ETHIOPIA_CONTACT.whatsappRaw}?text=${encodeURIComponent(message)}`
const emailUrl = (address: string, subject: string, body: string) => `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
const productInquiryMessage = (product: Product, quantity: number) =>
  `Hello Maison Debrah Ethiopia,\n\nI'm interested in ${product.name}${product.sku ? ` (reference: ${product.sku})` : ''}.\nQuantity: ${quantity}\n\nCould you please confirm its details, availability, price, and delivery options in Ethiopia?\n\nThank you.`
const policyTitles: Record<PolicyType, string> = {
  shipping: 'Delivery & logistics',
  returns: 'Custom orders & returns',
  privacy: 'Privacy policy',
  terms: 'Terms & conditions',
}

const asset = (src: string) => src.startsWith('/') && !src.startsWith(import.meta.env.BASE_URL) ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src
const reference = (name: string) => asset(`/images/reference-home/${name}`)
const brochureUrl = 'https://online.flippingbook.com/view/1004331464/'
const CART_STORAGE_KEY = `maison-debrah-cart:${import.meta.env.BASE_URL}`
const SHOWROOM_LOGO_DOCK_DISTANCE = 220
const showroomStoryCopy = [
  { title: HOME_CONTENT.heroTitle, description: HOME_CONTENT.heroDescription },
  { title: 'Notice the details', description: 'See the curved sofa, sculptural mirrors and chandelier together.' },
  { title: 'At the reception', description: 'See the reception desks and lighting inside the Maison Debrah showroom.' },
  { title: 'Explore the spaces', description: 'See seating, tables and lighting together in the Maison Debrah showroom.' },
] as const

type Cart = Record<string, number>
function loadCart(): Cart {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
    return Object.fromEntries(
      Object.entries(saved)
        .filter(([slug, quantity]) => slug.length > 0 && typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0)
        .map(([slug, quantity]) => [slug, Math.min(99, quantity as number)])
    )
  } catch {
    return {}
  }
}

const menuGroups = [
  {
    label: 'Furniture',
    to: '/collection/meubilair',
    items: [
      ['Sofas & sectionals', 'banken-hoekbanken'],
      ['Armchairs & statement chairs', 'fauteuils-statement-stoelen'],
      ['Dining chairs & stools', 'eetkamerstoelen-barkrukken'],
      ['Dining tables', 'eetkamertafels'],
      ['Coffee tables', 'salontafels'],
      ['Side tables', 'bijzettafels'],
      ['Console tables', 'consoletafels'],
      ['Desks', 'bureaus'],
      ['Chests & bedside tables', 'commodes-nachtkastjes'],
      ['Sideboards', 'dressoires'],
      ['Consoles', 'consoles'],
      ['Bookcases & shelving', 'boekenkasten-planken'],
      ['Beds & headboards', 'bedden-hoofdborden'],
      ['TV cabinets', 'tv-meubels'],
      ['Pedestals', 'pilaren'],
    ].map(([label, slug]) => ({ label, to: `/collection/${slug}` })),
  },
  {
    label: 'Lighting',
    to: '/collection/verlichting',
    items: [
      ['Pendants & chandeliers', 'hanglampen-kroonluchters'],
      ['Table lamps', 'tafellampen'],
      ['Wall lamps', 'wandlampen'],
      ['Floor lamps', 'staande-lampen'],
    ].map(([label, slug]) => ({ label, to: `/collection/${slug}` })),
  },
  {
    label: 'Decoration',
    to: '/collection/decoratie',
    items: [
      ['Mirrors', 'spiegels'],
      ['Vases & planters', 'vazen-en-plantenbakken'],
    ].map(([label, slug]) => ({ label, to: `/collection/${slug}` })),
  },
  {
    label: 'Projects',
    to: '/projects',
    items: [
      { label: 'Showroom gallery', to: '/projects' },
      { label: 'Hospitality', to: '/hospitality' },
      { label: 'Home interiors', to: '/home-interiors' },
    ],
  },
  {
    label: 'About us',
    to: '/about',
    items: [{ label: 'Maison Debrah Ethiopia', to: '/about' }],
  },
  {
    label: 'Contact',
    to: '/contact',
    items: [
      { label: 'Customer service', to: '/customer-service' },
      { label: 'Frequently asked questions', to: '/faq' },
    ],
  },
]
const megaMenuImages: Record<string, string> = { Furniture: '3.jpg', Lighting: '2.jpg', Decoration: '5.jpg' }

function DesktopMenu({
  group,
  openMenu,
  setOpenMenu,
  onHoverMenu,
}: {
  group: (typeof menuGroups)[number]
  openMenu: string | null
  setOpenMenu: (value: string | null) => void
  onHoverMenu?: (value: string | null) => void
}) {
  const image = megaMenuImages[group.label]
  const hover = onHoverMenu ?? setOpenMenu
  return (
    <div
      className={`nav-menu ${image ? 'nav-menu--mega' : 'nav-menu--simple'}`}
      data-open={openMenu === group.label}
      onMouseEnter={() => hover(group.label)}
      onMouseLeave={() => hover(null)}
      onFocus={() => setOpenMenu(group.label)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpenMenu(null)
      }}
    >
      <div className="nav-menu-trigger">
        <NavLink to={group.to}>{group.label}</NavLink>
        <button
          className="nav-chevron"
          type="button"
          aria-label={`Open ${group.label} menu`}
          aria-expanded={openMenu === group.label}
          onClick={() => setOpenMenu(group.label)}
        >
          <span aria-hidden="true" />
        </button>
      </div>
      <div className={`nav-dropdown ${image ? 'nav-dropdown--mega' : 'nav-dropdown--simple'}`}>
        <div className="nav-dropdown-panel">
          <div className="nav-dropdown-links">
            {group.items.map((item) => (
              <Link key={`${group.label}-${item.to}`} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
          {image && <img src={reference(image)} alt="" />}
        </div>
      </div>
    </div>
  )
}

function Icon({ name }: { name: 'search' | 'account' | 'cart' | 'whatsapp' | 'whatsapp-outline' | 'instagram' | 'linkedin' | 'arrow-up' | 'message' }) {
  if (name === 'search') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.8" /><path d="m16 16 5 5" /></svg>
  if (name === 'account') return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="3.3" /><path d="M4.5 21v-2.2a7.5 7.5 0 0 1 15 0V21" /></svg>
  if (name === 'cart') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h2l2.1 12.5h13.1l2-9.5H5" /><circle cx="8" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
  if (name === 'whatsapp') {
    return (
      <svg viewBox="0 0 175.216 175.552" aria-hidden="true">
        <defs>
          <linearGradient id="wa-icon-grad" x1="85.915" x2="86.535" y1="32.567" y2="137.092" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#57d163" />
            <stop offset="1" stopColor="#23b33a" />
          </linearGradient>
        </defs>
        <path
          fill="#fff"
          d="m12.966 161.238 10.439-38.114a73.42 73.42 0 0 1-9.821-36.772c.017-40.556 33.021-73.55 73.578-73.55 19.681.01 38.154 7.669 52.047 21.572s21.537 32.383 21.53 52.037c-.018 40.553-33.027 73.553-73.578 73.553h-.032c-12.313-.005-24.412-3.094-35.159-8.954z"
        />
        <path
          fill="url(#wa-icon-grad)"
          d="M87.184 25.227c-33.733 0-61.166 27.423-61.178 61.13a60.98 60.98 0 0 0 9.349 32.535l1.455 2.313-6.179 22.558 23.146-6.069 2.235 1.324c9.387 5.571 20.15 8.517 31.126 8.523h.023c33.707 0 61.14-27.426 61.153-61.135a60.75 60.75 0 0 0-17.895-43.251 60.75 60.75 0 0 0-43.235-17.928z"
        />
        <path
          fill="#fff"
          fillRule="evenodd"
          d="M68.772 55.603c-1.378-3.061-2.828-3.123-4.137-3.176l-3.524-.043c-1.226 0-3.218.46-4.902 2.3s-6.435 6.287-6.435 15.332 6.588 17.785 7.506 19.013 12.718 20.381 31.405 27.75c15.529 6.124 18.689 4.906 22.061 4.6s10.877-4.447 12.408-8.74 1.532-7.971 1.073-8.74-1.685-1.226-3.525-2.146-10.877-5.367-12.562-5.981-2.91-.919-4.137.921-4.746 5.979-5.819 7.206-2.144 1.381-3.984.462-7.76-2.861-14.784-9.124c-5.465-4.873-9.154-10.891-10.228-12.73s-.114-2.835.808-3.751c.825-.824 1.838-2.147 2.759-3.22s1.224-1.84 1.836-3.065.307-2.301-.153-3.22-4.032-10.011-5.666-13.647"
        />
      </svg>
    )
  }
  if (name === 'whatsapp-outline') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.4 11.6a8.4 8.4 0 0 1-12.4 7.3L3 20l1.2-4.7a8.4 8.4 0 1 1 16.2-3.7Z" />
        <path d="M8.3 7.8c.3-.4.8-.4 1.1 0l1 1.5c.2.3.2.7-.1 1l-.6.6a8.7 8.7 0 0 0 3.4 3.4l.6-.6c.3-.3.7-.3 1-.1l1.5 1c.4.3.4.8 0 1.1-.6.6-1.2.9-2 .7-3.2-.7-5.9-3.4-6.6-6.6-.2-.8.1-1.4.7-2Z" />
      </svg>
    )
  }
  if (name === 'message') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
  }
  if (name === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    )
  }
  if (name === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

function ProductImage({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>()
  if (!src || failedSrc === src) return <div className={`image-fallback ${className}`} role="img" aria-label={`${alt} image unavailable`}>Image unavailable</div>
  return <img className={className} src={asset(src)} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
}

function Header({ count }: { count:number }) {
  const {pathname,search}=useLocation()
  const [homeDocked,setHomeDocked]=useState(false)
  useLayoutEffect(()=>{
    if(pathname!=='/')return
    let frame=0
    const sync=()=>{
      const section=document.getElementById('collection-paths')
      setHomeDocked(!!section && section.getBoundingClientRect().top<=Math.min(180,window.innerHeight*.24))
    }
    const queue=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)}
    queue()
    window.addEventListener('scroll',queue,{passive:true})
    window.addEventListener('resize',queue)
    window.addEventListener('load',queue)
    const layout=new ResizeObserver(queue)
    layout.observe(document.body)
    return ()=>{
      cancelAnimationFrame(frame);layout.disconnect()
      window.removeEventListener('scroll',queue)
      window.removeEventListener('resize',queue)
      window.removeEventListener('load',queue)
    }
  },[pathname])
  if(pathname==='/' && !homeDocked)return <HomeHeader count={count}/>
  return <CompactHeader key={pathname+search} count={count} homeDocked={pathname==='/'} />
}

function HomeHeader({ count }: { count: number }) {
  const [open, setOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const mobileNav = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const location = useLocation()

  const isHome = location.pathname === '/'
  const isTransparent = isHome && !isScrolled && !openMenu && !open

  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleScroll = () => {
      const desktop = window.matchMedia('(min-width: 801px)').matches
      const animated = !motion.matches
      const story = isHome ? document.querySelector('.showroom-story') : null
      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 158
      setIsScrolled(isHome && story ? story.getBoundingClientRect().bottom <= headerHeight : window.scrollY >= 30)

      const progress = animated ? Math.min(1, Math.max(0, window.scrollY / SHOWROOM_LOGO_DOCK_DISTANCE)) : 1
      const brand = headerRef.current?.querySelector<HTMLElement>('.brand')
      const brandWidth = brand?.offsetWidth ?? 310
      const compactHeight = window.innerHeight <= 760
      const openingWidth = desktop
        ? Math.min(compactHeight ? 500 : 680, window.innerWidth * (compactHeight ? 0.4 : 0.45))
        : Math.min(320, window.innerWidth * 0.82)
      const openingCenter = window.innerHeight / 2
      const brandCenter = (brand?.offsetTop ?? 0) + (brand?.offsetHeight ?? 105) / 2
      const brandCenterX = (brand?.offsetLeft ?? 0) + brandWidth / 2
      headerRef.current?.style.setProperty('--brand-shift-x', `${(window.innerWidth / 2 - brandCenterX) * (1 - progress)}px`)
      headerRef.current?.style.setProperty('--brand-shift', `${(openingCenter - brandCenter) * (1 - progress)}px`)
      headerRef.current?.style.setProperty('--brand-scale', String(1 + (openingWidth / brandWidth - 1) * (1 - progress)))
      const navOpacity = !isHome || !desktop || !animated || openMenu || open || window.scrollY <= 40 ? 1
        : window.scrollY < 75 ? (75 - window.scrollY) / 35
          : window.scrollY <= SHOWROOM_LOGO_DOCK_DISTANCE ? 0
            : Math.min(1, (window.scrollY - SHOWROOM_LOGO_DOCK_DISTANCE) / 40)
      headerRef.current?.style.setProperty('--nav-opacity', String(navOpacity))
      headerRef.current?.style.setProperty('--nav-pointer', navOpacity >= 0.95 ? 'auto' : 'none')
      const desktopNav = headerRef.current?.querySelector<HTMLElement>('.desktop-nav')
      if (desktopNav) desktopNav.inert = navOpacity < 0.95
      const searchOpacity = !isHome || desktop || !animated || open ? 1
        : Math.min(1, Math.max(0, (window.scrollY - SHOWROOM_LOGO_DOCK_DISTANCE) / 40))
      headerRef.current?.style.setProperty('--mobile-search-opacity', String(searchOpacity))
      const search = headerRef.current?.querySelector<HTMLElement>('.header-search')
      if (search) search.inert = searchOpacity < 0.95
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    motion.addEventListener('change', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      motion.removeEventListener('change', handleScroll)
    }
  }, [isHome, location.pathname, openMenu, open])

  useEffect(() => {
    if (open) mobileNav.current?.querySelector<HTMLButtonElement>('.mobile-top button')?.focus()
  }, [open])
  const closeMobileMenu = () => {
    setOpen(false)
    menuToggle.current?.focus()
  }
  const handleMobileMenuKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      closeMobileMenu()
      return
    }
    if (event.key !== 'Tab') return
    const items = mobileNav.current?.querySelectorAll<HTMLElement>('a, button, summary')
    if (!items?.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
  const search = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setOpenMenu(null)
    const query = String(new FormData(event.currentTarget).get('q') || '').trim()
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop')
  }
  const skipToContent = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    const main = document.getElementById('main-content')
    if (!main) return
    main.tabIndex = -1
    main.focus({ preventScroll: true })
    main.scrollIntoView()
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToContent}>Skip to content</a>
      <header ref={headerRef} className={`site-header ${isHome ? 'site-header--home' : ''} ${isTransparent ? 'site-header--transparent' : 'site-header--solid'} ${isHome && !openMenu && !open ? 'site-header--logo-floating' : ''}`}>
        <div className="header-top">
          <form className="header-search" role="search" onSubmit={search}>
            <Icon name="search" />
            <input name="q" type="search" placeholder="Search collection" aria-label="Search collection" />
            <button type="submit" aria-label="Search collection"><Icon name="search" /></button>
          </form>
          <Link className="brand" to="/" aria-label="Maison Debrah Ethiopia home">
            <img src={reference('MAISON_DEBRAH_LOGO_POS_RGB.svg')} alt="Maison Debrah Ethiopia" width="1300" height="360" />
          </Link>
          <div className="header-actions">
            <Link to="/contact" aria-label="Showroom & Inquiries"><Icon name="account" /></Link>
            <Link to="/cart" aria-label={`Cart, ${count} items`}>
              <Icon name="cart" />
              {count > 0 && <span className="cart-count">{count}</span>}
            </Link>
            <button ref={menuToggle} className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
        <nav className="desktop-nav" aria-label="Main navigation" onClick={(event) => { if ((event.target as Element).closest('a')) setOpenMenu(null) }}>
          <NavLink to="/" end>Home</NavLink>
          {menuGroups.slice(0, 5).map((group) => <DesktopMenu group={group} openMenu={openMenu} setOpenMenu={setOpenMenu} key={group.label} />)}
          <NavLink to="/professionals">Trade</NavLink>
          <a href={brochureUrl} target="_blank" rel="noreferrer">Brochure</a>
          <DesktopMenu group={menuGroups[5]} openMenu={openMenu} setOpenMenu={setOpenMenu} />
        </nav>
        {open && (
          <div className="mobile-shade" onClick={closeMobileMenu}>
            <nav ref={mobileNav} className="mobile-nav" aria-label="Mobile navigation" onKeyDown={handleMobileMenuKeyDown} onClick={(event) => { if ((event.target as Element).closest('a')) setOpen(false); event.stopPropagation() }}>
              <div className="mobile-top">
                <strong>Maison Debrah Ethiopia</strong>
                <button type="button" onClick={closeMobileMenu} aria-label="Close menu">×</button>
              </div>
              <Link to="/">Home</Link>
              {menuGroups.map((group) => (
                <details key={group.label}>
                  <summary>{group.label}</summary>
                  <Link to={group.to}>View all {group.label.toLowerCase()}</Link>
                  {group.items.map((item) => (
                    <Link to={item.to} key={`${group.label}-${item.to}`}>{item.label}</Link>
                  ))}
                </details>
              ))}
              <Link to="/professionals">For Professionals</Link>
              <a href={brochureUrl} target="_blank" rel="noreferrer">Brochure</a>
              <Link to="/contact">Addis Ababa Showroom</Link>
              <Link to="/cart">Inquiry Cart ({count})</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}


function CompactHeader({ count, homeDocked }: { count: number; homeDocked: boolean }) {
  const [panel,setPanel]=useState<'menu'|'search'|null>(null)
  const [openMenu,setOpenMenu]=useState<string|null>(null)
  const hoverTimer=useRef<number|undefined>(undefined)
  const headerRef=useRef<HTMLElement>(null)
  const searchToggle=useRef<HTMLButtonElement>(null)
  const menuToggle=useRef<HTMLButtonElement>(null)
  const searchInput=useRef<HTMLInputElement>(null)
  const navigate=useNavigate()
  const location=useLocation()
  const showroom=/^\/projects\/?$/.test(location.pathname)
  function setDesktopMenu(value:string|null){
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current=undefined
    setOpenMenu(value)
  }
  function hoverCompactMenu(value:string|null){
    window.clearTimeout(hoverTimer.current)
    if(!openMenu || value===openMenu){setDesktopMenu(value);return}
    hoverTimer.current=window.setTimeout(()=>setDesktopMenu(value),value ? 140 : 200)
  }
  function dismiss(){
    setPanel(null)
    setDesktopMenu(null)
  }
  useEffect(()=>()=>{
    window.clearTimeout(hoverTimer.current)
  },[])
  useEffect(()=>{
    if(panel==='search') searchInput.current?.focus()
    function outside(e:PointerEvent){
      if(e.target instanceof Node && !headerRef.current?.contains(e.target)){
        window.clearTimeout(hoverTimer.current)
        setPanel(null);setOpenMenu(null)
      }
    }
    function escape(e:KeyboardEvent){
      if(e.key!=='Escape'||!panel) return
      setPanel(null)
      if(panel==='search') searchToggle.current?.focus()
      else menuToggle.current?.focus()
    }
    const desktop=window.matchMedia('(min-width: 1101px)')
    function resize(){if(desktop.matches)setPanel(v=>v==='menu'?null:v)}
    desktop.addEventListener('change',resize)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{
      desktop.removeEventListener('change',resize)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',escape)
    }
  },[panel])
  const search=(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault()
    const q=String(new FormData(e.currentTarget).get('q')??'').trim()
    dismiss();navigate(q ? '/shop?q='+encodeURIComponent(q) : '/shop')
  }
  const links=<>
    <Link to="/">Home</Link>
    {menuGroups.map(group=><details key={group.label}>
      <summary>{group.label}</summary>
      <Link to={group.to}>View all {group.label.toLowerCase()}</Link>
      {group.items.map(item=><Link to={item.to} key={group.label+'-'+item.to}>{item.label}</Link>)}
    </details>)}
    <Link to="/professionals">For Professionals</Link>
    <a href={brochureUrl} target="_blank" rel="noreferrer">Brochure</a>
    <Link to="/contact">Addis Ababa Showroom</Link>
    <Link to="/cart">Inquiry Cart ({count})</Link>
  </>
  return <>
    <a className="skip-link" href="#main-content" onClick={e=>{
      e.preventDefault()
      const main=document.getElementById('main-content')
      if(main){main.tabIndex=-1;main.focus({preventScroll:true});main.scrollIntoView()}
    }}>Skip to content</a>
    <header ref={headerRef} className={'site-header site-header--showroom site-header--shared-compact'+(homeDocked?' site-header--home-docked':'')}
      onBlur={e=>{if(panel && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) dismiss()}}>
      <div className="header-top">
        <Link className="brand" to="/" onClick={dismiss} aria-label="Maison Debrah Ethiopia home"><img src={reference('MAISON_DEBRAH_LOGO_POS_RGB.svg')} alt="Maison Debrah Ethiopia" width="1300" height="360" /></Link>
        <nav className="desktop-nav mdhq-desktop-nav" aria-label="Main navigation" onMouseEnter={()=>{if(panel==='search')setPanel(null)}} onClick={event=>{if((event.target as Element).closest('a'))dismiss()}}>
          <NavLink to="/" end>Home</NavLink>
          {menuGroups.slice(0,5).map(group=><DesktopMenu group={group} openMenu={openMenu} setOpenMenu={setDesktopMenu} onHoverMenu={hoverCompactMenu} key={group.label}/>)}
          <NavLink to="/professionals">Trade</NavLink>
          <a href={brochureUrl} target="_blank" rel="noreferrer">Brochure</a>
          <DesktopMenu group={menuGroups[5]} openMenu={openMenu} setOpenMenu={setDesktopMenu} onHoverMenu={hoverCompactMenu}/>
        </nav>
        <div className="header-actions mdhq-quick-actions">
          <button type="button" ref={searchToggle} aria-label="Search" title="Search collection" aria-expanded={panel==='search'} aria-controls={panel==='search'?'shared-site-search':undefined} onClick={()=>{setDesktopMenu(null);setPanel(panel==='search'?null:'search')}}><Icon name="search"/></button>
          <Link to="/contact" onClick={dismiss} aria-label="Contact showroom" title="Contact showroom"><Icon name="message"/></Link>
          <Link to="/cart" onClick={dismiss} aria-label={'Cart, '+count+' items'} title="Inquiry Cart"><Icon name="cart"/>{count>0 && <span className="cart-count">{count}</span>}</Link>
          <button type="button" ref={menuToggle} className="mdhq-menu-button" aria-label="Menu" aria-expanded={panel==='menu'} aria-controls={panel==='menu'?'shared-site-menu':undefined}
            onClick={()=>{setDesktopMenu(null);setPanel(panel==='menu'?null:'menu')}}>
            <span className="mdhq-menu-word">Menu</span><span aria-hidden="true" className="mdhq-menu-lines"><i></i><i></i></span>
          </button>
        </div>
      </div>
      {panel==='search' && <div className="mdhq-panel-shell mdhq-search-shell" id="shared-site-search">
        <form className="mdhq-search-inline" role="search" onSubmit={search}>
          <input ref={searchInput} name="q" type="search" placeholder="Search the collection" aria-label="Search the collection"/>
          <button type="submit" aria-label="Submit collection search"><Icon name="search"/></button>
        </form>
      </div>}
      {panel==='menu' && <div className="mdhq-panel-shell">
        <nav id="shared-site-menu" className="mdhq-menu-panel" aria-label="Site navigation" onClick={e=>{if((e.target as Element).closest('a'))dismiss()}}>
          <div className="mdhq-panel-head"><strong>Explore Maison Debrah</strong><button type="button" onClick={()=>{dismiss();menuToggle.current?.focus()}} aria-label="Close menu">&#215;</button></div>
          {showroom && <div className="mdhq-room-shortcuts" aria-label="Jump to a showroom chapter">{['Living','Dining','Bedroom','Materials'].map(room=>
            <button key={room} type="button" onClick={()=>{
              dismiss()
              const target=document.getElementById('mdhq-'+room.toLowerCase())
              target?.focus({preventScroll:true})
              target?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
            }}>{room}</button>)}</div>}
          <div className="mdhq-full-menu">{links}</div>
        </nav>
      </div>}
    </header>
  </>
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-columns">
        <section>
          <h2>Customer service</h2>
          <Link to="/faq">Frequently asked questions</Link>
          <Link to="/contact">Showroom & Inquiries</Link>
          <Link to="/shipping">Delivery & logistics</Link>
          <Link to="/returns">Custom orders & returns</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms & conditions</Link>
        </section>
        <section>
          <h2>Collection</h2>
          <Link to="/collection/banken-hoekbanken">Sofas & sectionals</Link>
          <Link to="/collection/fauteuils-statement-stoelen">Statement chairs</Link>
          <Link to="/collection/verlichting">Lighting</Link>
          <Link to="/collection/eetkamertafels">Dining tables</Link>
          <Link to="/collection/dressoires">Cabinets & sideboards</Link>
          <Link to="/collection/salontafels">Coffee tables</Link>
          <Link to="/collection/bedden-hoofdborden">Beds</Link>
        </section>
        <section>
          <h2>Direct Inquiries</h2>
          <a href={whatsappUrl(GENERAL_WHATSAPP_MESSAGE)} target="_blank" rel="noreferrer">
            WhatsApp: {ETHIOPIA_CONTACT.phone}
          </a>
          <a href={`mailto:${ETHIOPIA_CONTACT.email}`}>Email: {ETHIOPIA_CONTACT.email}</a>
          <Link to="/catalogue-request">Request catalogue</Link>
          <Link to="/design-consult">Design consultation</Link>
          <Link to="/professionals">For Professionals</Link>
        </section>
        <section>
          <h2>Addis Ababa Showroom</h2>
          <p>
            Maison Debrah Ethiopia<br />
            {ETHIOPIA_CONTACT.showroom}
          </p>
          <div className="footer-social">
            <a href="https://www.instagram.com/maisondebrah_nl/" target="_blank" rel="noreferrer" aria-label="Maison Debrah on Instagram" className="social-circle">
              <Icon name="instagram" />
            </a>
            <a href="https://www.linkedin.com/in/maisondebrah/" target="_blank" rel="noreferrer" aria-label="Maison Debrah on LinkedIn" className="social-circle">
              <Icon name="linkedin" />
            </a>
            <a href={whatsappUrl(GENERAL_WHATSAPP_MESSAGE)} target="_blank" rel="noreferrer" aria-label="Chat with our Addis Ababa showroom on WhatsApp" className="social-circle">
              <Icon name="whatsapp-outline" />
            </a>
          </div>
        </section>
        <section>
          <h2>Opening hours</h2>
          <p>
            {ETHIOPIA_CONTACT.hoursWeekday}<br />
            {ETHIOPIA_CONTACT.hoursSaturday}<br />
            {ETHIOPIA_CONTACT.hoursSunday}
          </p>
        </section>
      </div>
      <div className="footer-bottom">
        <p>© Copyright · 2026 · Maison Debrah Ethiopia · All rights reserved</p>
        <p>Discover the world of Maison Debrah Ethiopia. Luxury designer furniture, architectural lighting, and bespoke interior appointments tailored for exceptional penthouses, residences, and hospitality projects across Addis Ababa and throughout Ethiopia.</p>
      </div>
    </footer>
  )
}

function ProductCard({
  product,
  image,
  promo = false,
  onAddToCart,
}: {
  product: Product
  image?: string
  promo?: boolean
  onAddToCart?: (slug: string, quantity: number) => void
}) {
  const picture = (
    <div className="product-image">
      <ProductImage src={image || product.images[0]?.thumbnail || product.images[0]?.src} alt={product.name} />
    </div>
  )
  if (promo) {
    return (
      <Link className="product-card promo-card" to={`/product/${product.slug}`}>
        {picture}
        <h3>{product.name}</h3>
      </Link>
    )
  }
  return (
    <article className="product-card catalog-card">
      <Link to={`/product/${product.slug}`} aria-label={product.name}>{picture}</Link>
      <div className="catalog-card-copy">
        <Link className="product-category" to={`/collection/${product.categories[0]?.slug || 'meubilair'}`}>
          {productCategory(product)}
        </Link>
        <h3>
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-inquire-status">Ask about this piece</p>
      </div>
      <div className="card-actions-row">
        {onAddToCart && (
          <button className="card-action" type="button" onClick={() => onAddToCart(product.slug, 1)}>
            <Icon name="cart" /> Add to cart
          </button>
        )}
        <a
          className="card-action-whatsapp"
          href={whatsappUrl(productInquiryMessage(product, 1))}
          target="_blank"
          rel="noreferrer"
          aria-label={`Inquire about ${product.name} on WhatsApp`}
          title="Direct WhatsApp inquiry"
        >
          <Icon name="whatsapp" />
        </a>
      </div>
    </article>
  )
}

const featuredImages: Record<string, string> = {
  caslen: 'Caslen-600x600.png',
  ravlen: 'Ravlen-600x600.png',
  savel: 'Savel-1-600x600.png',
  marenza: 'Marenza-1-600x600.png',
  orvella: 'Orvella-600x600.png',
  'vin-gris': 'Vin-Gris-600x600.png',
  chasson: 'Chasson-600x600.png',
  'arvis-2': 'Arvis-600x600.png',
}
const chairImages: Record<string, string> = {
  falion: 'RC25203-1200x1200-1-400x400.jpg',
  aloura: 'DC231221-1-400x400.jpg',
  avelisse: 'DC242431-1-400x400.jpg',
  cerlin: 'DC25039-B-2572-1200x1200-1-400x400.jpg',
  elowen: 'ADC200451-400x400.jpg',
}

function HomeProductRail({ products, tables=false }: { products: Product[]; tables?:boolean }) {
  const track=useRef<HTMLDivElement>(null)
  const seeded=useRef(false)
  const heading=tables?'md-tables-title':'md-chair-title'
  const [inView,setInView]=useState(false)
  const hovering=useRef(false)
  const drag=useRef<{id:number; x:number; left:number; moved:boolean}|null>(null)
  const suppressClick=useRef(0)
  const resumeAt=useRef(0)
  const touchPointer=useRef<number|null>(null)
  const deferGlide=()=>{resumeAt.current=performance.now()+1000}
  const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [position,setPosition]=useState({ canMove:false, start:true, end:true })
  const update=()=>{
    const el=track.current
    if(!el)return
    const max=el.scrollWidth-el.clientWidth
    const next={canMove:max>4,start:el.scrollLeft<4,end:max-el.scrollLeft<4}
    setPosition(old=>old.canMove===next.canMove&&old.start===next.start&&old.end===next.end?old:next)
  }
  const move=(direction:number)=>{
    const el=track.current
    if(!el)return
    const first=el.children[0] as HTMLElement|undefined
    const second=el.children[1] as HTMLElement|undefined
    if(!first||!second)return
    const stride=second.offsetLeft-first.offsetLeft
    deferGlide()
    el.scrollBy({left:direction*stride,behavior:reduced?'auto':'smooth'})
  }
  useEffect(()=>{
    const el=track.current
    if(!el)return
    const sizeChanged=()=>{
      if(tables && !seeded.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && el.scrollWidth>el.clientWidth+4){
        el.scrollLeft=el.scrollWidth-el.clientWidth
        seeded.current=true
      }
      update()
    }
    const observer=new IntersectionObserver(([entry])=>{setInView(entry.intersectionRatio>=.55)},{threshold:.55})
    observer.observe(el)
    const resize=new ResizeObserver(sizeChanged)
    resize.observe(el)
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const changed=()=>setReduced(motion.matches)
    motion.addEventListener('change',changed)
    sizeChanged()
    return ()=>{observer.disconnect();resize.disconnect();motion.removeEventListener('change',changed)}
  },[products.length,tables])
  useEffect(()=>{
    const el=track.current
    if(!el||!inView||reduced||!position.canMove||(tables?position.start:position.end))return
    let frame=0
    let previous=0
    let target=el.scrollLeft
    const glide=(now:number)=>{
      const dt=previous?Math.min(now-previous,36):0
      previous=now
      const active=document.activeElement
      const keyboardFocus=active!==null && el.contains(active) && active.matches(':focus-visible')
      if(hovering.current||keyboardFocus||document.hidden||drag.current||touchPointer.current!==null||now<resumeAt.current){
        target=el.scrollLeft
      }else{
        target=Math.max(0,Math.min(el.scrollWidth-el.clientWidth,target+dt*(tables?-.041:.041)))
        el.scrollLeft=target
      }
      frame=requestAnimationFrame(glide)
    }
    frame=requestAnimationFrame(glide)
    return ()=>cancelAnimationFrame(frame)
  },[inView,reduced,position.canMove,position.start,position.end,tables])
  const finishDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(touchPointer.current===event.pointerId){touchPointer.current=null;deferGlide()}
    if(drag.current?.id!==event.pointerId)return
    if(drag.current.moved){suppressClick.current=Date.now()+350;deferGlide()}
    drag.current=null
  }
  return <section className={'reference-chairs md-chair-showcase'+(tables?' md-table-showcase':'')} aria-labelledby={heading}>
    <div className="reference-section-heading">
      {tables ? <div className="md-table-heading"><h2 id={heading}>Complete the Living Room</h2></div>
        : <h2 id={heading}>{HOME_CONTENT.chairsTitle}</h2>}
      {tables ? <div className="md-table-collection-links"><Link to="/collection/salontafels">Coffee tables</Link><Link to="/collection/bijzettafels">Side tables</Link></div>
        : <Link to="/collection/fauteuils-statement-stoelen">View all armchairs <span aria-hidden="true">→</span></Link>}
    </div>
    <div className="reference-chair-grid md-chair-track" ref={track} role="group" tabIndex={0} aria-label={tables?'Featured coffee and side tables':'Featured chairs'}
      onScroll={()=>{if(performance.now()<resumeAt.current)deferGlide();update()}}
      onPointerEnter={event=>{if(event.pointerType==='mouse')hovering.current=true}}
      onPointerLeave={event=>{if(event.pointerType==='mouse'){hovering.current=false;if(!drag.current?.moved)drag.current=null}}}
      onPointerDown={event=>{
        if(event.pointerType!=='mouse'){touchPointer.current=event.pointerId;deferGlide();return}
        if(event.button!==0)return
        drag.current={id:event.pointerId,x:event.clientX,left:event.currentTarget.scrollLeft,moved:false}
      }}
      onPointerMove={event=>{
        const d=drag.current
        if(!d||d.id!==event.pointerId)return
        const delta=event.clientX-d.x
        if(!d.moved&&Math.abs(delta)<7)return
        if(!d.moved){
          d.moved=true
          event.currentTarget.setPointerCapture(event.pointerId)
          deferGlide()
        }
        event.currentTarget.scrollLeft=d.left-delta
      }}
      onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
      onDragStart={event=>event.preventDefault()}
      onClickCapture={event=>{if(Date.now()<suppressClick.current){event.preventDefault();event.stopPropagation()}}}
      onWheel={event=>{if(Math.abs(event.deltaX)>3||event.shiftKey)deferGlide()}}
      onKeyDown={event=>{
        if(event.target!==event.currentTarget||!['ArrowLeft','ArrowRight'].includes(event.key))return
        event.preventDefault()
        move(event.key==='ArrowLeft'?-1:1)
      }}>
      {products.map(product=><ProductCard key={product.id} product={tables && product.name===product.name.toLowerCase()?{...product,name:product.name.charAt(0).toUpperCase()+product.name.slice(1)}:product} image={!tables && chairImages[product.slug]?reference(chairImages[product.slug]):undefined} promo />)}
    </div>
  </section>
}

function Home({ products }: { products: Product[] }) {
  const featured = ['caslen', 'ravlen', 'savel', 'marenza', 'orvella', 'vin-gris', 'chasson', 'arvis-2']
    .map((slug) => products.find((item) => item.slug === slug))
    .filter((item): item is Product => Boolean(item))
  const chairs = ['falion', 'aloura', 'avelisse', 'cerlin', 'elowen', 'avalon', 'overture', 'pestor', 'javrel', 'rexor']
    .map((slug) => products.find((item) => item.slug === slug))
    .filter((item): item is Product => Boolean(item))
  const tables=['virex','liora','maui','sylor','elvior','haven','turin','carte','solan']
    .map(slug=>products.find(product=>product.slug===slug && Boolean(product.images[0]?.src)))
    .filter((product): product is Product=>Boolean(product))
  const [activeSceneIndex, setActiveSceneIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [isManuallyPaused, setIsManuallyPaused] = useState(false)
  const [playThroughInteraction, setPlayThroughInteraction] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 801px)').matches)
  const isScrollStory = isDesktop || !prefersReducedMotion
  const [showSceneCopy, setShowSceneCopy] = useState(false)
  const storyRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const activeScene = mediaHero[activeSceneIndex]
  const activeStoryCopy = showroomStoryCopy[activeSceneIndex] ?? showroomStoryCopy[0]
  const storyHeading = isScrollStory ? activeStoryCopy.title : HOME_CONTENT.heroTitle
  const autoPaused = isScrollStory || isManuallyPaused || (!playThroughInteraction && (isHovered || hasFocus || prefersReducedMotion))
  const showPlayControl = isManuallyPaused || (prefersReducedMotion && !playThroughInteraction)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 801px)')
    const update = () => setIsDesktop(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!isScrollStory) return
    let frame = 0
    const update = () => {
      frame = 0
      const story = storyRef.current
      const hero = heroRef.current
      if (!story || !hero) return
      const storyTop = story.getBoundingClientRect().top + window.scrollY
      const travel = Math.max(1, story.offsetHeight - window.innerHeight)
      const localScroll = Math.min(travel, Math.max(0, window.scrollY - storyTop))
      const stageLength = Math.max(1, (travel - SHOWROOM_LOGO_DOCK_DISTANCE) / homeShowroomScenes.length)
      setActiveSceneIndex(Math.min(homeShowroomScenes.length - 1, Math.floor(Math.max(0, localScroll - SHOWROOM_LOGO_DOCK_DISTANCE) / stageLength)))

      const progress = prefersReducedMotion ? 1 : Math.min(1, localScroll / SHOWROOM_LOGO_DOCK_DISTANCE)
      hero.style.setProperty('--opening-opacity', String(Math.max(0, 1 - progress * 2)))
      hero.style.setProperty('--story-copy-opacity', String(prefersReducedMotion ? 1 : Math.min(1, Math.max(0, (localScroll - SHOWROOM_LOGO_DOCK_DISTANCE) / 80))))
      setShowSceneCopy(prefersReducedMotion || localScroll >= SHOWROOM_LOGO_DOCK_DISTANCE + 70)
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [isScrollStory, prefersReducedMotion])

  const selectScene = (index: number) => {
    if (!isScrollStory) {
      setActiveSceneIndex(index)
      return
    }
    const story = storyRef.current
    if (!story) return
    const storyTop = story.getBoundingClientRect().top + window.scrollY
    const travel = Math.max(1, story.offsetHeight - window.innerHeight)
    const stageLength = Math.max(1, (travel - SHOWROOM_LOGO_DOCK_DISTANCE) / homeShowroomScenes.length)
    window.scrollTo({ top: storyTop + SHOWROOM_LOGO_DOCK_DISTANCE + index * stageLength + 80, behavior: prefersReducedMotion ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPrefersReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (autoPaused) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveSceneIndex((index) => (index + 1) % homeShowroomScenes.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [activeSceneIndex, autoPaused])

  // Horizontal touch swipe to change showroom scenes on mobile
  useEffect(() => {
    if (isScrollStory) return
    const heroEl = heroRef.current
    if (!heroEl) return

    let startX = 0
    let startY = 0

    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
    }

    const onTouchEnd = (e: TouchEvent) => {
      const diffX = e.changedTouches[0].clientX - startX
      const diffY = e.changedTouches[0].clientY - startY
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 45) {
        if (diffX < 0) {
          setActiveSceneIndex((index) => (index + 1) % homeShowroomScenes.length)
        } else {
          setActiveSceneIndex((index) => (index - 1 + homeShowroomScenes.length) % homeShowroomScenes.length)
        }
      }
    }

    heroEl.addEventListener('touchstart', onTouchStart, { passive: true })
    heroEl.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      heroEl.removeEventListener('touchstart', onTouchStart)
      heroEl.removeEventListener('touchend', onTouchEnd)
    }
  }, [isScrollStory])

  return (
    <main id="main-content">
      <div className="showroom-story" ref={storyRef}>
      <section
        className="showroom-hero"
        aria-label="Maison Debrah showroom"
        aria-roledescription={isScrollStory ? undefined : 'carousel'}
        ref={heroRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false)
          if (!prefersReducedMotion && !heroRef.current?.contains(document.activeElement)) setPlayThroughInteraction(false)
        }}
        onFocusCapture={(event) => {
          setHasFocus(true)
          if (!(event.target as HTMLElement).closest('.hero-play-toggle')) setPlayThroughInteraction(false)
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHasFocus(false)
            if (!prefersReducedMotion && !event.currentTarget.matches(':hover')) setPlayThroughInteraction(false)
          }
        }}
      >
        <div className="showroom-hero-track">
          {mediaHero.map((scene, index) => (
            <picture
              className="showroom-hero-slide"
              key={scene.name}
              aria-hidden={index !== activeSceneIndex}
            >
              {index !== 1 && <source media="(max-width: 800px)" srcSet={asset(`/images/projects/${scene.name}-1600.webp`)} />}
              <img {...(index === 1 ? showroomPhoto('living-wide','(orientation: portrait) 1150px, 100vw') : {src:asset(`/images/projects/${scene.name}-${scene.desktopSize}.webp`)})} alt={scene.alt} loading={isScrollStory || index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : undefined} />
            </picture>
          ))}
        </div>

        <h1 className="showroom-hero-intro" aria-hidden={!isScrollStory || prefersReducedMotion}>Welcome to Maison Debrah</h1>

        <div className="showroom-hero-copy" aria-hidden={isScrollStory && !showSceneCopy}>
          <div className="showroom-hero-copy-content" key={isScrollStory ? activeScene.name : 'mobile'}>
            <span className="concept-eyebrow">{isScrollStory ? 'Inside Maison Debrah' : `Our showroom · ${activeScene.label}`}</span>
            {isScrollStory && !prefersReducedMotion ? <h2>{storyHeading}</h2> : <h1>{storyHeading}</h1>}
            <p>{isScrollStory ? activeStoryCopy.description : HOME_CONTENT.heroDescription}</p>
          </div>
          <div className="showroom-hero-actions">
            <Link className="reference-button hero-primary-btn" to="/projects" tabIndex={isScrollStory && !showSceneCopy ? -1 : undefined}>
              {HOME_CONTENT.heroButton} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="showroom-hero-nav" aria-label={isScrollStory ? 'Showroom progress' : 'Showroom scene selector'}>
          <div className="showroom-hero-tabs">
            {homeShowroomScenes.map((scene, index) => (
              <button
                type="button"
                key={scene.name}
                className={`hero-scene-tab ${index === activeSceneIndex ? 'active' : ''}`}
                onClick={() => selectScene(index)}
                aria-label={isScrollStory ? `View showroom photograph ${index + 1}` : `View ${scene.label}`}
                aria-pressed={index === activeSceneIndex}
              >
                <div className="hero-tab-meta">
                  <span className="hero-tab-num">0{index + 1}</span>
                  {!isScrollStory && <span className="hero-tab-name">{scene.label}</span>}
                </div>
                <div className="hero-tab-bar">
                  <div className="hero-tab-fill" />
                </div>
              </button>
            ))}
          </div>
          {!isScrollStory && <button
            type="button"
            className="hero-play-toggle"
            onClick={() => {
              setIsManuallyPaused(!showPlayControl)
              setPlayThroughInteraction(showPlayControl)
            }}
            aria-label={showPlayControl ? 'Play showroom slideshow' : 'Pause showroom slideshow'}
          >
            <span aria-hidden="true">{showPlayControl ? '▶' : 'Ⅱ'}</span>
            {showPlayControl ? 'Play' : 'Pause'}
          </button>}
        </div>
        <span className="visually-hidden" aria-live={!isScrollStory && autoPaused ? 'polite' : 'off'}>
          Showroom scene {activeSceneIndex + 1} of {homeShowroomScenes.length}: {activeScene.label}
        </span>
      </section>
      </div>
      <section id="collection-paths" className="collection-paths" aria-labelledby="collection-paths-title">
        <div className="collection-paths-heading">
          <span>Explore Maison Debrah</span>
          <h2 id="collection-paths-title">Explore by category</h2>
        </div>
        <div className="collection-paths-grid">
          {[
            { name: 'Furniture', slug: 'meubilair', image: '5.jpg' },
            { name: 'Lighting', slug: 'verlichting', image: '4.jpg' },
            { name: 'Decoration', slug: 'decoratie', image: '10.jpg' },
          ].map((category) => (
            <Link
              key={category.slug}
              to={`/collection/${category.slug}`}
              style={{ backgroundImage: `linear-gradient(0deg,rgba(23,36,29,.72),rgba(23,36,29,.05) 65%),url(${reference(category.image)})` }}
            >
              <span>{category.name}</span>
              <b>Explore collection <span aria-hidden="true">→</span></b>
            </Link>
          ))}
        </div>
      </section>
      <section className="reference-featured">
        <h2>{HOME_CONTENT.featuredTitle}</h2>
        <div className="reference-featured-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} image={reference(featuredImages[product.slug])} promo />
          ))}
        </div>
      </section>
      <section
        className="reference-banner"
        style={{ backgroundImage: `linear-gradient(100deg,rgba(42,53,47,.4),rgba(102,93,86,.1)),url(${reference('maison-1.jpg')})` }}
      >
        <div>
          <span>{HOME_CONTENT.catalogueEyebrow}</span>
          <h2>{HOME_CONTENT.catalogueTitle}</h2>
          <Link className="reference-button" to="/catalogue-request">
            View <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
      <HomeProductRail products={chairs} />
      <HomeProductRail products={tables} tables />
      <section className="reference-callouts">
        <Link
          to="/projects"
          style={{ backgroundImage: `linear-gradient(0deg,rgba(23,36,29,.78),rgba(23,36,29,.05) 75%),url(${asset('/images/projects/page-24-room-4-1600.webp')})` }}
        >
          <span>{HOME_CONTENT.showroomEyebrow}</span>
          <h2>{HOME_CONTENT.showroomTitle}</h2>
          <b>See the showroom →</b>
        </Link>
        <Link
          to="/design-consult"
          style={{ backgroundImage: `linear-gradient(100deg,rgba(42,53,47,.4),rgba(102,93,86,.1)),url(${reference('11.jpg')})` }}
        >
          <span>{HOME_CONTENT.consultationEyebrow}</span>
          <h2>{HOME_CONTENT.consultationTitle}</h2>
          <b>Request →</b>
        </Link>
      </section>
    </main>
  )
}

type CollectionCoverPhoto = {id: string; alt: string; portrait: boolean}
const newCollectionCovers: Record<string, {image: CollectionCoverPhoto; secondary?: CollectionCoverPhoto}> = coverPhotos
const coverAssets = import.meta.glob<string>('./collection-cover-media/*.webp', {eager:true, query:'?url', import:'default'})

function categoryCoverImage(photo: CollectionCoverPhoto) {
  const sizes = photo.portrait ? '(max-width: 720px) 90vw, 38vw' : '100vw'
  const prefix = './collection-cover-media/'+photo.id
  const small = coverAssets[prefix+'-540.webp']
  const full = coverAssets[prefix+'-1040.webp']
  return small && full ? {src:full, srcSet:small+' 540w, '+full+' 1040w', sizes} : showroomPhoto(photo.id,sizes)
}

function CollectionHero({ slug }: { slug?: string }) {
  const category = categories.find((item) => item.slug === slug)
  const parent = topCategories.find((item) => item.id === category?.parent)
  const scene = collectionShowroomScenes[slug || 'all'] || collectionShowroomScenes[parent?.slug || 'all'] || collectionShowroomScenes.all
  const desktopImage = asset('/images/projects/'+scene.image+'-1600.webp')
  const hasXLImage = ['page-04-dining-area','page-24-room-4'].includes(scene.image)
  const title = slug ? categoryName(slug) : 'Furniture & interiors'
  const cover = newCollectionCovers[slug || 'all']

  return (
    <header className={'collection-hero'+(cover?.image.portrait?' collection-hero--portrait':'')} data-cover={cover?.image.id}>
      {cover?.image.portrait ? (
        <div className={'collection-cover-editorial'+(cover.secondary?' collection-cover-editorial--pair':'')}>
          <figure><img {...categoryCoverImage(cover.image)} alt={cover.image.alt} fetchPriority="high" /></figure>
          {cover.secondary && <figure><img {...categoryCoverImage(cover.secondary)} alt={cover.secondary.alt} /></figure>}
        </div>
      ) : (
        <picture className="collection-hero-media">
          {cover ? <img {...categoryCoverImage(cover.image)} alt={cover.image.alt} fetchPriority="high" /> : <img src={desktopImage}
            srcSet={hasXLImage ? desktopImage+' 1600w, '+asset('/images/projects/'+scene.image+'-2400.webp')+' 2400w' : undefined}
            sizes={hasXLImage ? '(orientation: portrait) max(100vw, 145svh), 100vw' : undefined}
            alt={scene.alt} fetchPriority="high" />}
        </picture>
      )}
      <nav className="collection-hero-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span>
        {slug ? <><Link to="/shop">Collection</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></> : <span aria-current="page">Collection</span>}
      </nav>
      <div className="collection-hero-copy">
        <span>{cover ? 'Photographed in our Addis showroom' : 'Collection inspiration'}</span>
        <h1>{title}</h1>
        <p>{scene.description}</p>
        <button className="collection-hero-jump" type="button" onClick={()=>{
          const results=document.getElementById('collection-results')
          results?.focus({preventScroll:true})
          results?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
        }}>Browse products <span aria-hidden="true">↓</span></button>
      </div>
    </header>
  )
}

function Catalog({
  products,
  addToCart,
}: {
  products: Product[]
  addToCart: (slug: string, quantity: number) => void
}) {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const query = (params.get('q') || '').trim().toLowerCase()
  const sort = params.get('sort') || 'featured'
  const pageSize = [12, 24, 50].includes(Number(params.get('perPage'))) ? Number(params.get('perPage')) : 50
  const page = Math.max(1, Number(params.get('page') || '1') || 1)

  const filtered = useMemo(() => {
    const base = slug ? productsInCategory(products, slug) : products
    const result = base.filter((product) => {
      if (!query) return true
      const searchBlob = `${product.name} ${product.sku} ${product.categories.map((item) => categoryName(item.slug, item.name)).join(' ')}`.toLowerCase()
      return searchBlob.includes(query)
    })
    if (sort === 'name') return result.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'name-desc') return result.sort((a, b) => b.name.localeCompare(a.name))
    return result.sort((a, b) => a.shopOrder - b.shopOrder)
  }, [products, slug, query, sort])

  const pageCount = Math.ceil(filtered.length / pageSize)
  const shown = filtered.slice((Math.min(page, Math.max(pageCount, 1)) - 1) * pageSize, Math.min(page, Math.max(pageCount, 1)) * pageSize)
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  return (
    <main id="main-content" className="catalog-page">
      <CollectionHero slug={slug} />
      <div className="catalog-layout">
        <aside className="catalog-sidebar" aria-label="Product categories">
          <form
            className="catalog-search"
            key={params.get('q') || ''}
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              update('q', String(new FormData(event.currentTarget).get('q') || '').trim())
            }}
          >
            <input
              name="q"
              type="search"
              defaultValue={params.get('q') || ''}
              placeholder="Search collection"
              aria-label="Search collection"
            />
            <button type="submit" aria-label="Search collection">
              <Icon name="search" />
            </button>
          </form>
          <button
            className="catalog-filter-toggle"
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filter-options"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            Browse categories <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span>
          </button>
          <div id="catalog-filter-options" className={`catalog-filter-options ${filtersOpen ? 'is-open' : ''}`}>
            <nav aria-label="Categories" onClick={(event) => {
              if ((event.target as Element).closest('a')) setFiltersOpen(false)
            }}>
              {topCategories.map((category) => (
                <details className="catalog-category" key={category.id}>
                  <summary>{categoryName(category.slug)}</summary>
                  <Link to={`/collection/${category.slug}`}>View all {categoryName(category.slug).toLowerCase()}</Link>
                  {categories
                    .filter((item) => item.parent === category.id)
                    .map((item) => (
                      <Link className={slug === item.slug ? 'current' : ''} to={`/collection/${item.slug}`} key={item.id}>
                        {categoryName(item.slug, item.name)}
                      </Link>
                    ))}
                </details>
              ))}
            </nav>
            <div className="catalog-inquiry-box">
              <h2>Addis Ababa Studio</h2>
              <p>Custom dimensions, luxury fabric swatches, and bespoke finishes available on request.</p>
              <a
                href={whatsappUrl(GENERAL_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noreferrer"
              >
                💬 WhatsApp Concierge
              </a>
            </div>
          </div>
        </aside>
        <div className="catalog-main" id="collection-results" tabIndex={-1}>
          <div className="catalog-tools">
            <label className="sort-control">
              <span className="visually-hidden">Sort collection</span>
              <select aria-label="Sort collection" value={sort} onChange={(event) => update('sort', event.target.value)}>
                <option value="featured">Featured collection</option>
                <option value="name">Name A–Z</option>
                <option value="name-desc">Name Z–A</option>
              </select>
            </label>
            <label className="page-size">
              <span className="visually-hidden">Products per page</span>
              <select aria-label="Products per page" value={pageSize} onChange={(event) => update('perPage', event.target.value)}>
                <option value="12">Show 12 products</option>
                <option value="24">Show 24 products</option>
                <option value="50">Show 50 products</option>
              </select>
            </label>
          </div>
          {query && <p className="result-count">{filtered.length} piece(s) matching “{params.get('q')}”</p>}
          {shown.length ? (
            <div className="product-grid catalog-products">
              {shown.map((product) => (
                <ProductCard product={product} key={product.id} onAddToCart={addToCart} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No designs found</h2>
              <p>Try searching another name or collection.</p>
              <Link to="/shop">View all pieces</Link>
            </div>
          )}
          {pageCount > 1 && (
            <nav className="pagination" aria-label="Product pages">
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? 'page' : undefined}
                  onClick={() => update('page', String(number))}
                >
                  {number}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>
    </main>
  )
}

function ProductPage({
  products,
  addToCart,
}: {
  products: Product[]
  addToCart: (slug: string, quantity: number) => void
}) {
  const { slug } = useParams()
  const product = products.find((item) => item.slug === slug)
  if (!product) return <NotFound />
  return <ProductDetails key={product.slug} product={product} products={products} addToCart={addToCart} />
}

function ProductDetails({
  product,
  products,
  addToCart,
}: {
  product: Product
  products: Product[]
  addToCart: (slug: string, quantity: number) => void
}) {
  const [imageIndex, setImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const related = products
    .filter((item) => item.id !== product.id && item.categories.some((cat) => product.categories.some((current) => current.id === cat.id)))
    .slice(0, 3)

  const singleWhatsAppUrl = whatsappUrl(productInquiryMessage(product, quantity))

  return (
    <main id="main-content" className="product-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>»</span>
        <Link to="/shop">Collection</Link>
        <span>»</span>
        <span>{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-gallery">
          <div className="main-product-image">
            <ProductImage src={product.images[imageIndex]?.src || product.images[0]?.src} alt={`${product.name} view ${imageIndex + 1}`} />
          </div>
          {product.images.length > 1 && (
            <div className="thumbnails">
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={image.src}
                  className={index === imageIndex ? 'selected' : ''}
                  onClick={() => setImageIndex(index)}
                  aria-label={`Show ${product.name} image ${index + 1}`}
                >
                  <ProductImage src={image.thumbnail} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <div className="inquiry-badge">Ask about this piece</div>
          {product.categories[0] && (
            <p className="product-meta">
              Collection: <Link to={`/collection/${product.categories[0].slug}`}>{productCategory(product)}</Link>
            </p>
          )}
          <div className="add-cart">
            <label htmlFor="product-quantity">Quantity</label>
            <input
              id="product-quantity"
              type="number"
              min="1"
              max="99"
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Math.min(99, Number(event.target.value) || 1)))}
            />
            <button
              className="reference-button"
              type="button"
              onClick={() => {
                addToCart(product.slug, quantity)
                setAdded(true)
              }}
            >
              Add to cart
            </button>
            <a className="reference-button whatsapp-button" href={singleWhatsAppUrl} target="_blank" rel="noreferrer">
              💬 Inquire on WhatsApp
            </a>
          </div>
          {added && (
            <p role="status" className="added-message">
              Added to your cart. <Link to="/cart">View inquiry cart →</Link>
            </p>
          )}
          {product.summary && <p className="product-summary">{product.summary}</p>}
          <p className="commerce-note">
            Contact Maison Debrah Ethiopia for details, availability and delivery information.
          </p>
          <p className="product-meta">
            Prefer email? <a href={emailUrl(ETHIOPIA_CONTACT.salesEmail, `Product inquiry: ${product.name}`, productInquiryMessage(product, quantity))}>{ETHIOPIA_CONTACT.salesEmail}</a>
          </p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="related-products">
          <h2>Related designs you’ll love</h2>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} onAddToCart={addToCart} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

function About() {
  return (
    <main id="main-content" className="mdhq mdhq-about">
      <header className="mdhq-about-intro mdhq-wrap">
        <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / <span aria-current="page">About us</span></nav>
        <h1>About Maison Debrah Ethiopia</h1>
        <p>Our Addis Ababa showroom brings furniture, lighting and interior finishes together in complete rooms, so you can see how the pieces work together.</p>
      </header>
      <ShowroomFilms />
      <div className="mdhq-about-links mdhq-wrap">
        <Link className="reference-button" to="/shop">Explore the collection</Link>
        <Link className="mdhq-link" to="/contact">Visit the showroom <span aria-hidden="true">↗</span></Link>
      </div>
    </main>
  )
}

function Contact() {
  return (
    <StandardPage title="Contact & Addis Ababa Showroom">
      <h2>Visit or contact our team</h2>
      <p>
        <strong>Showroom:</strong> {ETHIOPIA_CONTACT.showroom}<br />
        <strong>WhatsApp & Tel:</strong> {ETHIOPIA_CONTACT.phone}<br />
        <strong>General inquiries:</strong> <a href={`mailto:${ETHIOPIA_CONTACT.email}`}>{ETHIOPIA_CONTACT.email}</a><br />
        <strong>Product & sales inquiries:</strong> <a href={`mailto:${ETHIOPIA_CONTACT.salesEmail}`}>{ETHIOPIA_CONTACT.salesEmail}</a>
      </p>
      <PreviewForm kind="contact" />
    </StandardPage>
  )
}

function StandardPage({ title, children, image }: { title: string; children: React.ReactNode; image?: string }) {
  return (
    <main id="main-content" className="standard-page">
      <div className="page-heading">
        <p><Link to="/">Home</Link> / {title}</p>
        <h1>{title}</h1>
      </div>
      {image && (
        <div className="page-image">
          <img src={reference(image)} alt="Maison Debrah interior" />
        </div>
      )}
      <div className="page-body">{children}</div>
    </main>
  )
}

function PreviewForm({ kind, business = false }: { kind: 'contact' | 'catalogue' | 'consult'; business?: boolean }) {
  const inquiry = useInquirySubmission()
  const [phoneValue, setPhoneValue] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const recipient = kind === 'contact' && !business ? ETHIOPIA_CONTACT.email : ETHIOPIA_CONTACT.salesEmail
  const subject = business ? 'Business inquiry' : kind === 'catalogue' ? 'Catalogue request' : kind === 'consult' ? 'Design consultation inquiry' : 'General inquiry'
  const draftLabel = business ? 'Open business email draft' : kind === 'catalogue' ? 'Request catalogue by email' : kind === 'consult' ? 'Request consultation by email' : 'Open email draft'
  return (
    <form
      className="reference-form"
      onSubmit={async (event) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const name = `${fields.get('firstName')} ${fields.get('lastName')}`.trim()
        const email = String(fields.get('email') || '').trim()
        const phone = String(fields.get('phone') || '').trim()
        const message = String(fields.get('message') || '').trim()
        const inquiryMessage = business ? [
          'Business inquiry',
          `Company: ${String(fields.get('company') || '').trim()}`,
          `Organization type: ${String(fields.get('organizationType') || '').trim()}`,
          `Project location: ${String(fields.get('projectLocation') || '').trim() || 'Not provided'}`,
          '',
          `Project details: ${message}`,
        ].join('\n') : message
        if (phoneError || (phone && !isValidPhone(phone))) {
          setPhoneError(PHONE_ERROR)
          return
        }
        if (inquiry.canSubmit) {
          await inquiry.submit({ kind, name, email, phone, message: inquiryMessage, source: business ? 'business' : undefined })
          return
        }
        const body = [
          'Hello Maison Debrah Ethiopia,',
          '',
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone / WhatsApp: ${phone || 'Not provided'}`,
          '',
          inquiryMessage,
          '',
          'Thank you.',
        ].join('\n')
        window.location.assign(emailUrl(recipient, subject, body))
      }}
    >
      <div className="form-pair">
        <label>First name *<input name="firstName" required /></label>
        <label>Last name *<input name="lastName" required /></label>
      </div>
      <div className="form-pair">
        <label>Email address *<input name="email" type="email" required /></label>
        <label>WhatsApp / Phone
          <input name="phone" type="tel" inputMode="tel" placeholder="+251 9..." value={phoneValue}
            aria-invalid={Boolean(phoneError)} aria-describedby={phoneError ? `phone-error-${kind}` : undefined}
            onChange={(event) => {
              if (!hasPhoneCharacters(event.target.value)) return setPhoneError(PHONE_ERROR)
              setPhoneValue(event.target.value)
              setPhoneError('')
            }} />
          {phoneError && <span id={`phone-error-${kind}`} className="phone-field-error" role="alert">{phoneError}</span>}
        </label>
      </div>
      {business && <div className="form-pair">
        <label>Company / organization *<input name="company" maxLength={120} required /></label>
        <label>Organization type *<select name="organizationType" defaultValue="" required>
          <option value="" disabled>Select an option</option>
          <option>Architecture / interior design</option>
          <option>Hospitality</option>
          <option>Property development</option>
          <option>Retail / other business</option>
        </select></label>
      </div>}
      {business && <label>Project location<input name="projectLocation" maxLength={120} placeholder="City or area" /></label>}
      <label>{business ? 'Project details *' : 'Message / Project Details *'}<textarea name="message" rows={5} maxLength={business ? 4500 : undefined} required /></label>
      {inquiry.verification}
      <button className="reference-button" type="submit" disabled={inquiry.pending || inquiry.complete}>
        {inquiry.pending ? 'Sending inquiry…' : inquiry.canSubmit ? inquiry.complete ? inquiry.sent ? 'Inquiry sent' : 'Email not sent' : business ? 'Send business inquiry' : 'Send inquiry' : draftLabel}
      </button>
      {inquiry.feedback}
      <p>{inquiry.canSubmit ? 'We use your details to respond to this inquiry.' : 'This opens your email app. Please send the draft there.'} You can also email <a href={`mailto:${recipient}`}>{recipient}</a> directly. See our <Link to="/privacy">privacy policy</Link>.</p>
    </form>
  )
}

function BusinessPage() {
  return (
    <StandardPage title="For Professionals" image="11.jpg">
      <div className="business-intro">
        <p className="business-eyebrow">Trade & project enquiries</p>
        <h2>Tell us about your next project</h2>
        <p>For architects, interior designers, hospitality teams, developers, and businesses planning spaces in Ethiopia. Share what you need, and our Addis Ababa team can discuss the collection, product availability, and next steps with you.</p>
        <button className="reference-button" type="button" onClick={() => document.getElementById('business-inquiry')?.scrollIntoView({ behavior: 'smooth' })}>Discuss a project</button>
        <Link className="business-collection-link" to="/shop">Explore the collection →</Link>
      </div>
      <div className="business-steps" aria-label="How business enquiries work">
        <div><span>01</span><h3>Describe your project</h3><p>Tell us about the space, location, and the pieces you are considering.</p></div>
        <div><span>02</span><h3>Explore the collection</h3><p>Browse furniture, lighting, and décor and include product names or codes in your request.</p></div>
        <div><span>03</span><h3>Speak with our team</h3><p>Our team can confirm relevant product details and discuss your enquiry directly.</p></div>
      </div>
      <MaterialsPreview />
      <section id="business-inquiry" className="business-inquiry">
        <h2>Business enquiry</h2>
        <p>Tell us about your organization and project. We will use these details to respond to your request.</p>
        <PreviewForm kind="contact" business />
      </section>
    </StandardPage>
  )
}

function CartPage({
  products,
  cart,
  setCart,
}: {
  products: Product[]
  cart: Cart
  setCart: (cart: Cart) => void
}) {
  const items = products.filter((product) => (cart[product.slug] || 0) > 0)
  const totalPieces = Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  const update = (slug: string, amount: number) => {
    const next = { ...cart }
    if (amount <= 0) delete next[slug]
    else next[slug] = Math.min(99, amount)
    setCart(next)
  }

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerLocation, setCustomerLocation] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [contactError, setContactError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [sentItems, setSentItems] = useState<Array<{ slug: string; name: string; quantity: number }> | null>(null)
  const inquiry = useInquirySubmission()

  const generateInquiryMessage = () => {
    const lines = [
      'Hello Maison Debrah Ethiopia,',
      '',
      "I'm interested in these pieces:",
      ...items.map((product, idx) => `${idx + 1}. ${product.name}${product.sku ? ` (reference: ${product.sku})` : ''} — quantity: ${cart[product.slug]}`),
      '',
      'Could you please confirm their details, availability, prices, and delivery options in Ethiopia?',
    ]
    if (customerName.trim()) lines.push('', `Name: ${customerName.trim()}`)
    if (customerPhone.trim() && isValidPhone(customerPhone)) lines.push(`Phone / WhatsApp: ${customerPhone.trim()}`)
    if (customerEmail.trim()) lines.push(`Email: ${customerEmail.trim()}`)
    if (customerLocation.trim()) lines.push(`Location: ${customerLocation.trim()}`)
    if (customerNotes.trim()) lines.push(`Notes: ${customerNotes.trim()}`)
    lines.push('', 'Thank you.')
    return lines.join('\n')
  }

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!customerName.trim()) {
      setContactError('Please enter your full name.')
      return
    }
    if (!customerPhone.trim() && !customerEmail.trim()) {
      setContactError('Please enter a phone number or email address so we can reply.')
      return
    }
    if (phoneError || (customerPhone.trim() && !isValidPhone(customerPhone))) {
      setPhoneError(PHONE_ERROR)
      return
    }
    setContactError('')
    if (inquiry.canSubmit) {
      const sent = await inquiry.submit({ kind: 'product', name: customerName.trim(), email: customerEmail.trim(), phone: customerPhone.trim(), message: generateInquiryMessage() })
      if (sent) {
        setSentItems(items.map((product) => ({ slug: product.slug, name: product.name, quantity: cart[product.slug] })))
        setCart({})
      }
      return
    }
    window.location.assign(emailUrl(ETHIOPIA_CONTACT.salesEmail, 'Product inquiry', generateInquiryMessage()))
  }

  return (
    <StandardPage title="Your Curated Selection">
      {sentItems ? (
        <section className="inquiry-sent-panel" aria-live="polite">
          <span className="inquiry-sent-icon" aria-hidden="true">✓</span>
          <span className="inquiry-eyebrow">Maison Debrah Ethiopia</span>
          <h2>Your inquiry has been sent</h2>
          <p>Your selection was sent to our showroom team. They can contact you using the details you provided.</p>
          <div className="inquiry-sent-summary">
            <h3>Products sent</h3>
            <ul>
              {sentItems.map((item) => (
                <li key={item.slug}><span>{item.name}</span><strong>Qty {item.quantity}</strong></li>
              ))}
            </ul>
          </div>
          <Link className="button" to="/shop">Continue exploring collection</Link>
        </section>
      ) : items.length ? (
        <div className="cart-container">
          <div className="cart-items-card">
            <div className="cart-card-header">
              <h2>Selected Pieces ({totalPieces})</h2>
              <button className="text-clear-btn" type="button" onClick={() => setCart({})}>
                Clear list
              </button>
            </div>

            <div className="cart-table">
              {items.map((product) => (
                <div className="cart-line" key={product.slug}>
                  <div className="cart-line-thumb">
                    <ProductImage src={product.images[0]?.thumbnail || product.images[0]?.src} alt={product.name} />
                  </div>
                  <div className="cart-line-details">
                    <Link to={`/product/${product.slug}`} className="cart-line-title">
                      {product.name}
                    </Link>
                    <span className="cart-line-cat">{productCategory(product)}</span>
                    <span className="cart-line-badge">
                      {product.summary === 'Product details are being confirmed.' ? 'Details being confirmed' : 'Custom Crafted · Addis Ababa'}
                    </span>
                  </div>
                  <div className="cart-qty-control">
                    <span className="qty-label">Quantity</span>
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => update(product.slug, cart[product.slug] - 1)}
                      >
                        –
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        aria-label={`${product.name} quantity`}
                        value={cart[product.slug]}
                        onChange={(event) => update(product.slug, Number(event.target.value) || 1)}
                      />
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => update(product.slug, cart[product.slug] + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    className="cart-line-remove"
                    type="button"
                    onClick={() => update(product.slug, 0)}
                    aria-label={`Remove ${product.name}`}
                    title="Remove item"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-footer-links">
              <Link className="cart-continue-link" to="/shop">
                ← Continue exploring collection
              </Link>
            </div>
          </div>

          <div className="inquiry-checkout-panel">
            <div className="inquiry-panel-header">
              <span className="inquiry-eyebrow">Direct Concierge Service</span>
              <h2>Complete Your Design Inquiry</h2>
              <p>
                {inquiry.canSubmit ? 'Enter your details and send your selection to our showroom team.' : 'Enter your details, then open a WhatsApp or email draft for your selection. Please send the draft in your chosen app.'}
              </p>
            </div>

              <form onSubmit={handleFormSubmit}>
                <div className="inquiry-form-grid">
                  <div className="inquiry-field">
                    <label htmlFor="inq-name">
                      Full Name <span className="req">*</span>
                    </label>
                    <input
                      id="inq-name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Sara Haile"
                    />
                  </div>
                  <div className="inquiry-field">
                    <label htmlFor="inq-phone">
                      Phone / WhatsApp <span className="opt">(Recommended)</span>
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      inputMode="tel"
                      value={customerPhone}
                      aria-invalid={Boolean(phoneError)}
                      aria-describedby={phoneError ? 'inq-phone-error' : undefined}
                      onChange={(event) => {
                        if (!hasPhoneCharacters(event.target.value)) return setPhoneError(PHONE_ERROR)
                        setCustomerPhone(event.target.value)
                        setPhoneError('')
                      }}
                      placeholder="+251 9..."
                    />
                    {phoneError && <span id="inq-phone-error" className="phone-field-error" role="alert">{phoneError}</span>}
                  </div>
                  <div className="inquiry-field">
                    <label htmlFor="inq-email">Email address</label>
                    <input
                      id="inq-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="inquiry-field">
                    <label htmlFor="inq-loc">
                      Addis Ababa Sub-city / Neighborhood
                    </label>
                    <input
                      id="inq-loc"
                      value={customerLocation}
                      onChange={(e) => setCustomerLocation(e.target.value)}
                      placeholder="e.g. Bole Medhanialem, Old Airport, Kazanchis, CMC"
                    />
                  </div>
                  <div className="inquiry-field">
                    <label htmlFor="inq-notes">
                      Special Requests / Custom Dimensions
                    </label>
                    <input
                      id="inq-notes"
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      placeholder="e.g. Fabric swatch request, room dimensions, delivery date..."
                    />
                  </div>
                </div>

                <div className="inquiry-methods-title">
                  <span>Choose Your Preferred Submission Method</span>
                </div>

                {inquiry.verification}

                <div className="inquiry-actions-cards">
                  <div className="inquiry-method-card primary">
                    <div className="method-badge">Direct & Instant</div>
                    <div className="method-header">
                      <span className="method-icon-circle whatsapp">
                        💬
                      </span>
                      <div>
                        <h3>Send via WhatsApp</h3>
                        <p>Instant direct chat with our Addis Ababa design desk ({ETHIOPIA_CONTACT.phone})</p>
                      </div>
                    </div>
                    <a
                      className="inquiry-btn whatsapp-btn"
                      href={whatsappUrl(generateInquiryMessage())}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        if (!customerName.trim()) {
                          alert('Please enter your Full Name above before sending via WhatsApp.')
                          e.preventDefault()
                        } else if (phoneError || (customerPhone.trim() && !isValidPhone(customerPhone))) {
                          setPhoneError(PHONE_ERROR)
                          e.preventDefault()
                        }
                      }}
                    >
                      Send via WhatsApp ({totalPieces} {totalPieces === 1 ? 'piece' : 'pieces'}) →
                    </a>
                  </div>

                  <div className="inquiry-method-card secondary">
                    <div className="method-badge subtle">Email</div>
                    <div className="method-header">
                      <span className="method-icon-circle form">
                        ✉️
                      </span>
                      <div>
                        <h3>Email Sales</h3>
                        <p>{inquiry.canSubmit ? `Sends your selection to ${ETHIOPIA_CONTACT.salesEmail}` : `Opens a draft to ${ETHIOPIA_CONTACT.salesEmail}`}</p>
                      </div>
                    </div>
                    <button className="inquiry-btn form-btn" type="submit" disabled={inquiry.pending || inquiry.complete}>
                      {inquiry.pending ? 'Sending inquiry…' : inquiry.canSubmit ? inquiry.complete ? 'Email not sent' : 'Send inquiry →' : 'Open email draft →'}
                    </button>
                  </div>
                </div>
                {contactError && <p className="inquiry-feedback error" role="alert">{contactError}</p>}
                {inquiry.feedback}
                <p className="inquiry-privacy-note">We use your details to respond to your inquiry. See our <Link to="/privacy">privacy policy</Link>.</p>
              </form>

            <div className="inquiry-trust-strip">
              <div className="trust-item">
                <span className="trust-icon">✦</span>
                <div>
                  <strong>Bespoke Consultation</strong>
                  <p>Direct communication with our Addis Ababa showroom team</p>
                </div>
              </div>
              <div className="trust-item">
                <span className="trust-icon">✦</span>
                <div>
                  <strong>Material & Fabric Swatches</strong>
                  <p>Physical leather, velvet, and marble finishes available on request</p>
                </div>
              </div>
              <div className="trust-item">
                <span className="trust-icon">✦</span>
                <div>
                  <strong>White-Glove Delivery</strong>
                  <p>Careful logistics, delivery, and placement across Ethiopia</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <h2>Your inquiry list is empty</h2>
          <p>Explore our furniture, lighting, and decoration pieces to build your inquiry.</p>
          <Link className="reference-button" to="/shop">
            Explore Collection
          </Link>
        </div>
      )}
    </StandardPage>
  )
}

function AccountPage() {
  return (
    <StandardPage title="My account">
      <div className="account-columns">
        <section>
          <h2>Client Inquiries</h2>
          <p>Clients with active interior projects can coordinate directly with our Addis Ababa design studio.</p>
          <a className="reference-button whatsapp-button" href={whatsappUrl(GENERAL_WHATSAPP_MESSAGE)} target="_blank" rel="noreferrer">
            💬 Contact Client Concierge
          </a>
        </section>
        <section>
          <h2>Showroom Appointments</h2>
          <p>Private viewings and trade consultations available by appointment at our Bole showroom.</p>
          <Link className="reference-button" to="/contact">
            Request appointment
          </Link>
        </section>
      </div>
    </StandardPage>
  )
}

function CheckoutPage() {
  return (
    <StandardPage title="Inquiry Checkout">
      <p>Open your inquiry list to send your selection to our Addis Ababa team by website form or WhatsApp.</p>
      <Link className="reference-button" to="/cart">
        View your cart & complete inquiry
      </Link>
    </StandardPage>
  )
}

function MaisonFAQ() {
  const groups = [
    {id:'quotes',label:'Products & quotes',questions:[
      {title:'How do I request a quote?',answer:<>Add the pieces you want to your inquiry cart. Include the quantity and preferred finish, then follow the available send option. Our Addis Ababa team will confirm price, availability and delivery options.</>,to:'/cart',link:'Open inquiry cart'},
      {title:'Does adding a piece to the cart place an order?',answer:<>No. The cart is an inquiry list, not a purchase or stock reservation. If the site opens a WhatsApp or email draft, send it in that app to complete the inquiry.</>,to:'/shop',link:'Browse the collection'},
      {title:'Can I ask for a quote without signing in?',answer:<>Yes. You can contact the showroom on WhatsApp or by email without signing in to the website. Include the product name or code and the quantity you need.</>,to:'/contact',link:'Contact the showroom'},
      {title:'Can I check dimensions or request a finish?',answer:<>Yes. Send the product name or code, the size you need and your preferred finish. The team can confirm what is available for that piece.</>,to:'/contact',link:'Ask the showroom'},
    ]},
    {id:'delivery',label:'Delivery & after-sales',questions:[
      {title:'How are delivery costs and timing confirmed?',answer:<>Share your delivery area and product list. Tell us about stairs, lifts or narrow entrances. Ask the team to confirm charges and timing before you finalize your order.</>,to:'/shipping',link:'Delivery & logistics'},
      {title:'How do I follow up on a quote or an order?',answer:<>Reply to the original email or WhatsApp thread if you have it. Include your name and quote or order reference so the team can identify the request.</>,to:'/customer-service',link:'Get help with a quote or order'},
      {title:'What if I need to change an order or ask about a return?',answer:<>Contact customer service with your order reference and the item name. For an issue after delivery, photos can help. Check the custom order and returns page and ask the team how it applies to your order.</>,to:'/returns',link:'Custom orders & returns'},
    ]},
    {id:'showroom',label:'Showroom & design',questions:[
      {title:'Where is the showroom and when can I visit?',answer:<>{ETHIOPIA_CONTACT.showroom}. {ETHIOPIA_CONTACT.hoursWeekday}; {ETHIOPIA_CONTACT.hoursSaturday}; {ETHIOPIA_CONTACT.hoursSunday}. Contact the showroom to arrange an appointment.</>,to:'/contact',link:'Showroom & inquiries'},
      {title:'Can I get a catalogue?',answer:<>Yes. Use the catalogue request page to tell the team whether you are interested in furniture, lighting, decoration or a specific room.</>,to:'/catalogue-request',link:'Request the catalogue'},
      {title:'What should I prepare for a design consultation?',answer:<>Bring a room plan or a few photos, approximate dimensions and examples of pieces you like. Let the team know if it is a residential, hospitality or trade project.</>,to:'/design-consult',link:'Request a design consultation'},
    ]},
  ]
  return <main id="main-content" className="md-concierge md-faq">
    <div className="md-concierge-wrap">
      <header className="md-concierge-head">
        <nav aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">Frequently asked questions</span></nav>
        <h1>Frequently asked questions</h1>
        <p>Find out how quotes, delivery and showroom visits work.</p>
      </header>
      <div className="md-concierge-grid">
        <div className="md-faq-list">
          {groups.map(group=><section key={group.id} aria-labelledby={'faq-'+group.id}>
            <h2 id={'faq-'+group.id}>{group.label}</h2>
            <div className="md-concierge-topics">{group.questions.map(q=>
              <details key={q.title} name={'faq-'+group.id}>
                <summary><span>{q.title}</span><span aria-hidden="true" className="md-concierge-plus"/></summary>
                <div><p>{q.answer}</p><Link to={q.to}>{q.link} <span aria-hidden="true">→</span></Link></div>
              </details>)}</div>
          </section>)}
        </div>
        <aside className="md-concierge-visit" aria-labelledby="faq-contact">
          <p className="md-concierge-eyebrow">Maison Debrah Ethiopia</p>
          <h2 id="faq-contact">Still need help?</h2>
          <p>For a product inquiry, include the product code. If it’s about an existing order, have your order reference ready.</p>
          <Link to="/customer-service">Customer service <span aria-hidden="true">→</span></Link>
          <a href={whatsappUrl(GENERAL_WHATSAPP_MESSAGE)} target="_blank" rel="noreferrer">WhatsApp the showroom <span aria-hidden="true">↗</span></a>
        </aside>
      </div>
    </div>
  </main>
}

function CustomerService() {
  const chat=whatsappUrl('Hello Maison Debrah Ethiopia, could you please help me with a customer service enquiry?')
  return <main id="main-content" className="md-concierge">
    <div className="md-concierge-wrap">
      <header className="md-concierge-head">
        <nav aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">Customer service</span></nav>
        <h1>Customer service</h1>
        <p>Get help with a quote, an order, or a visit to our Addis Ababa showroom.</p>
        <div className="md-concierge-contact" aria-label="Direct contact">
          <a className="md-concierge-primary" href={chat} target="_blank" rel="noreferrer"><Icon name="whatsapp-outline"/> WhatsApp the showroom</a>
          <a className="md-concierge-phone" href={'tel:+'+ETHIOPIA_CONTACT.whatsappRaw}>Call {ETHIOPIA_CONTACT.phone}</a>
        </div>
      </header>
      <div className="md-concierge-grid">
        <section aria-labelledby="concierge-help">
          <h2 id="concierge-help">How can we help?</h2>
          <div className="md-concierge-topics">
            <details name="maison-help" open>
              <summary><span>Products &amp; quotes</span><span aria-hidden="true" className="md-concierge-plus"/></summary>
              <div><p>Send the product name or code, quantity and preferred finish. We can confirm dimensions, availability, pricing and lead time.</p>
              <a href={emailUrl(ETHIOPIA_CONTACT.salesEmail,'Product enquiry','')}>Email sales <span aria-hidden="true">↗</span></a><Link to="/cart">Open inquiry cart <span aria-hidden="true">→</span></Link></div>
            </details>
            <details name="maison-help">
              <summary><span>Delivery &amp; orders</span><span aria-hidden="true" className="md-concierge-plus"/></summary>
              <div><p>Share your order reference and delivery area. Mention stairs, lifts or narrow access so we can advise before delivery.</p>
              <Link to="/shipping">Delivery &amp; logistics <span aria-hidden="true">→</span></Link><Link to="/returns">Custom orders &amp; returns <span aria-hidden="true">→</span></Link></div>
            </details>
            <details name="maison-help">
              <summary><span>After-sales &amp; general help</span><span aria-hidden="true" className="md-concierge-plus"/></summary>
              <div><p>For appointments or questions after delivery, contact the showroom team. Include your order reference and any helpful photos.</p>
              <a href={emailUrl(ETHIOPIA_CONTACT.email,'Customer service enquiry','')}>Email customer service <span aria-hidden="true">↗</span></a><Link to="/faq">Frequently asked questions <span aria-hidden="true">→</span></Link></div>
            </details>
          </div>
        </section>
        <aside className="md-concierge-visit" aria-labelledby="concierge-visit">
          <p className="md-concierge-eyebrow">Bole / Addis Ababa</p>
          <h2 id="concierge-visit">Visit the showroom</h2>
          <p>{ETHIOPIA_CONTACT.showroom}</p>
          <h3>Opening hours</h3>
          <ul>{[ETHIOPIA_CONTACT.hoursWeekday,ETHIOPIA_CONTACT.hoursSaturday,ETHIOPIA_CONTACT.hoursSunday].map(hours=>{
            const split=hours.indexOf(':')
            return <li key={hours}><span>{hours.slice(0,split)}</span><strong>{hours.slice(split+1).trim()}</strong></li>
          })}</ul>
          <Link to="/contact">Showroom &amp; inquiries <span aria-hidden="true">→</span></Link>
          <Link to="/projects">See inside the showroom <span aria-hidden="true">→</span></Link>
        </aside>
      </div>
    </div>
  </main>
}

function ReferenceContentPage({ type }: { type: string }) {
  if(type==='customer-service')return <CustomerService/>
  if(type==='faq')return <MaisonFAQ/>
  if (type in policyTitles) {
    const policyType = type as PolicyType
    return <StandardPage title={policyTitles[policyType]}><PolicyContent type={policyType} /></StandardPage>
  }
  const pages: Record<string, { title: string; image?: string; body: string }> = {
    hospitality: {
      title: 'Hospitality',
      image: '11.jpg',
      body: 'Maison Debrah Ethiopia supplies luxury furniture and lighting for hotels, lounges, executive residences, and restaurants in Addis Ababa and beyond.',
    },
    'home-interiors': {
      title: 'Home interiors',
      image: '4.jpg',
      body: 'Tailored interior furnishing packages for private villas, penthouses, and residences throughout Ethiopia.',
    },
    'catalogue-request': {
      title: 'Request a catalogue',
      image: 'maison-1.jpg',
      body: 'Request our comprehensive digital catalogue of European designer furniture, lighting, and decoration.',
    },
    'design-consult': {
      title: 'Design consultation',
      image: '11.jpg',
      body: 'Schedule a personalized interior design consultation with our Addis Ababa team.',
    },
  }
  const page = pages[type]
  if (!page) return <NotFound />
  const formKind = type === 'catalogue-request' ? 'catalogue' : type === 'design-consult' ? 'consult' : null
  return (
    <StandardPage title={page.title} image={page.image}>
      <h2>{page.title}</h2>
      <p>{page.body}</p>
      {type === 'hospitality' && <Link className="reference-button" to="/professionals">Discuss a hospitality project</Link>}
      {formKind && <PreviewForm kind={formKind} />}
    </StandardPage>
  )
}

function FloatingTools({ cart, products }: { cart: Cart; products: Product[] }) {
  const [open, setOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const mobileStory = window.innerWidth <= 800 ? document.querySelector('.showroom-story') : null
      setShowTop(window.scrollY > 300 && (!mobileStory || mobileStory.getBoundingClientRect().bottom <= 0))
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const items = products.filter((product) => (cart[product.slug] || 0) > 0)

  return (
    <>
      <div className="floating-whatsapp">
        <a
          href={whatsappUrl(GENERAL_WHATSAPP_MESSAGE)}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with Addis Ababa showroom on WhatsApp"
          title="Chat on WhatsApp"
        >
          <Icon name="whatsapp" />
        </a>
      </div>

      <button
        className={`luxury-to-top ${showTop ? 'visible' : ''}`}
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
      >
        <Icon name="arrow-up" />
      </button>

      <div className="floating-cart">
        <span>{count}</span>
        <button type="button" aria-label="Open inquiry cart preview" onClick={() => setOpen(!open)}>
          <Icon name="cart" />
        </button>
      </div>
      {open && (
        <div className="cart-preview" role="dialog" aria-label="Cart preview">
          <button className="cart-preview-close" type="button" onClick={() => setOpen(false)} aria-label="Close cart preview">
            ×
          </button>
          <h2>Inquiry Cart ({count})</h2>
          {items.length ? (
            <>
              {items.map((product) => (
                <p key={product.slug}>
                  {cart[product.slug]} ×{' '}
                  <Link to={`/product/${product.slug}`} onClick={() => setOpen(false)}>
                    {product.name}
                  </Link>
                </p>
              ))}
              <Link className="reference-button" to="/cart" onClick={() => setOpen(false)}>
                Proceed to inquiry
              </Link>
            </>
          ) : (
            <>
              <p>Your cart is empty</p>
              <Link to="/shop" onClick={() => setOpen(false)}>
                Explore collection
              </Link>
            </>
          )}
        </div>
      )}
    </>
  )
}

function NotFound() {
  return (
    <main id="main-content" className="not-found">
      <h1>Page not found</h1>
      <p>This page is not available.</p>
      <Link className="reference-button" to="/">
        Return home
      </Link>
    </main>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [error, setError] = useState(false)
  const [cart, setCart] = useState<Cart>(loadCart)

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}data/products.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`)
        return response.json()
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) throw new Error('Invalid catalogue')
        setProducts(data as Product[])
      })
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === 'AbortError')) setError(true)
      })
    return () => controller.abort()
  }, [])

  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const addToCart = (slug: string, quantity: number) =>
    setCart((current) => ({ ...current, [slug]: Math.min(99, (current[slug] || 0) + quantity) }))

  return (
    <>
      <ScrollToTop />
      <Header count={count} />
      {error ? (
        <main id="main-content" className="load-state">
          <h1>Collection unavailable</h1>
          <p>The catalogue could not be loaded.</p>
          <button className="reference-button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </main>
      ) : !products ? (
        <main id="main-content" className="load-state" role="status">
          Loading collection…
        </main>
      ) : (
        <Routes>
          <Route path="/" element={<Home products={products} />} />
          <Route path="/shop" element={<Catalog products={products} addToCart={addToCart} />} />
          <Route path="/collection/balietafels" element={<Navigate to="/collection/meubilair" replace />} />
          <Route path="/collection/plafonnieres" element={<Navigate to="/collection/verlichting" replace />} />
          <Route path="/collection/wanddecoratie" element={<Navigate to="/collection/decoratie" replace />} />
          <Route path="/collection/:slug" element={<Catalog products={products} addToCart={addToCart} />} />
          <Route path="/product/:slug" element={<ProductPage products={products} addToCart={addToCart} />} />
          <Route path="/cart" element={<CartPage products={products} cart={cart} setCart={setCart} />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<ShowroomHQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/professionals" element={<BusinessPage />} />
          {[
            'hospitality',
            'home-interiors',
            'customer-service',
            'faq',
            'shipping',
            'returns',
            'privacy',
            'terms',
            'catalogue-request',
            'design-consult',
          ].map((path) => (
            <Route path={`/${path}`} element={<ReferenceContentPage type={path} />} key={path} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}
      {(products || error) && <Footer />}
      {products && <FloatingTools cart={cart} products={products} />}
    </>
  )
}
