import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BedDouble, CalendarDays, CarFront,
  Check, ChevronDown, CircleCheck, ClipboardList, Clock3, Coffee,
  Download, FileText, Flower2, Heart, LayoutDashboard, Mail, MapPin, Menu,
  LogOut, Minus, Phone, Printer, Search, ShieldCheck, Shirt, Sparkles,
  Star, Utensils, Waves, Wifi, X,
} from 'lucide-react'
import { HOTEL, MONEY, ROOMS, SEASONS, SERVICES } from './utils/hotelConfig.js'
import { quoteBooking, roomAvailability, getRoomRate, getRoomRates, getRoomInventory, saveRoomRates, saveRoomInventory } from './utils/pricing.js'
import { loadBookings, saveBookings } from './utils/storage.js'
import { initializeAuth, listUsers, login, logout, register, resetDemoPassword, updateProfile } from './utils/auth.js'
import { EXPERIENCES } from './utils/experienceConfig.js'
import { loadActivities, loadActivityBookings, loadFoodOrders, loadPayments, saveActivities, saveActivityBookings, saveFoodOrders, savePayments } from './utils/experienceStorage.js'
import { AuthPage, ProfilePage } from './pages/AuthPages.jsx'
import { ActivityBookingPage, ActivityConfirmationPage, ActivityInvoicePage, ExperiencesPage } from './pages/ExperiencesPage.jsx'
import { AdminExperiencePage, AdminOverview, AdminRoomPricing, AdminUsersPage } from './pages/AdminPortal.jsx'
import { CombinedInvoicePage, CustomerDashboard, FoodOrderPage, PaymentPage } from './pages/CustomerPortal.jsx'
import './styles.css'

const today = () => new Date().toLocaleDateString('en-CA')
const offsetDate = (offset) => {
    const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toLocaleDateString('en-CA')
}
const addDaysToDate = (dateString, offset) => {
  const date = new Date(`${dateString}T00:00:00`)
  date.setDate(date.getDate() + offset)
  return date.toLocaleDateString('en-CA')
}
const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
const money = (value) => MONEY.format(Number(value) || 0)
const roomFor = (id) => ROOMS.find((room) => room.id === id) || ROOMS[0]
const routeFromHash = () => window.location.hash.slice(1).split('/')[0] || 'home'
const iconForService = { breakfast: Coffee, lunch: Utensils, dinner: Utensils, laundry: Shirt, airport: CarFront, extraBed: BedDouble, spa: Flower2 }

