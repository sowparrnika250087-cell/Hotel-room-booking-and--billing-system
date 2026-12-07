export const HOTEL = {
  name: 'The Gulmohar',
  location: 'Jaipur, Rajasthan',
  phone: '+91 141 555 0184',
  email: 'stay@thegulmohar.example',
  address: '18 Amer Road, Jaipur, Rajasthan 302002',
  taxRate: 0.05,
  inventory: { standard: 18, deluxe: 12, suite: 6 },
}

export const ROOMS = [
  {
    id: 'standard',
    name: 'Courtyard Room',
    shortName: 'Standard Room',
    price: 4500,
    guests: 2,
    size: '32 m²',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    description: 'A calm, light-filled room with hand-block-printed textiles and views of the leafy inner courtyard.',
    features: ['King bed', 'Walk-in shower', 'Courtyard view', 'Complimentary Wi-Fi'],
  },
  {
    id: 'deluxe',
    name: 'Haveli Deluxe',
    shortName: 'Deluxe Room',
    price: 7200,
    guests: 3,
    size: '46 m²',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    description: 'A spacious haveli-inspired room with carved details, a private jharokha, and thoughtful comforts.',
    features: ['King bed + daybed', 'Private jharokha', 'City view', 'Tea service'],
  },
  {
    id: 'suite',
    name: 'Maharani Suite',
    shortName: 'Suite',
    price: 12500,
    guests: 4,
    size: '74 m²',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85',
    description: 'A generous suite with a separate sitting room, hand-painted accents, and a private terrace.',
    features: ['Separate sitting room', 'Soaking tub', 'Private terrace', 'Evening turndown'],
  },
]

export const SEASONS = {
  peak: {
    label: 'Winter season',
    multiplier: 1.3,
    ranges: [{ start: '10-01', end: '12-31' }, { start: '01-01', end: '03-31' }],
  },
  off: {
    label: 'Summer season',
    multiplier: 0.85,
    ranges: [{ start: '04-01', end: '06-30' }],
  },
  normal: { label: 'Monsoon season', multiplier: 1, ranges: [{ start: '07-01', end: '09-30' }] },
}

export const SERVICES = [
  { id: 'breakfast', name: 'Breakfast', detail: 'Jaipur breakfast buffet', price: 650, unit: 'guest / night', multiplier: 'guestNight' },
  { id: 'lunch', name: 'Lunch', detail: 'Seasonal Rajasthani thali', price: 950, unit: 'guest / night', multiplier: 'guestNight' },
  { id: 'dinner', name: 'Dinner', detail: 'Rajasthani tasting menu', price: 1450, unit: 'guest / night', multiplier: 'guestNight' },
  { id: 'laundry', name: 'Laundry', detail: 'Wash, press & return', price: 300, unit: 'bag', multiplier: 'quantity' },
  { id: 'airport', name: 'Airport pickup', detail: 'Private one-way transfer', price: 1800, unit: 'ride', multiplier: 'quantity' },
  { id: 'extraBed', name: 'Extra bed', detail: 'Rollaway bed with premium linen', price: 1200, unit: 'bed / night', multiplier: 'roomNight' },
  { id: 'spa', name: 'Spa ritual', detail: '60-minute Ayurvedic treatment', price: 2800, unit: 'guest', multiplier: 'guest' },
]

export const MONEY = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })