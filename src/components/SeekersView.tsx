import { Star, MapPin, X, MessageCircle, ChevronLeft, ChevronRight, Users, Eye, EyeOff, Navigation, Compass } from 'lucide-react';
import { useState } from 'react';
import { Seeker } from '../types';

const LOCATION_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'Sandton': { lat: -26.1076, lng: 28.0567 },
  'Johannesburg': { lat: -26.2041, lng: 28.0473 },
  'Pretoria': { lat: -25.7479, lng: 28.2293 },
  'Centurion': { lat: -25.8640, lng: 28.1880 },
  'Midrand': { lat: -25.9984, lng: 28.1260 },
  'Randburg': { lat: -26.0936, lng: 27.9830 },
  'Soweto': { lat: -26.2678, lng: 27.8585 },
  'Roodepoort': { lat: -26.1625, lng: 27.8725 },
  'Cape Town': { lat: -33.9249, lng: 18.4241 },
  'Stellenbosch': { lat: -33.9321, lng: 18.8602 },
  'Bellville': { lat: -33.8943, lng: 18.6294 },
  'Somerset West': { lat: -34.0757, lng: 18.8433 },
  'George': { lat: -33.9608, lng: 22.4508 },
  'Knysna': { lat: -34.0363, lng: 23.0471 },
  'Paarl': { lat: -33.7243, lng: 18.9558 },
  'Camps Bay': { lat: -33.9515, lng: 18.3789 },
  'Durban': { lat: -29.8587, lng: 31.0218 },
  'Umhlanga': { lat: -29.7251, lng: 31.0845 },
  'Pinetown': { lat: -29.8167, lng: 30.8500 },
  'Pietermaritzburg': { lat: -29.6006, lng: 30.3794 },
  'Ballito': { lat: -29.5393, lng: 31.2144 },
  'Chatsworth': { lat: -29.9142, lng: 30.8976 },
};

const PROVINCES = [
  'All',
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape'
];

const SOUTH_AFRICAN_CITIES = [
  'Sandton',
  'Johannesburg',
  'Pretoria',
  'Centurion',
  'Midrand',
  'Randburg',
  'Cape Town',
  'Stellenbosch',
  'Bellville',
  'Somerset West',
  'Durban',
  'Umhlanga',
  'Pinetown'
];

function findCoordinates(locationName: string) {
  const norm = locationName.toLowerCase();
  for (const [key, coords] of Object.entries(LOCATION_COORDINATES)) {
    if (norm.includes(key.toLowerCase())) {
      return coords;
    }
  }
  return null;
}