function Header({ page, user, navigate, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [['home', 'Home'], ['rooms', 'Rooms'], ['experiences', 'Experiences'], ['booking', 'Booking'], ['about', 'About'], ['contact', 'Contact']]
  return <>
  <div className="topline"><span><MapPin size={13} /> Jaipur, Rajasthan</span><span className="topline-note">Padharo mhare des · Welcome to Jaipur</span><a href={`tel:${HOTEL.phone}`}><Phone size={13} /> {HOTEL.phone}</a></div>
    <header className="site-header">
      <a className="brand" href="#home" onClick={() => setMenuOpen(false)} aria-label="Namma Stay home"><span className="brand-mark">N</span><span className="brand-copy"><strong>NAMMA STAY</strong><small>STAYS · EXPERIENCES · INDIA</small></span></a>
      <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">{links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)} className={page === id ? 'active' : ''}>{label}</a>)}{user && <a href={user.role === 'customer' ? '#portal' : user.role === 'admin' ? '#admin' : '#dashboard'} onClick={() => setMenuOpen(false)} className="admin-link"><LayoutDashboard size={15} />{user.role === 'customer' ? 'My stay' : 'Dashboard'}</a>}{user && <a href="#profile" onClick={() => setMenuOpen(false)} className="admin-link">{user.name.split(' ')[0]}</a>}</nav>
      {user ? <button className="button button-primary header-book" onClick={() => { onLogout(); setMenuOpen(false) }}>Sign out <LogOut size={14} /></button> : <button className="button button-primary header-book" onClick={() => { navigate('login'); setMenuOpen(false) }}>Sign in <ArrowRight size={15} /></button>}
    </header>
  </>
}

function Footer() {
  const [year] = useState(() => new Date().getFullYear())
  return <footer className="site-footer"><div className="footer-main">
    <div className="footer-brand"><a className="brand brand-light" href="#home"><span className="brand-mark">N</span><span className="brand-copy"><strong>NAMMA STAY</strong><small>STAYS · EXPERIENCES · INDIA</small></span></a><p>Locally rooted stays and experiences across India.</p></div>
    <div><h3>Explore</h3><a href="#rooms">Rooms & suites</a><a href="#about">Our story</a><a href="#booking">Plan your stay</a></div>
    <div><h3>Get in touch</h3><a href={`tel:${HOTEL.phone}`}>{HOTEL.phone}</a><a href={`mailto:${HOTEL.email}`}>{HOTEL.email}</a><span>{HOTEL.address}</span></div>
    <div className="footer-hours"><span className="eyebrow">GULMOHAR JOURNAL</span><p>Notes from the heritage, delivered occasionally.</p><form onSubmit={(event) => { event.preventDefault(); window.alert('You’re on the list. See you at The Gulmohar.') }}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" placeholder="Your email address" required /><button aria-label="Subscribe"><ArrowRight size={16} /></button></form></div>
  </div><div className="footer-bottom"><span>© {year} Namma Stay</span><span>Made for unhurried stays</span><a href="#login">Staff sign in <ArrowUpRight size={13} /></a></div></footer>
}

function SectionHeading({ eyebrow, title, copy, light = false }) {
  return <div className={`section-heading ${light ? 'heading-light' : ''}`}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
}

function RoomCard({ room, onBook, featured = false }) {
  return <article className={`room-card ${featured ? 'room-featured' : ''}`}><div className="room-photo"><img src={room.image} alt={`${room.shortName} at The Gulmohar`} loading="lazy" /><span className="room-photo-tag">{room.size}</span><button className="favorite-button" aria-label={`Save ${room.shortName}`} onClick={(event) => event.currentTarget.classList.toggle('is-saved')}><Heart size={17} /></button></div><div className="room-content"><div className="room-title-line"><div><span className="eyebrow">{room.guests} guests · {room.size}</span><h3>{room.shortName}</h3></div><div className="room-price"><strong>{money(getRoomRate(room.id))}</strong><span>per night*</span></div></div><p>{room.description}</p><div className="room-features">{room.features.slice(0, 3).map((feature) => <span key={feature}><Check size={13} />{feature}</span>)}</div><button className="text-link" onClick={() => onBook(room.id)}>Explore & reserve <ArrowRight size={15} /></button></div></article>
}

function HomePage({ navigate, chooseRoom }) {
  return <main><section className="hero" aria-label="The Gulmohar Hotel by the Pink City"><div className="hero-photo" /><div className="hero-content"><span className="eyebrow eyebrow-gold"><i /> A HERITAGE HIDEAWAY IN JAIPUR</span><h1>A Jaipur stay,<br /><em>made special.</em></h1><p>Slow mornings. Shade of the courtyard. A place that feels a little like it was waiting for you.</p><button className="button button-light" onClick={() => navigate('booking')}>Book your stay <ArrowRight size={16} /></button></div><div className="hero-caption"><span>26°55' N &nbsp; 75°49' E</span><span>THE PINK CITY, AT ITS MOST PERSONAL</span></div><div className="hero-side-note">EST. 1987 <i /></div></section>
    <div className="quick-note"><span><Waves size={16} /> In the heart of Jaipur</span><span><Star size={15} fill="currentColor" /> Independent heritage hospitality</span><span><ShieldCheck size={15} /> Thoughtfully made for you</span></div>
    <section className="intro-section page-wrap"><div className="intro-photo"><img src="https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85" alt="Heritage architecture surrounded by lush gardens" loading="lazy" /><span className="photo-index">01 / THE GULMOHAR</span></div><div className="intro-copy"><span className="eyebrow">A PLACE APART</span><h2>Somewhere between<br />the city and <em>serenity.</em></h2><p>Perched above the Jaipur skyline, The Gulmohar is an intimate heritage retreat shaped by the light, landscape, and character of Rajasthan.</p><p>Come for a weekend or let the days stretch. Either way, we’ll make room for what matters.</p><button className="text-link" onClick={() => navigate('about')}>Discover our story <ArrowRight size={15} /></button><div className="intro-stamp"><span>THE</span><strong>G</strong><span>HERITAGE HOUSE</span></div></div></section>
    <section className="rooms-section page-wrap"><SectionHeading eyebrow="REST EASY" title="Rooms with room to breathe" copy="Every stay has its own point of view. Find the one that feels like yours." /><div className="room-grid">{ROOMS.map((room, index) => <RoomCard key={room.id} room={room} featured={index === 1} onBook={chooseRoom} />)}</div><p className="fine-print">*From rates shown; nightly pricing changes with season and dates.</p><div className="center-link"><button className="text-link" onClick={() => navigate('rooms')}>View all rooms <ArrowRight size={15} /></button></div></section>
    <section className="home-experiences page-wrap"><div className="home-experience-heading"><div><span className="eyebrow">EXPLORE EXPERIENCES</span><h2>Go a little <em>further.</em></h2><p>Meet India through the people and places that call it home.</p></div><button className="text-link" onClick={() => navigate('experiences')}>All experiences <ArrowRight size={15} /></button></div><div className="home-experience-grid">{['rafting-rishikesh', 'paragliding-manali', 'food-tour-jaipur'].map((id) => { const activity = EXPERIENCES.find((item) => item.id === id); return <button className="home-experience-card" key={id} onClick={() => navigate(`activity-booking/${id}`)}><img src={activity.image} alt={activity.name} loading="lazy" /><span className="home-experience-card-copy"><small>{activity.location}</small><strong>{activity.name}</strong><em>From {money(activity.price)} <ArrowUpRight size={13} /></em></span></button> })}</div></section>
    <section className="experience-band"><div className="experience-image" /><div className="experience-copy"><span className="eyebrow eyebrow-gold">THE ART OF A GOOD STAY</span><h2>Come for the view.<br /><em>Stay for the feeling.</em></h2><p>From the first coffee to the last golden hour, the details are here to make it effortless.</p><div className="experience-list"><span><Coffee size={18} /> Breakfast by the courtyard</span><span><Flower2 size={18} /> Restore at the Gulmohar Spa</span><span><Waves size={18} /> Steps from the heritage sites</span></div><button className="button button-outline-light" onClick={() => navigate('about')}>A little more about us <ArrowRight size={15} /></button></div></section>
    <section className="quote-section page-wrap"><div className="quote-mark">“</div><div className="quote-text"><div className="stars"><Star /><Star /><Star /><Star /><Star /></div><blockquote>“The kind of place you almost don’t want to tell anyone about. The heritage, the quiet, the care in every detail — we’re already planning our next stay.”</blockquote><div className="quote-attribution"><span className="avatar">JM</span><span><strong>Julia M.</strong><small>Stayed in the Maharani Suite · May 2026</small></span><span className="verified"><CircleCheck size={14} /> Verified guest</span></div></div><div className="quote-count"><strong>4.9</strong><span>GUEST RATING</span><div className="stars"><Star /><Star /><Star /><Star /><Star /></div></div></section>
    <section className="home-contact"><div><span className="eyebrow eyebrow-gold">YOUR NEXT CHAPTER STARTS HERE</span><h2>A little closer<br />to the <em>heritage.</em></h2></div><div><p>Tell us when you’re coming. We’ll take it from there.</p><button className="button button-light" onClick={() => navigate('booking')}>Find your stay <ArrowRight size={16} /></button><a href={`tel:${HOTEL.phone}`}>Or call us at {HOTEL.phone}</a></div></section></main>
}

function RoomsPage({ chooseRoom }) {
  return <main className="page-shell"><div className="page-banner"><div><span className="eyebrow eyebrow-gold">THE ART OF REST</span><h1>Rooms & <em>suites.</em></h1><p>Three distinct ways to feel right at home by the city.</p></div><div className="banner-meta"><span>03 STAYS</span><span>JAIPUR, RAJASTHAN</span></div></div><section className="page-wrap room-listing"><div className="listing-note"><span><Waves size={16} /> Always a view worth waking up for</span><span>Rates from {money(getRoomRate(ROOMS[0].id))} / night</span></div>{ROOMS.map((room, index) => <div className="room-list-row" key={room.id}><div className="room-list-image"><img src={room.image} alt={room.shortName} loading="lazy" /><span>0{index + 1}</span></div><div className="room-list-info"><span className="eyebrow">{room.size} · UP TO {room.guests} GUESTS</span><h2>{room.shortName}</h2><p>{room.description}</p><div className="feature-chips">{room.features.map((feature) => <span key={feature}><Check size={13} />{feature}</span>)}</div></div><div className="room-list-action"><span>From</span><strong>{money(getRoomRate(room.id))}</strong><small>per night</small><button className="button button-primary" onClick={() => chooseRoom(room.id)}>Book this room <ArrowRight size={15} /></button></div></div>)}</section><div className="season-note page-wrap"><Sparkles size={18} /><span><strong>Seasonal rates, considered.</strong> Your exact nightly price is calculated from your dates before you confirm.</span></div></main>
}

function QuoteSummary({ quote, room: selectedRoom, checkIn, checkOut, rooms }) {
  if (!quote) return <aside className="quote-card quote-empty"><span className="quote-icon"><CalendarDays /></span><span className="eyebrow">YOUR STAY, YOUR WAY</span><h3>Your stay takes shape here.</h3><p>Choose your dates and room to see a clear, date-specific price breakdown.</p><div className="quote-perks"><span><Check size={14} /> No booking fee</span><span><Check size={14} /> Secure local confirmation</span></div></aside>
  const room = roomFor(quote.roomId || selectedRoom?.id)
  return <aside className="quote-card"><span className="eyebrow">YOUR PRICE SUMMARY</span><h3>{quote.nights} {quote.nights === 1 ? 'night' : 'nights'} at The Gulmohar</h3><div className="quote-dates"><span><small>CHECK IN</small><strong>{formatDate(checkIn)}</strong></span><ArrowRight size={15} /><span><small>CHECK OUT</small><strong>{formatDate(checkOut)}</strong></span></div><div className="quote-row"><span>{room.shortName} · {rooms} {rooms === 1 ? 'room' : 'rooms'}</span><strong>{money(quote.roomBase)}</strong></div>{Object.entries(quote.seasonNights).filter(([, count]) => count > 0).map(([season, count]) => { const adjustment = quote.seasonTotals[season] - (quote.baseRate * count * Number(rooms)); return <div className="quote-row quote-season" key={season}><span>{SEASONS[season].label} adjustment · {count} {count === 1 ? 'night' : 'nights'}</span><strong>{adjustment === 0 ? 'Included' : `${adjustment > 0 ? '+' : '−'}${money(Math.abs(adjustment))}`}</strong></div> })}{quote.serviceLines.map((service) => <div className="quote-row" key={service.id}><span>{service.name} × {service.quantity}</span><strong>{money(service.total)}</strong></div>)}<div className="quote-row"><span>GST & fees ({(HOTEL.taxRate * 100).toFixed(0)}%)</span><strong>{money(quote.tax)}</strong></div><div className="quote-total"><span>Total payable</span><strong>{money(quote.total)}</strong></div><div className="quote-note"><ShieldCheck size={14} /> No payment is collected for this demo booking.</div></aside>
}

function BookingPage({ initialRoom, onComplete, notify, user, bookings }) {
  const [draft, setDraft] = useState(() => ({ name: user.name, email: user.email, phone: user.phone, roomId: initialRoom || 'standard', checkIn: offsetDate(7), checkOut: offsetDate(9), guests: 2, rooms: 1, services: {} }))
  const [error, setError] = useState('')
  const room = roomFor(draft.roomId)
  const quote = useMemo(() => quoteBooking(draft), [draft])
  const setField = (field, value) => setDraft((current) => ({ ...current, [field]: value }))
  const setServiceQuantity = (id, value) => setDraft((current) => ({ ...current, services: { ...current.services, [id]: Math.max(0, Number(value) || 0) } }))

  function submit(event) {
    event.preventDefault()
    if (!quote) return setError('Choose a valid check-in and check-out date to continue.')
    if (draft.checkIn < today()) return setError('Check-in must be today or later.')
    if (Number(draft.guests) > room.guests * Number(draft.rooms)) return setError(`${room.shortName} accommodates up to ${room.guests} guests per room.`)
    const availability = roomAvailability({ roomId: draft.roomId, checkIn: draft.checkIn, checkOut: draft.checkOut, rooms: draft.rooms, bookings, inventory: getRoomInventory() })
    if (!availability.available) return setError(`Only ${availability.remaining} ${availability.remaining === 1 ? 'room is' : 'rooms are'} available for those dates.`)
    setError('')
    onComplete({ ...draft, userId: user.id, guests: Number(draft.guests), rooms: Number(draft.rooms), roomName: room.name, quote, status: 'Confirmed', createdAt: new Date().toISOString() })
    notify('Your stay is confirmed. We can’t wait to welcome you.')
  }

  return <main className="page-shell"><div className="page-banner booking-banner"><div><span className="eyebrow eyebrow-gold">MAKE YOURSELF AT HOME</span><h1>Plan your <em>stay.</em></h1><p>A few details, then the city is yours.</p></div><span className="banner-step"><span>01</span> YOUR DETAILS <i /> <span>02</span> YOUR STAY</span></div><div className="booking-layout page-wrap"><form className="booking-form" onSubmit={submit}>
    <section className="form-section"><div className="form-section-heading"><span className="step-number">01</span><div><span className="eyebrow">THE ESSENTIALS</span><h2>Who’s joining us?</h2></div></div><div className="field-grid"><label className="field field-wide">Full name<input autoComplete="name" value={draft.name} onChange={(event) => setField('name', event.target.value)} placeholder="As it appears on your ID" required /></label><label className="field">Email address<input type="email" autoComplete="email" value={draft.email} onChange={(event) => setField('email', event.target.value)} placeholder="you@example.com" required /></label><label className="field">Phone number<input type="tel" autoComplete="tel" value={draft.phone} onChange={(event) => setField('phone', event.target.value)} placeholder="+91 98765 43210" required /></label></div></section>
    <section className="form-section"><div className="form-section-heading"><span className="step-number">02</span><div><span className="eyebrow">THE DETAILS</span><h2>When are you dreaming of?</h2></div></div><div className="field-grid date-grid"><label className="field">Check-in<input type="date" min={today()} value={draft.checkIn} onChange={(event) => { const checkIn = event.target.value; setDraft((current) => ({ ...current, checkIn, checkOut: current.checkOut <= checkIn ? addDaysToDate(checkIn, 1) : current.checkOut })) }} required /></label><label className="field">Check-out<input type="date" min={draft.checkIn || today()} value={draft.checkOut} onChange={(event) => setField('checkOut', event.target.value)} required /></label><label className="field">Guests<select value={draft.guests} onChange={(event) => setField('guests', event.target.value)}>{Array.from({ length: Math.min(8, room.guests * Number(draft.rooms)) }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} {count === 1 ? 'guest' : 'guests'}</option>)}</select><ChevronDown size={15} /></label><label className="field">Rooms<select value={draft.rooms} onChange={(event) => { const rooms = event.target.value; setDraft((current) => ({ ...current, rooms, guests: Math.min(Number(current.guests), room.guests * Number(rooms)) })) }}>{[1, 2, 3, 4].map((count) => <option key={count} value={count}>{count} {count === 1 ? 'room' : 'rooms'}</option>)}</select><ChevronDown size={15} /></label></div><div className="nights-hint"><CalendarDays size={15} /> {quote ? `Your stay is ${quote.nights} ${quote.nights === 1 ? 'night' : 'nights'} long.` : 'Choose valid dates to see your stay length.'}</div></section>
    <section className="form-section"><div className="form-section-heading"><span className="step-number">03</span><div><span className="eyebrow">THE ROOM</span><h2>Choose your view.</h2></div></div><div className="room-options">{ROOMS.map((option) => <label key={option.id} className={`room-option ${draft.roomId === option.id ? 'selected' : ''}`}><input type="radio" name="room" value={option.id} checked={draft.roomId === option.id} onChange={() => setDraft((current) => ({ ...current, roomId: option.id, guests: Math.min(Number(current.guests), option.guests * Number(current.rooms)) }))} /><img src={option.image} alt="" /><span className="room-option-info"><strong>{option.shortName}</strong><small>Up to {option.guests} guests</small></span><span className="room-option-price">{money(getRoomRate(option.id))}<small> / night</small></span><span className="radio-dot" /></label>)}</div></section>
    <section className="form-section service-section"><div className="form-section-heading"><span className="step-number">04</span><div><span className="eyebrow">THE LITTLE EXTRAS</span><h2>Make it yours.</h2></div></div><p className="form-intro">A few thoughtful additions, if you like. Everything is optional.</p><div className="service-list">{SERVICES.map((service) => { const Icon = iconForService[service.id]; const quantity = Number(draft.services[service.id] || 0); return <div className={`service-row ${quantity > 0 ? 'service-selected' : ''}`} key={service.id}><span className="service-icon"><Icon size={19} /></span><span className="service-name"><strong>{service.name}</strong><small>{service.detail}</small></span><span className="service-price">{money(service.price)}<small> / {service.unit}</small></span><div className="quantity-control"><button type="button" aria-label={`Remove ${service.name}`} onClick={() => setServiceQuantity(service.id, quantity - 1)} disabled={quantity <= 0}><Minus size={13} /></button><span>{quantity}</span><button type="button" aria-label={`Add ${service.name}`} onClick={() => setServiceQuantity(service.id, quantity + 1)}><span className="sr-only">Add {service.name}</span><span aria-hidden="true">+</span></button></div></div> })}</div></section>
    {error && <div className="form-error" role="alert">{error}</div>}<div className="submit-area"><p><ShieldCheck size={15} /> Your details stay in this browser for this demo.</p><button type="submit" className="button button-primary">Confirm your stay <ArrowRight size={16} /></button></div>
  </form><div className="booking-aside"><QuoteSummary quote={quote} room={room} checkIn={draft.checkIn} checkOut={draft.checkOut} rooms={draft.rooms} /><div className="aside-assurance"><span><Phone size={16} /></span><div><strong>Prefer a human?</strong><small>We’re here to help plan it.</small><a href={`tel:${HOTEL.phone}`}>{HOTEL.phone}</a></div></div></div></div></main>
}

