const categories = [
  {
    id: 'girls',
    name: 'Girls',
    emoji: '👧',
    description: 'Beautiful dresses, frocks & more for your little princess',
    image: 'https://images.unsplash.com/photo-1621452773781-0f992fd1f479?w=600&h=700&fit=crop',
    color: '#FFF0F7',
    accentColor: '#F72585'
  },
  {
    id: 'boys',
    name: 'Boys',
    emoji: '👦',
    description: 'Stylish shirts, sets & cool outfits for your little champ',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&h=700&fit=crop',
    color: '#EEF5FF',
    accentColor: '#1239B8'
  },
  {
    id: 'baby',
    name: 'Baby',
    emoji: '👶',
    description: 'Soft, comfortable & adorable outfits for your little bundle of joy',
    image: 'https://images.unsplash.com/photo-1522771930-78124ab2dfcb?w=600&h=700&fit=crop',
    color: '#FFF9DD',
    accentColor: '#FFC928'
  }
];

const ageGroups = [
  { id: '0-2', label: '0–2 Years', emoji: '🍼', description: 'Newborn & Infant', color: '#FFF9DD' },
  { id: '2-5', label: '2–5 Years', emoji: '🧸', description: 'Toddler', color: '#FFF0F7' },
  { id: '5-8', label: '5–8 Years', emoji: '🎨', description: 'Little Kids', color: '#EEF5FF' },
  { id: '8-12', label: '8–12 Years', emoji: '⚽', description: 'Big Kids', color: '#FFF9DD' },
  { id: '12-15', label: '12–15 Years', emoji: '🎒', description: 'Pre-Teen', color: '#FFF0F7' }
];

const occasions = [
  { id: 'birthday', name: 'Birthday Party', emoji: '🎂', image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&h=400&fit=crop' },
  { id: 'festive', name: 'Festive Wear', emoji: '🪔', image: 'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?w=400&h=400&fit=crop' },
  { id: 'wedding', name: 'Wedding Wear', emoji: '💕', image: 'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?w=400&h=400&fit=crop' },
  { id: 'casual', name: 'Casual Day', emoji: '☀️', image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=400&h=400&fit=crop' },
  { id: 'ethnic', name: 'Ethnic Wear', emoji: '✨', image: 'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?w=400&h=400&fit=crop' },
  { id: 'playtime', name: 'Playtime', emoji: '🧸', image: 'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=400&h=400&fit=crop' }
];

export { categories, ageGroups, occasions };