function getDistance(loc1: string, loc2: string): number | null {
  const c1 = findCoordinates(loc1);
  const c2 = findCoordinates(loc2);
  if (!c1 || !c2) return null;
  
  const R = 6371; // km
  const dLat = (c2.lat - c1.lat) * Math.PI / 180;
  const dLon = (c2.lng - c1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(c1.lat * Math.PI / 180) * Math.cos(c2.lat * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return Math.round(R * c);
}

function findProvinceOfLocation(city: string): string {
  const c = city.toLowerCase();
  if (['sandton', 'johannesburg', 'randburg', 'midrand', 'pretoria', 'centurion', 'soweto', 'rodepoort'].some(x => c.includes(x))) {
    return 'Gauteng';
  }
  if (['cape town', 'stellenbosch', 'bellville', 'somerset west', 'george', 'knysna', 'paarl', 'camps bay'].some(x => c.includes(x))) {
    return 'Western Cape';
  }
  if (['durban', 'umhlanga', 'pinetown', 'pietermaritzburg', 'ballito', 'chatsworth'].some(x => c.includes(x))) {
    return 'KwaZulu-Natal';
  }
  return '';
}

export function SeekersView({ searchQuery = '', seekers }: { searchQuery?: string; seekers: Seeker[] }) {
  const [selectedSeeker, setSelectedSeeker] = useState<Seeker | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Provinces & Nearby Location Filters
  const [selectedProvince, setSelectedProvince] = useState<string>('All');
  const [selectedHustleType, setSelectedHustleType] = useState<string>('All');
  const [nearbyMode, setNearbyMode] = useState<boolean>(false);
  const [myLocation, setMyLocation] = useState<string>('Sandton');
  const [radius, setRadius] = useState<number>(25);
  const [showProvinceFilter, setShowProvinceFilter] = useState<boolean>(true);

  const filteredSeekers = seekers.filter(seeker => {
    const matchesSearch = searchQuery === '' || 
      seeker.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      seeker.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      seeker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      seeker.role.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesProvince = nearbyMode || selectedProvince === 'All' || seeker.province.toLowerCase() === selectedProvince.toLowerCase();

    const matchesHustle = selectedHustleType === 'All' || seeker.employmentStatus === selectedHustleType;

    if (nearbyMode) {
      const dist = getDistance(myLocation, seeker.location);
      if (dist === null) {
        return matchesSearch && matchesHustle && (seeker.province.toLowerCase() === findProvinceOfLocation(myLocation).toLowerCase());
      }
      return matchesSearch && matchesHustle && dist <= radius;
    }

    return matchesSearch && matchesProvince && matchesHustle;
  });

  const seekersWithDistance = filteredSeekers.map(seeker => {
    const dist = getDistance(myLocation, seeker.location);
    return { ...seeker, distance: dist };
  });

  const sortedSeekers = nearbyMode 
    ? [...seekersWithDistance].sort((a, b) => {
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      })
    : seekersWithDistance;

  const groupedSeekers = sortedSeekers.reduce((acc, seeker) => {
    if (!acc[seeker.province]) acc[seeker.province] = [];
    acc[seeker.province].push(seeker);
    return acc;
  }, {} as Record<string, typeof seekersWithDistance[0][]>);

  const seekerImages = selectedSeeker?.images && selectedSeeker.images.length > 0 
    ? selectedSeeker.images 
    : [selectedSeeker?.image || ''];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % seekerImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + seekerImages.length) % seekerImages.length);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Province and Nearby Search Control Center */}
      <div className="bg-zinc-800/40 border border-zinc-700/50 backdrop-blur-md rounded-3xl p-6 space-y-6 shadow-xl">
        <div className="space-y-2">
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Compass size={14} className="text-indigo-400" />
              Filter by Province
            </label>
            <button
              onClick={() => setShowProvinceFilter(!showProvinceFilter)}
              className="text-xs font-bold text-slate-400 hover:text-indigo-400 transition-all bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-700/60 hover:border-zinc-600 px-3 py-1 rounded-full flex items-center gap-1.5 cursor-pointer shadow-sm"
              title={showProvinceFilter ? "Hide province filters" : "Show province filters"}
            >
              {showProvinceFilter ? (
                <>
                  <EyeOff size={12} className="text-slate-400" />
                  <span>Hide Filters</span>
                </>
              ) : (
                <>
                  <Eye size={12} className="text-slate-400" />
                  <span>Show Filters</span>
                </>
              )}
            </button>
          </div>
          {showProvinceFilter && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x animate-in fade-in slide-in-from-top-1 duration-200">
              {PROVINCES.map((prov) => {
                const isActive = !nearbyMode && selectedProvince === prov;
                return (
                  <button
                    key={prov}
                    onClick={() => {
                      setSelectedProvince(prov);
                      setNearbyMode(false);
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 snap-start cursor-pointer border ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/10'
                        : 'bg-zinc-900/60 text-slate-300 border-zinc-700/60 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    {prov === 'All' ? '🇿🇦 All South Africa' : prov}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Hustle Intent Filter */}
        <div className="space-y-2 pt-4 border-t border-zinc-700/50">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Users size={14} className="text-indigo-400" />
            Filter by Hustle Goal / Employment Status
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
            {[
              { id: 'All', label: '✨ All Seekers' },
              { id: 'moonlighter', label: '🌙 Side Hustlers (Employed looking for Extra Cash)' },
              { id: 'freelancer', label: '💼 Full-Time Freelancers' },
              { id: 'student', label: '🎓 Students' }
            ].map((typeOption) => {
              const isActive = selectedHustleType === typeOption.id;
              return (
                <button
                  key={typeOption.id}
                  onClick={() => setSelectedHustleType(typeOption.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 snap-start cursor-pointer border ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/10'
                      : 'bg-zinc-900/60 text-slate-300 border-zinc-700/60 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  {typeOption.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed italic">
            💡 <b>Did you know?</b> Many seekers are full-time employed workers (IT specialists, designers, teachers) using TimeGiG during evenings and weekends to earn extra cash!
          </p>
        </div>

        <div className="pt-4 border-t border-zinc-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setNearbyMode(!nearbyMode);
              }}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all border ${
                nearbyMode
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                  : 'bg-zinc-900/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-800'
              }`}
              title="Toggle nearby location search"
            >
              <Navigation size={18} className={nearbyMode ? 'animate-pulse' : ''} />
            </button>
            <div>
              <h3 className="text-sm font-bold text-slate-200">Search Locations Nearby</h3>
              <p className="text-xs text-slate-400">
                {nearbyMode 
                  ? `Finding matches within ${radius}km of ${myLocation}` 
                  : 'Enable nearby mode to filter by distance'}
              </p>
            </div>
          </div>

          {nearbyMode && (
            <div className="flex flex-wrap items-center gap-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">My Base Location</label>
                <select
                  value={myLocation}
                  onChange={(e) => setMyLocation(e.target.value)}
                  className="bg-zinc-900 border border-zinc-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  {SOUTH_AFRICAN_CITIES.map(city => (
                    <option key={city} value={city}>{city} ({findProvinceOfLocation(city)})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Search Radius</label>
                <div className="flex gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-700">
                  {[10, 25, 50, 100].map((r) => (
                    <button
                      key={r}
                      onClick={() => setRadius(r)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        radius === r
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {r}km
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {sortedSeekers.length === 0 ? (
        <div className="text-center py-12 text-slate-500">No results found for your search criteria</div>
      ) : nearbyMode ? (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-700 pb-2">
            <MapPin size={16} className="text-indigo-400 animate-pulse" />
            Seekers near {myLocation} (Within {radius}km)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-6">
            {sortedSeekers.map((seeker) => (
              <div key={seeker.id} className="flex flex-col cursor-pointer group relative" onClick={() => { setSelectedSeeker(seeker); setCurrentImageIndex(0); }}>
                <div className="aspect-square bg-zinc-800 rounded-lg relative flex items-center justify-center text-5xl font-bold text-slate-400 mb-2 overflow-hidden shadow-md border border-zinc-700">
                  <img src={seeker.image} alt={seeker.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors z-10"></div>
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-zinc-900/90 border border-zinc-700 px-1.5 py-0.5 rounded text-xs font-bold text-amber-400 shadow-sm z-20">
                    <Star size={12} className="fill-amber-400 text-amber-400" /> {seeker.rating}
                  </div>
                  {seeker.distance !== null && (
                    <div className="absolute top-2 right-2 px-2 py-0.5 bg-indigo-600 text-white rounded-md text-[9px] font-bold shadow-md flex items-center gap-1 z-20">
                      <MapPin size={8} />
                      <span>{seeker.distance} km</span>
                    </div>
                  )}
                </div>
                <span className="font-bold text-slate-100 leading-tight">{seeker.rate}</span>
                <span className="text-slate-200 text-sm leading-tight mt-1 line-clamp-2">{seeker.role}</span>
                {seeker.employmentStatus === 'moonlighter' && (
                  <span className="mt-1 self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                    🌙 Extra Cash / Moonlighter
                  </span>
                )}
                {seeker.employmentStatus === 'student' && (
                  <span className="mt-1 self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20 uppercase tracking-wider">
                    🎓 Student Hustler
                  </span>
                )}
                {seeker.employmentStatus === 'freelancer' && (
                  <span className="mt-1 self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 uppercase tracking-wider">
                    💼 Pro Freelancer
                  </span>
                )}
                <span className="text-indigo-400 text-[11px] mt-0.5 font-bold flex items-center gap-1">
                  <MapPin size={10} /> {seeker.location}
                </span>
                <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                  <div className="flex items-center gap-1">
                    <Users size={10} className="text-slate-500" />
                    <span>{seeker.interested || 0} interested</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye size={10} className="text-slate-500" />
                    <span>{seeker.viewers || 0} views</span>
                  </div>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    (window as any).viewProfile?.({
                      ...seeker,
                      avatar: seeker.image,
                      images: seeker.images || [seeker.image],
                      joinedDate: 'Early 2024',
                      privacy: 'public'
                    });
                  }}
                  className="text-slate-400 text-xs mt-1 truncate hover:text-indigo-400 transition-colors text-left"
                >
                  {seeker.name} • {seeker.reviews} reviews
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        Object.entries(groupedSeekers).map(([province, locationSeekers]) => (
          <div key={province} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-700 pb-2">
              <MapPin size={16} className="text-indigo-400" />
              {province}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-6">
              {locationSeekers.map((seeker) => (
                <div key={seeker.id} className="flex flex-col cursor-pointer group" onClick={() => { setSelectedSeeker(seeker); setCurrentImageIndex(0); }}>
                  <div className="aspect-square bg-zinc-800 rounded-lg relative flex items-center justify-center text-5xl font-bold text-slate-400 mb-2 overflow-hidden shadow-md border border-zinc-700">
                    <img src={seeker.image} alt={seeker.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors z-10"></div>
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-zinc-900/90 border border-zinc-700 px-1.5 py-0.5 rounded text-xs font-bold text-amber-400 shadow-sm z-20">
                      <Star size={12} className="fill-amber-400 text-amber-400" /> {seeker.rating}
                    </div>
                    {seeker.distance !== null && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-zinc-700/80 text-slate-300 rounded-md text-[9px] font-bold shadow-sm flex items-center gap-1 z-20">
                        <MapPin size={8} />
                        <span>{seeker.distance} km</span>
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-slate-100 leading-tight">{seeker.rate}</span>
                  <span className="text-slate-200 text-sm leading-tight mt-1 line-clamp-2">{seeker.role}</span>
                  {seeker.employmentStatus === 'moonlighter' && (
                    <span className="mt-1 self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                      🌙 Extra Cash / Moonlighter
                    </span>
                  )}
                  {seeker.employmentStatus === 'student' && (
                    <span className="mt-1 self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20 uppercase tracking-wider">
                      🎓 Student Hustler
                    </span>
                  )}
                  {seeker.employmentStatus === 'freelancer' && (
                    <span className="mt-1 self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 uppercase tracking-wider">
                      💼 Pro Freelancer
                    </span>
                  )}
                  <span className="text-indigo-400 text-[11px] mt-0.5 font-bold flex items-center gap-1">
                    <MapPin size={10} /> {seeker.location}
                  </span>
                  <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                    <div className="flex items-center gap-1">
                      <Users size={10} className="text-slate-500" />
                      <span>{seeker.interested || 0} interested</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye size={10} className="text-slate-500" />
                      <span>{seeker.viewers || 0} views</span>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      (window as any).viewProfile?.({
                        ...seeker,
                        avatar: seeker.image,
                        images: seeker.images || [seeker.image],
                        joinedDate: 'Early 2024',
                        privacy: 'public'
                      });
                    }}
                    className="text-slate-400 text-xs mt-1 truncate hover:text-indigo-400 transition-colors text-left"
                  >
                    {seeker.name} • {seeker.reviews} reviews
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {selectedSeeker && (
        <div className="fixed inset-0 bg-white z-[120] overflow-y-auto flex flex-col" onClick={() => setSelectedSeeker(null)}>
          <div className="bg-white w-full min-h-screen flex flex-col animate-in slide-in-from-bottom duration-300" onClick={e => e.stopPropagation()}>
            <div className="relative h-64 sm:h-[400px] bg-slate-200 shrink-0">
               <img src={seekerImages[currentImageIndex]} alt={selectedSeeker.name} className="w-full h-full object-cover" />
               
               {seekerImages.length > 1 && (
                 <>
                   <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors z-10">
                     <ChevronLeft size={24} />
                   </button>
                   <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors z-10">
                     <ChevronRight size={24} />
                   </button>
                   <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                     {seekerImages.map((_, i) => (
                       <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === currentImageIndex ? 'bg-white w-4' : 'bg-white/50'}`} />
                     ))}
                   </div>
                 </>
               )}

               <button onClick={() => setSelectedSeeker(null)} className="absolute top-6 right-6 p-2.5 bg-slate-900/60 text-white rounded-full hover:bg-slate-950 transition-colors z-20 shadow-lg">
                 <X size={24} />
               </button>
            </div>
            <div className="max-w-3xl mx-auto w-full p-6 md:p-12 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                <button 
                  onClick={() => {
                    (window as any).viewProfile?.({
                      ...selectedSeeker,
                      avatar: selectedSeeker.image,
                      images: selectedSeeker.images || [selectedSeeker.image],
                      joinedDate: 'Early 2024',
                      privacy: 'public'
                    });
                  }}
                  className="text-2xl font-bold text-slate-800 hover:text-indigo-600 transition-colors"
                >
                  {selectedSeeker.name}
                </button>
                <span className="text-slate-900 font-bold text-xl font-mono">{selectedSeeker.rate}</span>
              </div>
              <p className="text-indigo-600 font-medium mb-4">{selectedSeeker.role}</p>
              
              {selectedSeeker.employmentStatus === 'moonlighter' && (
                <div className="mb-4 p-3.5 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-3">
                  <span className="text-lg mt-0.5">🌙</span>
                  <div>
                    <p className="text-xs font-bold text-indigo-950 uppercase tracking-wide">Employed Moonlighter</p>
                    <p className="text-[11px] text-indigo-700 leading-relaxed mt-0.5">This seeker is currently employed full-time and is offering services after-hours or on weekends to earn extra cash.</p>
                  </div>
                </div>
              )}
              {selectedSeeker.employmentStatus === 'student' && (
                <div className="mb-4 p-3.5 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
                  <span className="text-lg mt-0.5">🎓</span>
                  <div>
                    <p className="text-xs font-bold text-amber-950 uppercase tracking-wide">Student Hustler</p>
                    <p className="text-[11px] text-amber-700 leading-relaxed mt-0.5">This seeker is a student earning extra cash around their study schedule.</p>
                  </div>
                </div>
              )}
              {selectedSeeker.employmentStatus === 'freelancer' && (
                <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-3">
                  <span className="text-lg mt-0.5">💼</span>
                  <div>
                    <p className="text-xs font-bold text-emerald-950 uppercase tracking-wide">Full-Time Freelancer</p>
                    <p className="text-[11px] text-emerald-700 leading-relaxed mt-0.5">This seeker is a professional independent contractor open to temporary or long-term gigs.</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                <div className="flex items-center gap-1">
                  <Star size={16} className="fill-amber-400 text-amber-400" />
                  <span className="font-bold text-slate-700">{selectedSeeker.rating}</span>
                  <span>({selectedSeeker.reviews} reviews)</span>
                </div>
                <div className="flex items-center gap-1.5"><MapPin size={16} /> {selectedSeeker.location}, {selectedSeeker.province}</div>
              </div>

              <p className="text-slate-600 text-sm mb-6 leading-relaxed whitespace-pre-wrap">{selectedSeeker.bio}</p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-2 text-indigo-600 mb-1">
                    <Users size={18} />
                    <span className="text-xl font-bold font-mono">{selectedSeeker.interested || 0}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interested</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-2 text-indigo-600 mb-1">
                    <Eye size={18} />
                    <span className="text-xl font-bold font-mono">{selectedSeeker.viewers || 0}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Viewers</span>
                </div>
              </div>

              </div>

              <button 
                onClick={() => {
                  (window as any).startChat?.(
                    selectedSeeker.name, 
                    selectedSeeker.image, 
                    `Hi ${selectedSeeker.name.split(' ')[0]}! I'm interested in hiring you for your ${selectedSeeker.role} services.`
                  );
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-md"
              >
                <MessageCircle size={18} /> Hire {selectedSeeker.name.split(' ')[0]}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