function InvoicePage({ booking, downloadInvoice }) {
  if (!booking) return <main className="page-shell empty-state"><FileText size={42} /><h1>No invoice selected.</h1><p>Choose a booking from your history to view its invoice.</p><a className="button button-primary" href="#dashboard">View bookings <ArrowRight size={15} /></a></main>
  const room = roomFor(booking.roomId)
  const quote = booking.quote || quoteBooking(booking)
  return <main className="page-shell invoice-page"><div className="invoice-toolbar"><a className="back-link" href="#dashboard"><ArrowLeft size={15} /> Back to bookings</a><div><button className="button button-outline" onClick={() => window.print()}><Printer size={15} /> Print</button><button className="button button-primary" onClick={() => downloadInvoice(booking)}><Download size={15} /> Download PDF</button></div></div><article className="invoice-sheet" id="invoice-sheet"><div className="invoice-top"><div className="brand"><span className="brand-mark">G</span><span className="brand-copy"><strong>THE GULMOHAR</strong><small>JAIPUR · RAJASTHAN</small></span></div><div className="invoice-label"><span className="eyebrow">THE GULMOHAR HOTEL</span><h1>Stay <em>invoice.</em></h1><span className="invoice-status"><CircleCheck size={14} /> {booking.status}</span></div></div><div className="invoice-meta"><div><span className="eyebrow">INVOICE NUMBER</span><strong>{booking.id}</strong></div><div><span className="eyebrow">ISSUED</span><strong>{formatDate(booking.createdAt?.slice(0, 10) || today())}</strong></div><div><span className="eyebrow">GUEST</span><strong>{booking.name}</strong><small>{booking.email} · {booking.phone}</small></div></div><div className="invoice-stay"><div><span className="eyebrow">YOUR STAY</span><h2>{room.shortName}</h2><span>{booking.guests} guests · {booking.rooms} {booking.rooms === 1 ? 'room' : 'rooms'}</span></div><div><span className="eyebrow">CHECK IN</span><strong>{formatDate(booking.checkIn)}</strong></div><div><span className="eyebrow">CHECK OUT</span><strong>{formatDate(booking.checkOut)}</strong></div><div><span className="eyebrow">NIGHTS</span><strong>{quote?.nights || 0}</strong></div></div><div className="invoice-lines"><div className="invoice-table-head"><span>DESCRIPTION</span><span>AMOUNT</span></div><div className="invoice-line"><span>{room.shortName} · {quote?.nights} nights · base rate</span><strong>{money(quote?.roomBase)}</strong></div>{Object.entries(quote?.seasonNights || {}).filter(([, count]) => count > 0).map(([season, count]) => { const adjustment = quote.seasonTotals[season] - quote.baseRate * count * booking.rooms; return <div className="invoice-line" key={season}><span>{SEASONS[season].label} adjustment ({count} nights)</span><strong>{adjustment === 0 ? 'Included' : `${adjustment > 0 ? '+' : '−'}${money(Math.abs(adjustment))}`}</strong></div> })}{(quote?.serviceLines || []).map((service) => <div className="invoice-line" key={service.id}><span>{service.name} · {service.quantity} × {service.unit}</span><strong>{money(service.total)}</strong></div>)}<div className="invoice-line"><span>GST & fees ({(HOTEL.taxRate * 100).toFixed(0)}%)</span><strong>{money(quote?.tax)}</strong></div></div><div className="invoice-total"><span>Total payable</span><strong>{money(quote?.total)}</strong></div><div className="invoice-bottom"><span><Heart size={14} /> Thank you for choosing The Gulmohar.</span><span>{HOTEL.address}<br />{HOTEL.phone}</span></div></article><p className="invoice-disclaimer">This is a demonstration invoice. No payment has been collected.</p></main>
}

function DashboardPage({ bookings, inventory, onStatus, onCancel, openInvoice }) {
  const [search, setSearch] = useState('')
  const currentDate = today()
  const [displayDate] = useState(() => new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }))
  const isOccupied = (booking) => booking.status !== 'Cancelled' && booking.checkIn <= currentDate && booking.checkOut > currentDate
  const occupiedByType = Object.fromEntries(ROOMS.map((room) => [room.id, bookings.filter((booking) => booking.roomId === room.id && isOccupied(booking)).reduce((count, booking) => count + Number(booking.rooms), 0)]))
  const totalRooms = Object.values(inventory).reduce((sum, count) => sum + count, 0)
  const occupied = Object.values(occupiedByType).reduce((sum, count) => sum + count, 0)
  const revenue = bookings.filter((booking) => booking.status !== 'Cancelled').reduce((sum, booking) => sum + (booking.quote?.total || 0), 0)
  const filtered = bookings.filter((booking) => `${booking.name} ${booking.id}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return <main className="page-shell dashboard-page"><div className="dashboard-heading"><div><span className="eyebrow eyebrow-gold">STAFF VIEW</span><h1>Good morning, <em>Jaipur.</em></h1><p>Here’s the shape of the haveli today.</p></div><div className="dashboard-date"><CalendarDays size={15} /> {displayDate}</div></div><section className="stats-grid"><div className="stat-card"><span className="stat-icon"><ClipboardList size={18} /></span><span className="eyebrow">TOTAL BOOKINGS</span><strong>{bookings.length}</strong><small>Across all stays</small></div><div className="stat-card"><span className="stat-icon"><FileText size={18} /></span><span className="eyebrow">BOOKED REVENUE</span><strong>{money(revenue)}</strong><small>Excluding cancellations</small></div><div className="stat-card"><span className="stat-icon"><BedDouble size={18} /></span><span className="eyebrow">ROOMS OCCUPIED</span><strong>{occupied}<small> / {totalRooms}</small></strong><small>{occupied ? `${Math.round((occupied / totalRooms) * 100)}% occupancy today` : 'No stays in house today'}</small></div><div className="stat-card"><span className="stat-icon"><Waves size={18} /></span><span className="eyebrow">AVAILABLE TODAY</span><strong>{Math.max(0, totalRooms - occupied)}</strong><small>Across all categories</small></div></section><section className="inventory-strip"><div><span className="eyebrow">ROOM AVAILABILITY TODAY</span><strong>House snapshot</strong></div>{ROOMS.map((room) => <div className="inventory-item" key={room.id}><span>{room.shortName}</span><strong>{Math.max(0, inventory[room.id] - (occupiedByType[room.id] || 0))}<small> / {inventory[room.id]} free</small></strong><span className="inventory-bar"><i style={{ width: `${Math.min(100, ((occupiedByType[room.id] || 0) / inventory[room.id]) * 100)}%` }} /></span></div>)}</section><section className="bookings-panel"><div className="panel-heading"><div><span className="eyebrow">THE BOOKING BOOK</span><h2>Recent reservations <span>{bookings.length}</span></h2></div><label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search guest or booking ID" aria-label="Search bookings" /></label></div><div className="table-scroll"><table className="bookings-table"><thead><tr><th>GUEST</th><th>STAY</th><th>ROOM</th><th>AMOUNT</th><th>STATUS</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((booking) => <tr key={booking.id}><td><strong>{booking.name}</strong><small>{booking.id}</small></td><td><strong>{formatDate(booking.checkIn)}</strong><small>to {formatDate(booking.checkOut)}</small></td><td>{roomFor(booking.roomId).shortName}<small>{booking.guests} guests · {booking.rooms} room</small></td><td><strong>{money(booking.quote?.total)}</strong></td><td><label className={`status-select status-${booking.status.toLowerCase().replace(' ', '-')}`}><select value={booking.status} aria-label={`Status for ${booking.name}`} onChange={(event) => onStatus(booking.id, event.target.value)}>{['Confirmed', 'Checked in', 'Checked out', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></label></td><td><div className="table-actions"><button title="View invoice" aria-label={`View invoice for ${booking.name}`} onClick={() => openInvoice(booking.id)}><FileText size={16} /></button>{booking.status !== 'Cancelled' && <button title="Cancel booking" aria-label={`Cancel booking for ${booking.name}`} onClick={() => onCancel(booking.id)}><X size={16} /></button>}</div></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="table-empty"><Search size={22} /><span>No stays match that search.</span></div>}</div><div className="panel-footer"><span>Showing {filtered.length} of {bookings.length} reservations</span><span><Clock3 size={13} /> Updated just now</span></div></section><p className="dashboard-footnote"><ShieldCheck size={14} /> Booking data is stored locally in this browser and is only visible here.</p></main>
}

function AboutPage({ navigate }) {
  const facilities = [['Courtyard dining', 'Seasonal Rajasthani cuisine, served at the courtyard.', Utensils], ['Gulmohar Spa', 'A restorative pause inspired by the quiet of the city.', Flower2], ['Heritage pool', 'A sunlit place to drift between the haveli and your book.', Waves], ['Local guides', 'Discover Jaipur with those who know it best.', Sparkles], ['Private transfers', 'Arrive without a thing to worry about.', CarFront], ['In-room comforts', 'Considered essentials, always close at hand.', Wifi]]
  return <main className="page-shell"><div className="page-banner about-banner"><div><span className="eyebrow eyebrow-gold">A HOUSE WITH A POINT OF VIEW</span><h1>Rooted here.<br /><em>Open to all.</em></h1><p>Our little corner of the Pink City, and the people who make it feel like yours.</p></div></div><section className="about-story page-wrap"><div className="story-copy"><span className="eyebrow">OUR STORY</span><h2>From the first light<br />to the <em>Pink City</em>.</h2><p>The Gulmohar began with a simple idea: that the best kind of luxury makes you feel more connected to where you are. To the haveli, the light moving across the courtyard, the slower pace of a long lunch.</p><p>Today, that idea still guides us. We’re an independent hotel, locally rooted and quietly particular about the things that matter: warm welcomes, honest hospitality, and leaving room for the unexpected.</p><div className="signature"><span>With warmth,</span><strong>The Gulmohar family</strong></div></div><div className="story-image"><img src="https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85" alt="A calm view of the Jaipur skyline" loading="lazy" /><span>JAIPUR, OUR HOME</span></div></section><section className="facilities-section"><div className="page-wrap"><SectionHeading eyebrow="THE GOOD THINGS" title="A stay, thoughtfully complete." copy="Just enough to make each day feel like your own." /><div className="facility-grid">{facilities.map(([title, copy, Icon], index) => <article className="facility-item" key={title}><span className="facility-number">0{index + 1}</span><Icon size={21} strokeWidth={1.6} /><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section><section className="location-section page-wrap"><div className="location-copy"><span className="eyebrow">FIND YOUR WAY</span><h2>Where city meets <em>heritage.</em></h2><p>{HOTEL.address}</p><p>Minutes from the City Palace, Hawa Mahal, and a skyline that never quite looks the same twice.</p><a className="text-link" href="https://maps.google.com/?q=Jaipur+Rajasthan+the+gulmohar" target="_blank" rel="noreferrer">Open map <ArrowUpRight size={15} /></a></div><div className="location-card"><MapPin size={21} /><span className="eyebrow">THE GULMOHAR</span><strong>Jaipur<br />Rajasthan</strong><span>26°55' N &nbsp; 75°49' E</span></div></section><section className="about-cta"><span className="eyebrow eyebrow-gold">YOUR PLACE IS HERE</span><h2>We’ll keep a light on.</h2><button className="button button-light" onClick={() => navigate('booking')}>Book your stay <ArrowRight size={15} /></button></section></main>
}

function ContactPage({ notify }) {
  const [sent, setSent] = useState(false)
  function submit(event) { event.preventDefault(); setSent(true); notify('Your note is ready for our team. We’ll be in touch soon.') }
  return <main className="page-shell"><div className="page-banner contact-banner"><div><span className="eyebrow eyebrow-gold">WE’RE RIGHT HERE</span><h1>Let’s <em>talk.</em></h1><p>Questions, a special request, or just a hello. We’d love to hear from you.</p></div></div><section className="contact-layout page-wrap"><div className="contact-details"><span className="eyebrow">A REAL PERSON, ALWAYS</span><h2>We’re all <em>ears.</em></h2><p>Our team knows this city by heart. Tell us what you’re planning and we’ll help make it feel effortless.</p><a href={`tel:${HOTEL.phone}`} className="contact-detail"><span><Phone size={17} /></span><div><small>GIVE US A CALL</small><strong>{HOTEL.phone}</strong></div></a><a href={`mailto:${HOTEL.email}`} className="contact-detail"><span><Mail size={17} /></span><div><small>SEND A NOTE</small><strong>{HOTEL.email}</strong></div></a><div className="contact-detail"><span><MapPin size={17} /></span><div><small>COME FIND US</small><strong>{HOTEL.address}</strong></div></div><div className="contact-hours"><Clock3 size={16} /><span>Front desk, always open<br /><small>Concierge: 7am – 10pm daily</small></span></div></div><form className="contact-form" onSubmit={submit}><span className="eyebrow">SEND A NOTE</span><h2>What’s on your mind?</h2>{sent ? <div className="contact-success"><CircleCheck size={28} /><strong>We’ve got your note.</strong><p>Thanks for reaching out. Our team will be in touch shortly.</p><button type="button" className="button button-outline" onClick={() => setSent(false)}>Send another note</button></div> : <><div className="field-grid"><label className="field">Your name<input autoComplete="name" required placeholder="Your name" /></label><label className="field">Email address<input type="email" autoComplete="email" required placeholder="you@example.com" /></label><label className="field field-wide">How can we help?<select defaultValue=""><option value="" disabled>Choose a topic</option><option>Planning a stay</option><option>Existing reservation</option><option>Special occasion</option><option>Something else</option></select><ChevronDown size={15} /></label><label className="field field-wide">Your message<textarea rows="5" required placeholder="Tell us a little more..." /></label></div><button type="submit" className="button button-primary">Send your message <ArrowRight size={15} /></button><small className="form-privacy"><ShieldCheck size={13} /> Your details are only used to reply to this message.</small></>}</form></section><section className="contact-location"><div className="map-pattern"><MapPin size={28} /><span>26°55' N</span><span>75°49' E</span></div><div><span className="eyebrow">IN THE PINK CITY</span><h2>Not far from <em>anywhere.</em></h2><p>{HOTEL.address}</p><a href="https://maps.google.com/?q=Jaipur+Rajasthan+the+gulmohar" target="_blank" rel="noreferrer" className="text-link">Get directions <ArrowUpRight size={15} /></a></div></section></main>
}

function ConfirmationPage({ booking, navigate, openInvoice }) {
  if (!booking) return <main className="page-shell empty-state"><h1>Stay not found.</h1><a className="button button-primary" href="#booking">Plan a stay</a></main>
  return <main className="page-shell confirmation-page"><div className="confirmation-wrap"><div className="confirmation-icon"><Check size={28} /></div><span className="eyebrow">IT’S OFFICIAL</span><h1>See you at The Gulmohar.</h1><p className="confirmation-intro">Your stay is on the books, {booking.name.split(' ')[0]}. We’ve saved all the details right here.</p><div className="confirmation-card"><div className="confirmation-card-top"><span>BOOKING CONFIRMED</span><strong>{booking.id}</strong></div><div className="confirmation-stay"><img src={roomFor(booking.roomId).image} alt="" /><div><span className="eyebrow">{roomFor(booking.roomId).shortName}</span><strong>{formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}</strong><small>{booking.quote.nights} nights · {booking.guests} guests · {booking.rooms} room(s)</small></div></div><div className="confirmation-total"><span>Total payable</span><strong>{money(booking.quote.total)}</strong></div></div><div className="confirmation-actions"><button className="button button-primary" onClick={() => openInvoice(booking.id)}>View your invoice <FileText size={15} /></button><button className="button button-outline" onClick={() => navigate('home')}>Back to the hotel <ArrowRight size={15} /></button></div><p className="confirmation-note"><Mail size={14} /> In a live hotel, your confirmation would arrive by email. This demo keeps it all in your browser.</p></div></main>
}

function App() {
  const [page, setPage] = useState(routeFromHash)
  const [activeId, setActiveId] = useState(() => window.location.hash.slice(1).split('/')[1] || '')
  const [bookings, setBookings] = useState(loadBookings)
  const [activities, setActivities] = useState(() => loadActivities(EXPERIENCES))
  const [activityBookings, setActivityBookings] = useState(loadActivityBookings)
  const [foodOrders, setFoodOrders] = useState(loadFoodOrders)
  const [payments, setPayments] = useState(loadPayments)
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [roomRates, setRoomRates] = useState(getRoomRates)
  const [roomInventory, setRoomInventory] = useState(getRoomInventory)
  const [authReady, setAuthReady] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState('standard')
  const [toast, setToast] = useState('')
  const [roomStatus, setRoomStatus] = useState(() => {
    try { return JSON.parse(localStorage.getItem('namma-stay-room-status-v1') || '{}') } catch { return {} }
  })
  const pendingRoute = useRef('portal')

  useEffect(() => {
    initializeAuth().then((sessionUser) => {
      setUser(sessionUser)
      setUsers(listUsers())
      setAuthReady(true)
    }).catch(() => {
      setUsers(listUsers())
      setAuthReady(true)
    })
  }, [])
  useEffect(() => { saveBookings(bookings) }, [bookings])
  useEffect(() => { saveActivities(activities) }, [activities])
  useEffect(() => { saveActivityBookings(activityBookings) }, [activityBookings])
  useEffect(() => { saveFoodOrders(foodOrders) }, [foodOrders])
  useEffect(() => { savePayments(payments) }, [payments])
  useEffect(() => { saveRoomRates(roomRates) }, [roomRates])
  useEffect(() => { saveRoomInventory(roomInventory) }, [roomInventory])
  useEffect(() => { localStorage.setItem('namma-stay-room-status-v1', JSON.stringify(roomStatus)) }, [roomStatus])
  useEffect(() => { if (!toast) return undefined; const timer = window.setTimeout(() => setToast(''), 4500); return () => window.clearTimeout(timer) }, [toast])

  const resolveRoute = useCallback((route) => {
    const [requestedPage, requestedId = ''] = route.split('/')
    const needsCustomer = ['booking', 'portal', 'profile', 'payment', 'food', 'confirmation', 'activity-booking', 'activity-confirmation', 'activity-invoice', 'combined-invoice'].includes(requestedPage) || requestedPage === 'invoice'
    if (needsCustomer && !user) {
      pendingRoute.current = route
      return 'login'
    }
    if (['booking', 'portal', 'payment', 'food', 'activity-booking', 'activity-confirmation', 'activity-invoice', 'combined-invoice'].includes(requestedPage) && user?.role !== 'customer') {
      return user?.role === 'admin' ? 'admin' : 'dashboard'
    }
    if (requestedPage === 'dashboard' && user?.role === 'customer') return 'portal'
    if ((requestedPage === 'admin' || requestedPage === 'admin-users') && user?.role !== 'admin') {
      return user?.role === 'customer' ? 'portal' : 'dashboard'
    }
    if (requestedPage === 'dashboard' && !['receptionist', 'admin'].includes(user?.role)) return 'login'
    if (['login', 'register', 'forgot'].includes(requestedPage) && user) {
      return user.role === 'customer' ? 'portal' : user.role === 'admin' ? 'admin' : 'dashboard'
    }
    return requestedId ? `${requestedPage}/${requestedId}` : requestedPage
  }, [user])

  function navigate(route) {
    const resolved = resolveRoute(route)
    if (resolved === 'login' && route !== 'login') pendingRoute.current = route
    const hash = `#${resolved}`
    if (window.location.hash === hash) {
      setPage(resolved.split('/')[0])
      setActiveId(resolved.split('/')[1] || '')
    } else {
      window.location.hash = resolved
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!authReady) return undefined
    const syncRoute = () => {
      const requested = window.location.hash.slice(1) || 'home'
      const resolved = resolveRoute(requested)
      if (resolved !== requested) {
        window.location.hash = resolved
        return
      }
      setPage(requested.split('/')[0])
      setActiveId(requested.split('/')[1] || '')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', syncRoute)
    syncRoute()
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [authReady, user, resolveRoute])

  function finishLogin(nextUser) {
    setUser(nextUser)
    setUsers(listUsers())
    const destination = pendingRoute.current || (nextUser.role === 'customer' ? 'portal' : nextUser.role === 'admin' ? 'admin' : 'dashboard')
    pendingRoute.current = ''
    window.location.hash = destination
  }
  async function handleLogin(identifier, password, remember) {
    finishLogin(await login(identifier, password, remember))
  }
  async function handleRegister(profile) {
    finishLogin(await register(profile))
  }
  async function handlePasswordReset(identifier, password) {
    await resetDemoPassword(identifier, password)
  }
  function handleLogout() {
    logout()
    setUser(null)
    setPage('home')
    setActiveId('')
    window.location.hash = 'home'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  function saveProfile(changes) {
    const updated = updateProfile(user.id, changes)
    setUser(updated)
    setUsers(listUsers())
    setToast('Your profile has been updated.')
  }
  function chooseRoom(roomId) {
    setSelectedRoom(roomId)
    navigate('booking')
  }
  function createHotelBooking(details) {
    const booking = { ...details, id: `GUL-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}` }
    setBookings((current) => [booking, ...current])
    setActiveId(booking.id)
    navigate(`confirmation/${booking.id}`)
  }
  function updateStatus(id, status) {
    setBookings((current) => current.map((booking) => booking.id === id ? { ...booking, status } : booking))
    setToast(`Booking ${id} marked ${status.toLowerCase()}.`)
  }
  function cancelBooking(id) {
    if (window.confirm(`Cancel booking ${id}?`)) updateStatus(id, 'Cancelled')
  }
  function openHotelInvoice(id) {
    setActiveId(id)
    navigate('invoice/' + id)
  }
  function openCombinedInvoice(id) {
    setActiveId(id)
    navigate('combined-invoice/' + id)
  }
  function openActivityInvoice(id) {
    setActiveId(id)
    navigate('activity-invoice/' + id)
  }
  function createActivityBooking(details) {
    const record = { ...details, userName: user.name }
    setActivityBookings((current) => [record, ...current])
    setActiveId(record.id)
    navigate(`activity-confirmation/${record.id}`)
  }
  function cancelActivityBooking(id) {
    if (window.confirm(`Cancel experience ${id}?`)) {
      setActivityBookings((current) => current.map((booking) => booking.id === id ? { ...booking, status: 'Cancelled' } : booking))
      setToast('Experience booking cancelled.')
    }
  }
  function createFoodOrder(order) {
    setFoodOrders((current) => [order, ...current])
  }
  function recordPayment(payment) {
    setPayments((current) => [payment, ...current])
    setToast(payment.status === 'Simulated decline' ? 'Decline result simulated. No payment was attempted.' : payment.status === 'Pay at hotel' ? 'Marked to pay at the hotel. No payment was taken.' : 'Success result simulated. No payment was processed.')
  }
  function updateRoomStatus(roomId, status) {
    setRoomStatus((current) => ({ ...current, [roomId]: status }))
  }
  function updateRoomRate(roomId, value) {
    const rate = Number(value)
    if (Number.isFinite(rate) && rate > 0) setRoomRates((current) => ({ ...current, [roomId]: rate }))
  }
  function updateRoomInventory(roomId, value) {
    const count = Number(value)
    if (Number.isInteger(count) && count >= 0) setRoomInventory((current) => ({ ...current, [roomId]: count }))
  }
  async function downloadInvoice(booking, combined = {}) {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    doc.setTextColor(25, 60, 50)
    doc.setFont('times', 'bold')
    doc.setFontSize(23)
    doc.text('NAMMA STAY', 20, 23)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text('JAIPUR  |  RAJASTHAN', 20, 30)
    if (booking.activityId) {
      doc.setFontSize(20)
      doc.text('Experience invoice', 20, 47)
      doc.setFontSize(11)
      doc.text(`Reference: ${booking.id}`, 20, 61)
      doc.text(`Guest: ${booking.userName || user?.name || 'Guest'}`, 20, 69)
      doc.text(`Experience: ${booking.activityName}`, 20, 77)
      doc.text(`Date and time: ${formatDate(booking.date)} at ${booking.time}`, 20, 85)
      doc.text(`Participants: ${booking.participants}`, 20, 93)
      doc.text(`Total: ${money(booking.amount)}`, 20, 108)
      doc.text(`Status: ${booking.safetyStatus || booking.status}`, 20, 117)
      doc.setFontSize(9)
      doc.text('Payment is simulated only. No amount has been charged.', 20, 275)
      doc.save(`namma-stay-experience-${booking.id}.pdf`)
      return
    }
    const quote = booking.quote || quoteBooking(booking)
    const room = roomFor(booking.roomId)
    doc.setFontSize(20)
    doc.text(combined.linkedActivities || combined.linkedFood ? 'Combined stay statement' : 'Stay invoice', 20, 47)
    doc.setFontSize(11)
    doc.text(`Booking ID: ${booking.id}`, 20, 60)
    doc.text(`Guest: ${booking.name}`, 20, 68)
    doc.text(`Email: ${booking.email}`, 20, 76)
    doc.text(`Stay: ${formatDate(booking.checkIn)} to ${formatDate(booking.checkOut)} (${quote.nights} nights)`, 20, 84)
    doc.text(`Room: ${room.shortName} | ${booking.guests} guests | ${booking.rooms} room(s)`, 20, 92)
    let y = 110
    const line = (label, amount) => { doc.text(String(label).slice(0, 76), 20, y); doc.text(money(amount), 190, y, { align: 'right' }); y += 9 }
    line('Hotel stay with room services and GST', quote.total)
    for (const activity of combined.linkedActivities || []) line(`${activity.activityName} · ${activity.participants} participants`, activity.amount)
    for (const order of combined.linkedFood || []) for (const item of order.items) line(`Room food · ${item.name} x ${item.quantity}`, item.total)
    doc.setDrawColor(180, 154, 100)
    doc.line(20, y + 1, 190, y + 1)
    doc.setFont('times', 'bold')
    doc.setFontSize(15)
    y += 12
    doc.text('Total payable', 20, y)
    doc.text(money(combined.total ?? quote.total), 190, y, { align: 'right' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text('Demonstration invoice. No payment has been collected.', 20, 275)
    doc.save(`namma-stay-invoice-${booking.id}.pdf`)
  }

  const hotelBooking = bookings.find((booking) => booking.id === activeId)
  const activityBooking = activityBookings.find((booking) => booking.id === activeId)
  const authRoute = ['login', 'register', 'forgot'].includes(page)
  let content
  if (page === 'login' || page === 'register' || page === 'forgot') {
    const mode = page === 'login' ? 'login' : page
    content = <AuthPage mode={mode} navigate={navigate} onLogin={handleLogin} onRegister={handleRegister} onReset={handlePasswordReset} notify={setToast} />
  } else if (page === 'rooms') content = <RoomsPage chooseRoom={chooseRoom} />
  else if (page === 'experiences') content = <ExperiencesPage activities={activities} initialCategory={['food', 'culture', 'wellness', 'travel'].includes(activeId) ? activeId : ''} onBook={(id) => navigate(`activity-booking/${id}`)} />
  else if (page === 'activity-booking') content = <ActivityBookingPage activity={activities.find((activity) => activity.id === activeId)} reservations={activityBookings} hotelBookings={bookings.filter((booking) => booking.userId === user?.id)} user={user} onConfirm={createActivityBooking} notify={setToast} />
  else if (page === 'activity-confirmation') content = <ActivityConfirmationPage booking={activityBooking} activity={activities.find((activity) => activity.id === activityBooking?.activityId)} onCancel={cancelActivityBooking} />
  else if (page === 'activity-invoice') content = <ActivityInvoicePage booking={activityBooking} activity={activities.find((activity) => activity.id === activityBooking?.activityId)} downloadInvoice={downloadInvoice} />
  else if (page === 'booking') content = <BookingPage key={`${selectedRoom}-${user?.id}`} initialRoom={selectedRoom} onComplete={createHotelBooking} notify={setToast} user={user} bookings={bookings} />
  else if (page === 'confirmation') content = <ConfirmationPage booking={hotelBooking} navigate={navigate} openInvoice={openHotelInvoice} />
  else if (page === 'portal') content = <CustomerDashboard user={user} bookings={bookings} activityBookings={activityBookings} foodOrders={foodOrders} payments={payments} navigate={navigate} openInvoice={openCombinedInvoice} openActivityInvoice={openActivityInvoice} onCancelActivity={cancelActivityBooking} />
  else if (page === 'profile') content = <ProfilePage user={user} onSave={saveProfile} />
  else if (page === 'food') content = <FoodOrderPage user={user} bookings={bookings} onOrder={createFoodOrder} notify={setToast} />
  else if (page === 'payment') content = <PaymentPage user={user} bookings={bookings} activityBookings={activityBookings} payments={payments} onPayment={recordPayment} />
  else if (page === 'dashboard') content = <DashboardPage bookings={bookings} inventory={roomInventory} onStatus={updateStatus} onCancel={cancelBooking} openInvoice={openHotelInvoice} />
  else if (page === 'admin' && activeId === 'experiences') content = <AdminExperiencePage activities={activities} reservations={activityBookings} onSave={setActivities} />
  else if (page === 'admin' && activeId === 'rooms') content = <AdminRoomPricing roomRates={roomRates} roomInventory={roomInventory} onRoomRate={updateRoomRate} onRoomInventory={updateRoomInventory} />
  else if (page === 'admin' && activeId === 'users') content = <AdminUsersPage users={users} />
  else if (page === 'admin') content = <AdminOverview users={users} bookings={bookings} activityBookings={activityBookings} activities={activities} roomStatus={roomStatus} onRoomStatus={updateRoomStatus} navigate={navigate} />
  else if (page === 'invoice') content = <InvoicePage booking={hotelBooking} downloadInvoice={downloadInvoice} />
  else if (page === 'combined-invoice') content = <CombinedInvoicePage booking={hotelBooking} activityBookings={activityBookings} foodOrders={foodOrders} downloadInvoice={downloadInvoice} />
  else if (page === 'about') content = <AboutPage navigate={navigate} />
  else if (page === 'contact') content = <ContactPage notify={setToast} />
  else content = <HomePage navigate={navigate} chooseRoom={chooseRoom} />

  if (!authReady) return <main className="auth-loading"><span className="brand-mark">N</span><strong>NAMMA STAY</strong><small>Preparing your stay…</small></main>
  return <>{!authRoute && <Header page={page} user={user} navigate={navigate} onLogout={handleLogout} />}{content}{!authRoute && <Footer />}{toast && <div className="toast-message" role="status"><CircleCheck size={18} />{toast}<button aria-label="Dismiss message" onClick={() => setToast('')}><X size={15} /></button></div>}</>
}

export default App