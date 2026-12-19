import { CarouselSlide, PortfolioWork, PosterPattern, PosterSurface } from '../types/portfolio';

export const SURFACE_HEX: Record<PosterSurface, string> = {
  sodium: '#43B89E',
  ink: '#07090B',
  paper: '#E8F1F3',
  cobalt: '#2D6EC4',
  rose: '#1A5E63',
  emerald: '#2E9683',
  lavender: '#4C9AE6',
  coral: '#1F4B6E',
  mint: '#5EC7B4',
};

export const SURFACE_TEXT: Record<PosterSurface, string> = {
  sodium: '#07090B',
  ink: '#E8F1F3',
  paper: '#07090B',
  cobalt: '#E8F1F3',
  rose: '#E8F1F3',
  emerald: '#07090B',
  lavender: '#07090B',
  coral: '#E8F1F3',
  mint: '#07090B',
};

interface CarouselBlueprint {
  title: string;
  category: string;
  dateLabel: string;
  year: number;
  caption: string;
  tools: string[];
  primary: PosterSurface;
  secondary: PosterSurface;
  coverPattern: PosterPattern;
  coverImage?: string;
  coverStat?: string;
  slides: Array<{
    title: string;
    caption: string;
    kicker: string;
    imageUrl?: string;
    videoUrl?: string;
    stat?: string;
    bullets?: string[];
  }>;
}

const PATTERN_SEQUENCE: PosterPattern[] = [
  'grid-headline',
  'split-field',
  'index-table',
  'staircase',
  'concentric',
  'diagonal-bar',
  'dot-matrix',
  'rule-stack',
];

function buildCarouselSlides(
  id: string,
  bp: CarouselBlueprint,
  index: number
): CarouselSlide[] {
  return bp.slides.map((s, sIdx) => {
    const isCover = sIdx === 0;
    const isLast = sIdx === bp.slides.length - 1;
    const surface: PosterSurface = isCover
      ? bp.primary
      : isLast
        ? 'ink'
        : sIdx % 2 === 1
          ? 'paper'
          : bp.secondary;
    const accent: PosterSurface = isCover
      ? bp.secondary
      : isLast
        ? bp.primary
        : sIdx % 2 === 1
          ? bp.primary
          : 'ink';

    const pattern: PosterPattern = isCover
      ? bp.coverPattern
      : PATTERN_SEQUENCE[(index + sIdx * 2) % PATTERN_SEQUENCE.length];

    return {
      id: `${id}-s${sIdx + 1}`,
      title: s.title,
      caption: s.caption,
      imageUrl: s.imageUrl ?? (isCover ? bp.coverImage : undefined),
      videoUrl: s.videoUrl,
      surface,
      accent,
      pattern,
      kicker: s.kicker,
      displayStat: s.stat ?? (isCover ? bp.coverStat : undefined),
      bulletNotes: s.bullets,
    };
  });
}

const INDIVIDUAL_POSTS: PortfolioWork[] = [
  {
    id: 'ip-01',
    code: 'IP-01',
    kind: 'individual',
    title: 'Nakba 78 Years Commemoration',
    category: 'Campaign',
    year: 2026,
    dateLabel: 'May 2026',
    caption:
      'Humanitarian awareness poster marking 78 years since the Nakba in collaboration with Action for Humanity, pairing dramatic red display numerals with documentary portraiture.',
    tools: ['Photoshop'],
    palette: ['#9E1418', '#1F1B18', '#E8F1F3'],
    featured: true,
    slides: [
      {
        id: 'ip-01-s1',
        title: 'Nakba 78 Years Commemoration',
        caption: 'Commemorative campaign poster with Action for Humanity.',
        imageUrl: '/assets/aistudio/___________________________________..____________________________________________________________295e4904.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'rule-stack',
        kicker: 'Awareness Poster',
      },
    ],
  },
  {
    id: 'ip-02',
    code: 'IP-02',
    kind: 'individual',
    title: 'Morocco World Cup Tribute',
    category: 'Sports',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Motion tribute graphic celebrating Morocco’s World Cup campaign (“المغرب يودع كأس العالم برؤوس مرفوعة”) for Al Arab in UK, honoring the Atlas Lions with bold red and monochrome layering.',
    tools: ['After Effects', 'Photoshop'],
    palette: ['#8B1E24', '#0E1418', '#E8F1F3'],
    slides: [
      {
        id: 'ip-02-s1',
        title: 'Morocco World Cup Tribute',
        caption: 'Animated reel post honoring the Atlas Lions.',
        videoUrl: '/assets/aistudio/_________________________________________________________________________________________________0dd0269c.mp4',
        surface: 'ink',
        accent: 'cobalt',
        pattern: 'grid-headline',
        kicker: 'Motion Post',
      },
    ],
  },
  {
    id: 'ip-03',
    code: 'IP-03',
    kind: 'individual',
    title: 'Solidarity with Algeria Wildfires',
    category: 'News',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Tribute and condolence graphic expressing solidarity with Algeria following devastating wildfires, pairing dramatic night photography with restrained editorial copy.',
    tools: ['Photoshop'],
    palette: ['#141518', '#A62828', '#E8F1F3'],
    slides: [
      {
        id: 'ip-03-s1',
        title: 'Solidarity with Algeria Wildfires',
        caption: 'Editorial solidarity statement poster.',
        imageUrl: '/assets/aistudio/_______________________________________________________________________________________________6336a665.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'rule-stack',
        kicker: 'Solidarity Post',
      },
    ],
  },
  {
    id: 'ip-04',
    code: 'IP-04',
    kind: 'individual',
    title: 'Hijri New Year 1448 Poster',
    category: 'Campaign',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Atmospheric commemorative artwork marking Hijri New Year 1448 with desert caravan imagery, subtle calligraphic watermark texture, and layered slate-blue typography.',
    tools: ['Photoshop'],
    palette: ['#1F3448', '#B8A87A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-04-s1',
        title: 'Hijri New Year 1448 Poster',
        caption: 'Occasion artwork for Hijri New Year 1448.',
        imageUrl: '/assets/aistudio/_________________________________________________________________________________________________9cf25efc.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'concentric',
        kicker: 'Occasion Poster',
      },
    ],
  },
  {
    id: 'ip-05',
    code: 'IP-05',
    kind: 'individual',
    title: 'Day of Arafah Qurbani Appeal',
    category: 'Campaign',
    year: 2026,
    dateLabel: 'May 2026',
    caption:
      'Humanitarian charity campaign poster created with Action for Humanity encouraging Udhiyah donations ahead of the Day of Arafah with bold brush-stroke red callouts.',
    tools: ['Photoshop'],
    palette: ['#C8232C', '#3A3228', '#E8F1F3'],
    slides: [
      {
        id: 'ip-05-s1',
        title: 'Day of Arafah Qurbani Appeal',
        caption: 'Action for Humanity seasonal giving campaign poster.',
        imageUrl: '/assets/aistudio/_______________________________________________________________________________________________a7899f4f.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'rule-stack',
        kicker: 'Charity Campaign',
      },
    ],
  },
  {
    id: 'ip-06',
    code: 'IP-06',
    kind: 'individual',
    title: 'Al Arab in UK YouTube Channel Promo',
    category: 'Campaign',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Social promotion poster inviting audiences to subscribe to the official Al Arab in UK YouTube channel, highlighting extended coverage, special programs, podcasts, and livestreams.',
    tools: ['Photoshop'],
    palette: ['#101A26', '#C8A972', '#E8F1F3'],
    slides: [
      {
        id: 'ip-06-s1',
        title: 'Al Arab in UK YouTube Channel Promo',
        caption: 'YouTube channel subscribe campaign visual.',
        imageUrl: '/assets/aistudio/______________________.._________________________________________________________________________b71da528.jpg',
        surface: 'ink',
        accent: 'lavender',
        pattern: 'grid-headline',
        kicker: 'Channel Promo',
      },
    ],
  },
  {
    id: 'ip-07',
    code: 'IP-07',
    kind: 'individual',
    title: 'Day of Arafah Spiritual Poster',
    category: 'Campaign',
    year: 2026,
    dateLabel: 'May 2026',
    caption:
      'Reflective occasion graphic honoring the Day of Arafah (9 Dhul Hijjah 1447 / 26 May 2026) with blended Mount Arafah photography, layered calligraphy, and gold display lettering.',
    tools: ['Photoshop'],
    palette: ['#1E3E66', '#CBB17A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-07-s1',
        title: 'Day of Arafah Spiritual Poster',
        caption: 'Commemorative poster for 9 Dhul Hijjah 1447.',
        imageUrl: '/assets/aistudio/_____________..________________________________________________________________________________cf9567da.jpg',
        surface: 'cobalt',
        accent: 'paper',
        pattern: 'concentric',
        kicker: 'Occasion Artwork',
      },
    ],
  },
  {
    id: 'ip-08',
    code: 'IP-08',
    kind: 'individual',
    title: 'Arafah Humanitarian Relief Appeal',
    category: 'Campaign',
    year: 2026,
    dateLabel: 'May 2026',
    caption:
      'Donation callout poster for Action for Humanity on the Day of Arafah emphasizing direct food aid and community relief with high-contrast red paint-stroke framing.',
    tools: ['Photoshop'],
    palette: ['#B81D24', '#2F3629', '#E8F1F3'],
    slides: [
      {
        id: 'ip-08-s1',
        title: 'Arafah Humanitarian Relief Appeal',
        caption: 'Aid appeal poster created with Action for Humanity.',
        imageUrl: '/assets/aistudio/_________________________________________________________________________________________________0ecb327f.jpg',
        surface: 'ink',
        accent: 'emerald',
        pattern: 'rule-stack',
        kicker: 'Relief Appeal',
      },
    ],
  },
  {
    id: 'ip-09',
    code: 'IP-09',
    kind: 'individual',
    title: 'Eid Charity Qurbani Campaign',
    category: 'Campaign',
    year: 2026,
    dateLabel: 'May 2026',
    caption:
      'Emotional charity appeal poster created with Action for Humanity reminding audiences that Eid belongs to everyone and encouraging Qurbani donations for families in need.',
    tools: ['Photoshop'],
    palette: ['#B81D24', '#2A2622', '#E8F1F3'],
    slides: [
      {
        id: 'ip-09-s1',
        title: 'Eid Charity Qurbani Campaign',
        caption: 'Action for Humanity Eid giving campaign graphic.',
        imageUrl: '/assets/aistudio/_________________________________________________________________________________________________6c9dd0ca.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'rule-stack',
        kicker: 'Charity Appeal',
      },
    ],
  },
  {
    id: 'ip-10',
    code: 'IP-10',
    kind: 'individual',
    title: 'Post Your Vacancy Platform Promo',
    category: 'Campaign',
    year: 2026,
    dateLabel: '2026',
    caption:
      'UI showcase poster promoting the Al Arab in UK employer job board, presenting the submission interface on a lit laptop frame against a deep navy gradient.',
    tools: ['Photoshop', 'Figma'],
    palette: ['#0A1F3D', '#2D6EC4', '#E8F1F3'],
    slides: [
      {
        id: 'ip-10-s1',
        title: 'Post Your Vacancy Platform Promo',
        caption: 'Employer recruitment portal promotional poster.',
        imageUrl: '/assets/aistudio/_____________________________________________...______________________________________________e4f315eb.jpg',
        surface: 'cobalt',
        accent: 'lavender',
        pattern: 'grid-headline',
        kicker: 'Product Promo',
      },
    ],
  },
  {
    id: 'ip-11',
    code: 'IP-11',
    kind: 'individual',
    title: 'Southern England Water Crisis Data',
    category: 'Infographic',
    year: 2026,
    dateLabel: 'May 2026',
    caption:
      'Investigative data infographic summarizing water privatization fines, cryptosporidium contamination, service cuts, and YouGov polling showing 83% support for public ownership.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#0E1F2E', '#5FA2E8', '#E8F1F3'],
    slides: [
      {
        id: 'ip-11-s1',
        title: 'Southern England Water Crisis Data',
        caption: 'Data visualization covering water industry fines and public polling.',
        imageUrl: '/assets/aistudio/_______________________________________________________________________________________________3a438b8f.jpg',
        surface: 'ink',
        accent: 'lavender',
        pattern: 'index-table',
        kicker: 'Data Story',
      },
    ],
  },
  {
    id: 'ip-12',
    code: 'IP-12',
    kind: 'individual',
    title: 'Jeddah Stopover — Umrah Journey',
    category: 'Event',
    year: 2026,
    dateLabel: 'Oct 2026',
    caption:
      'Co-branded travel campaign with Sawa Travel showcasing the Jeddah final leg of the October Umrah journey, featuring arched photo frames, AD150 promo badge, and QR booking link.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#122742', '#D43F52', '#E8F1F3'],
    slides: [
      {
        id: 'ip-12-s1',
        title: 'Jeddah Stopover — Umrah Journey',
        caption: 'Sawa Travel & Al Arab in UK Jeddah itinerary poster.',
        imageUrl: '/assets/aistudio/_____________________________________________________________________________________________a2bfc7a8.jpg',
        surface: 'cobalt',
        accent: 'paper',
        pattern: 'grid-headline',
        kicker: 'Travel Campaign',
      },
    ],
  },
  {
    id: 'ip-13',
    code: 'IP-13',
    kind: 'individual',
    title: 'BA International Solicitors Hiring',
    category: 'Event',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Recruitment poster for BA International Solicitors in London seeking 2–3 qualified solicitors across civil litigation, family law, employment, and immigration.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#14151A', '#D6B86E', '#E8F1F3'],
    slides: [
      {
        id: 'ip-13-s1',
        title: 'BA International Solicitors Hiring',
        caption: 'Gold-on-charcoal recruitment poster for London law firm.',
        imageUrl: '/assets/aistudio/_____BA_International_Solicitors_______________________________________________BA_International__d6ce01c7.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'diagonal-bar',
        kicker: 'Recruitment',
      },
    ],
  },
  {
    id: 'ip-14',
    code: 'IP-14',
    kind: 'individual',
    title: '250K Instagram Milestone',
    category: 'Campaign',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Celebration post marking 250,000 Instagram followers for @alarabnuk with a dimensional phone profile showcase and floating depth-of-field social icons.',
    tools: ['Photoshop'],
    palette: ['#0C2340', '#D43F5E', '#E8F1F3'],
    slides: [
      {
        id: 'ip-14-s1',
        title: '250K Instagram Milestone',
        caption: 'Quarter-million followers celebration artwork.',
        imageUrl: '/assets/aistudio/___________________________________________________________250_______________________...________9662e3ea.jpg',
        surface: 'ink',
        accent: 'cobalt',
        pattern: 'dot-matrix',
        kicker: 'Milestone',
      },
    ],
  },
  {
    id: 'ip-15',
    code: 'IP-15',
    kind: 'individual',
    title: 'World Cup 2026 Match Schedule',
    category: 'Sports',
    year: 2026,
    dateLabel: 'Jun 2026',
    caption:
      'Broadcast fixture card listing FIFA World Cup 2026 Group A matches (Mexico vs South Africa, South Korea vs Czechia) in London time with broadcast channels BeIN Sports & ITV.',
    tools: ['Photoshop'],
    palette: ['#0E223B', '#D4B57B', '#E8F1F3'],
    slides: [
      {
        id: 'ip-15-s1',
        title: 'World Cup 2026 Match Schedule',
        caption: 'Group A fixture card with London kick-off times.',
        imageUrl: '/assets/aistudio/_____________________________________________2026._______________________________________________f42916c8.jpg',
        surface: 'ink',
        accent: 'lavender',
        pattern: 'index-table',
        kicker: 'Match Schedule',
      },
    ],
  },
  {
    id: 'ip-16',
    code: 'IP-16',
    kind: 'individual',
    title: 'Nama Real Estate London Forum',
    category: 'Event',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Promotional event poster for the Nama Real Estate & Live Oman investment showcase at Knightsbridge, London, pairing deep emerald tones with warm gold typography.',
    tools: ['Photoshop'],
    palette: ['#16443F', '#C8A96A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-16-s1',
        title: 'Nama Real Estate London Forum',
        caption: 'Event flyer for Live Oman & Nama Real Estate in Knightsbridge.',
        imageUrl: '/assets/aistudio/_________________________________alnama_om_____________________________________________________16ee8fd0.jpg',
        surface: 'emerald',
        accent: 'paper',
        pattern: 'grid-headline',
        kicker: 'Event Poster',
      },
    ],
  },
  {
    id: 'ip-17',
    code: 'IP-17',
    kind: 'individual',
    title: 'Live Oman — Oud Night Schedule',
    category: 'Event',
    year: 2026,
    dateLabel: 'Oct 2026',
    caption:
      'Event poster for Saturday, 3 October 2026 at Live Oman London, highlighting the Adanté developer takeover and live Oud night with Nibras Almullahi.',
    tools: ['Photoshop'],
    palette: ['#183E36', '#98A488', '#E8F1F3'],
    slides: [
      {
        id: 'ip-17-s1',
        title: 'Live Oman — Oud Night Schedule',
        caption: 'Cultural program poster for Live Oman exhibition.',
        imageUrl: '/assets/aistudio/________________.._________________________________________________________________________..__e06d78a3.jpg',
        surface: 'emerald',
        accent: 'ink',
        pattern: 'grid-headline',
        kicker: 'Live Event',
      },
    ],
  },
  {
    id: 'ip-18',
    code: 'IP-18',
    kind: 'individual',
    title: 'Live Oman Exhibition — Final Day',
    category: 'Event',
    year: 2026,
    dateLabel: 'Oct 2026',
    caption:
      'Event schedule poster for the closing day of the Live Oman exhibition at 95 Oxford Street, London (Sunday, 4 October 2026), featuring developer takeover and closing timings.',
    tools: ['Photoshop'],
    palette: ['#2E3568', '#D8B36A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-18-s1',
        title: 'Live Oman Exhibition — Final Day',
        caption: 'Closing day lineup graphic for Live Oman London.',
        imageUrl: '/assets/aistudio/____________________________.._________________________________________________________________5030a623.jpg',
        surface: 'cobalt',
        accent: 'paper',
        pattern: 'grid-headline',
        kicker: 'Event Schedule',
      },
    ],
  },
  {
    id: 'ip-19',
    code: 'IP-19',
    kind: 'individual',
    title: 'UK Shattaf Finder App Feature',
    category: 'News',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Editorial community-tech graphic showcasing a new app mapping public bidet-spray (shattaf) locations across UK cities, combining a phone map mockup with clean directional cues.',
    tools: ['Photoshop', 'Figma'],
    palette: ['#0D2444', '#C4A55A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-19-s1',
        title: 'UK Shattaf Finder App Feature',
        caption: 'Community app spotlight visual.',
        imageUrl: '/assets/aistudio/_______________________________________________________________________________________________469164f1.jpg',
        surface: 'cobalt',
        accent: 'paper',
        pattern: 'split-field',
        kicker: 'Community Tech',
      },
    ],
  },
  {
    id: 'ip-20',
    code: 'IP-20',
    kind: 'individual',
    title: 'Hot Weather Safety Guide',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Four-step public safety infographic advising UK families on staying hydrated, dressing smartly, avoiding peak sun, and recognizing heat exhaustion, complete with NHS 111 / 999 guidance.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#C86428', '#2A1D17', '#E8F1F3'],
    slides: [
      {
        id: 'ip-20-s1',
        title: 'Hot Weather Safety Guide',
        caption: 'Public health infographic with NHS 111 / 999 emergency box.',
        imageUrl: '/assets/aistudio/_________________________________________________________________________________________________fc9e7f93.jpg',
        surface: 'ink',
        accent: 'sodium',
        pattern: 'rule-stack',
        kicker: 'Safety Guide',
      },
    ],
  },
  {
    id: 'ip-21',
    code: 'IP-21',
    kind: 'individual',
    title: '8 High-Paying UK Jobs Without a Degree',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Eight-card career guide infographic detailing salaries, open vacancies, and qualification routes for non-degree roles in the UK (source: The Sun), illustrated with clean 3D icons.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#1A2E42', '#BFA882', '#E8F1F3'],
    slides: [
      {
        id: 'ip-21-s1',
        title: '8 High-Paying UK Jobs Without a Degree',
        caption: 'Career guide infographic with average salaries and open roles.',
        imageUrl: '/assets/aistudio/________________________________.._______________________________________________________________bcd4aa36.jpg',
        surface: 'ink',
        accent: 'lavender',
        pattern: 'dot-matrix',
        kicker: 'Career Data',
      },
    ],
  },
  {
    id: 'ip-22',
    code: 'IP-22',
    kind: 'individual',
    title: 'Top 10 UK Citizenship Nationalities 2026',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Ranked chart poster showcasing the top ten nationalities granted British citizenship through mid-2026 based on UK Home Office data, paired with Westminster and passport imagery.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#132238', '#B82E3A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-22-s1',
        title: 'Top 10 UK Citizenship Nationalities 2026',
        caption: 'Home Office citizenship ranking visual.',
        imageUrl: '/assets/aistudio/_______________________.._____________________________________________________________.__________56d354ed.jpg',
        surface: 'paper',
        accent: 'cobalt',
        pattern: 'index-table',
        kicker: 'UK Statistics',
      },
    ],
  },
  {
    id: 'ip-23',
    code: 'IP-23',
    kind: 'individual',
    title: 'Arab Nationalities in the NHS',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Healthcare data graphic ranking eleven Arab nationalities supporting the British NHS across doctors, nursing, pharmacy, labs, and administration (source: NHS Million).',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#18426B', '#B84A4A', '#DCE6ED'],
    slides: [
      {
        id: 'ip-23-s1',
        title: 'Arab Nationalities in the NHS',
        caption: 'NHS Million ranked data poster.',
        imageUrl: '/assets/aistudio/______________________________________________________________________________________NHS________00b1c853.jpg',
        surface: 'paper',
        accent: 'cobalt',
        pattern: 'index-table',
        kicker: 'NHS Data',
      },
    ],
  },
  {
    id: 'ip-24',
    code: 'IP-24',
    kind: 'individual',
    title: 'Best & Worst UK Airports 2026',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Traveller satisfaction infographic ranking the five best and five worst UK airports for 2026 based on Which? survey data from 6,067 passengers.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#1A423A', '#6E2A32', '#E8F1F3'],
    slides: [
      {
        id: 'ip-24-s1',
        title: 'Best & Worst UK Airports 2026',
        caption: 'Comparative dual-column ranking based on Which? survey data.',
        imageUrl: '/assets/aistudio/___________________________________________Which_________________________________________________3e373575.jpg',
        surface: 'emerald',
        accent: 'cobalt',
        pattern: 'split-field',
        kicker: 'Which? Ranking',
      },
    ],
  },
  {
    id: 'ip-25',
    code: 'IP-25',
    kind: 'individual',
    title: 'Vaping on UK Public Transport Warning',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Public awareness poster explaining immediate removal, TfL fines, and legal rules regarding vaping on UK buses, trains, and stations, co-branded with BA International.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#1A2636', '#B3352D', '#E8F1F3'],
    slides: [
      {
        id: 'ip-25-s1',
        title: 'Vaping on UK Public Transport Warning',
        caption: 'Legal awareness poster on transit vaping rules.',
        imageUrl: '/assets/aistudio/_________________________________________________________________________________________________7056023e.jpg',
        surface: 'ink',
        accent: 'cobalt',
        pattern: 'rule-stack',
        kicker: 'Awareness Guide',
      },
    ],
  },
  {
    id: 'ip-26',
    code: 'IP-26',
    kind: 'individual',
    title: 'Isha Prayer Return Dates 2026',
    category: 'Infographic',
    year: 2026,
    dateLabel: 'Jul 2026',
    caption:
      'Clean tabular timetable listing approximate 2026 return dates for the Isha prayer mark across ten major UK cities from London to Aberdeen over a twilight skyline.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#0F213B', '#A89882', '#E8F1F3'],
    slides: [
      {
        id: 'ip-26-s1',
        title: 'Isha Prayer Return Dates 2026',
        caption: 'City-by-city UK prayer timetable graphic.',
        imageUrl: '/assets/aistudio/________________________________________________________________________________________________21cbf170.jpg',
        surface: 'ink',
        accent: 'cobalt',
        pattern: 'index-table',
        kicker: 'Timetable',
      },
    ],
  },
  {
    id: 'ip-27',
    code: 'IP-27',
    kind: 'individual',
    title: 'MP Sagal Abdiwali Profile Timeline',
    category: 'News',
    year: 2026,
    dateLabel: 'Oct 2026',
    caption:
      'Vertical biographical timeline tracing MP Sagal Abdiwali’s journey from Somalia and childhood in London to Camden Council leadership and historic election to UK Parliament.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#112233', '#B89D62', '#E8F1F3'],
    slides: [
      {
        id: 'ip-27-s1',
        title: 'MP Sagal Abdiwali Profile Timeline',
        caption: 'Biographical milestone graphic for MP Sagal Abdiwali.',
        imageUrl: '/assets/aistudio/_____________________________________________________________________________..__________________7c773615.jpg',
        surface: 'ink',
        accent: 'lavender',
        pattern: 'staircase',
        kicker: 'Profile Story',
      },
    ],
  },
  {
    id: 'ip-28',
    code: 'IP-28',
    kind: 'individual',
    title: 'Annual Umrah Historical Guide',
    category: 'Event',
    year: 2026,
    dateLabel: 'Oct 2026',
    caption:
      'Guide poster introducing the historical landmarks scheduled during the annual Al Arab in UK Umrah trip, combining mobile landing page previews with framed landmark photography.',
    tools: ['Photoshop', 'Figma'],
    palette: ['#1A2632', '#C5A25C', '#E8F1F3'],
    slides: [
      {
        id: 'ip-28-s1',
        title: 'Annual Umrah Historical Guide',
        caption: 'Travel guide announcement for the 2026 Umrah group.',
        imageUrl: '/assets/aistudio/___________________...___________________________________________________________________________b46dd2db.jpg',
        surface: 'ink',
        accent: 'paper',
        pattern: 'grid-headline',
        kicker: 'Travel Guide',
      },
    ],
  },
  {
    id: 'ip-29',
    code: 'IP-29',
    kind: 'individual',
    title: 'Top 10 Hardest UK Universities 2026',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Ranking poster covering the ten most competitive UK universities by UCAS entry standards from the Complete University Guide, paired with practical application guidance.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#0E2238', '#C9B38C', '#E8F1F3'],
    slides: [
      {
        id: 'ip-29-s1',
        title: 'Top 10 Hardest UK Universities 2026',
        caption: 'Ranked university admission guide for 2026.',
        imageUrl: '/assets/aistudio/_____________________________________________10___________________________________________2026___e8d794d7.jpg',
        surface: 'ink',
        accent: 'lavender',
        pattern: 'index-table',
        kicker: 'Education Data',
      },
    ],
  },
  {
    id: 'ip-30',
    code: 'IP-30',
    kind: 'individual',
    title: 'Niqash Podcast — Ep. 01 Thumbnail',
    category: 'Podcast',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Widescreen YouTube episode thumbnail for the Al Arab in UK “Niqash” podcast featuring an interview with MP Alex Ballinger on why Britain needs immigrants.',
    tools: ['Photoshop'],
    palette: ['#182927', '#9EB08A', '#E8F1F3'],
    slides: [
      {
        id: 'ip-30-s1',
        title: 'Niqash Podcast — Ep. 01 Thumbnail',
        caption: '16:9 YouTube thumbnail for Episode 1 with MP Alex Ballinger.',
        imageUrl: '/assets/aistudio/maxresdefault__2__dca8b600.jpg',
        fit: 'contain',
        surface: 'ink',
        accent: 'emerald',
        pattern: 'split-field',
        kicker: 'Podcast Thumbnail',
      },
    ],
  },
  {
    id: 'ip-31',
    code: 'IP-31',
    kind: 'individual',
    title: 'UK Media Coverage Comparison',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Side-by-side statistical comparison poster analyzing differences in British broadcast airtime, framing language, and victim reporting between attacks in Golders Green and Edinburgh (CfMM data).',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#1C2B3A', '#7A2022', '#DCE0DC'],
    slides: [
      {
        id: 'ip-31-s1',
        title: 'UK Media Coverage Comparison',
        caption: 'CfMM comparative infographic on British media reporting.',
        imageUrl: '/assets/aistudio/________________.._______CfMM____________________________________________________________________00dc1e72.jpg',
        surface: 'paper',
        accent: 'ink',
        pattern: 'split-field',
        kicker: 'CfMM Report',
      },
    ],
  },
  {
    id: 'ip-32',
    code: 'IP-32',
    kind: 'individual',
    title: '7 Affordable UK Coastal Hotels',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Travel roundup poster highlighting seven British seaside hotels under £50 per person, featuring hotel photography cards, locations, and per-room pricing from The Sun.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#2E3B4A', '#C8B99E', '#E8F1F3'],
    slides: [
      {
        id: 'ip-32-s1',
        title: '7 Affordable UK Coastal Hotels',
        caption: 'Budget summer seaside hotel guide across England, Scotland, and Wales.',
        imageUrl: '/assets/aistudio/_____________________________________________________________________________________..__________f8659bba.jpg',
        surface: 'paper',
        accent: 'cobalt',
        pattern: 'index-table',
        kicker: 'Travel Guide',
      },
    ],
  },
  {
    id: 'ip-33',
    code: 'IP-33',
    kind: 'individual',
    title: 'Free Family Museums in London',
    category: 'Infographic',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Illustrated guide presenting eight free family-friendly London museums from the Science Museum to the Imperial War Museum with thumbnail cards and concise highlights.',
    tools: ['Photoshop', 'Illustrator'],
    palette: ['#2E3A4A', '#C8BA9E', '#E8F1F3'],
    slides: [
      {
        id: 'ip-33-s1',
        title: 'Free Family Museums in London',
        caption: 'Eight-location London family activity guide.',
        imageUrl: '/assets/aistudio/_________________________________________________________________________________________________70092694.jpg',
        surface: 'paper',
        accent: 'cobalt',
        pattern: 'index-table',
        kicker: 'City Guide',
      },
    ],
  },
  {
    id: 'ip-34',
    code: 'IP-34',
    kind: 'individual',
    title: 'Holborn & St Pancras Candidates',
    category: 'News',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Election lineup graphic presenting all eight official parliamentary candidates for London’s Holborn and St Pancras constituency with structured portrait frames and party headers.',
    tools: ['Photoshop'],
    palette: ['#16324F', '#C4B18C', '#E8F1F3'],
    slides: [
      {
        id: 'ip-34-s1',
        title: 'Holborn & St Pancras Candidates',
        caption: 'Eight-candidate parliamentary election grid.',
        imageUrl: '/assets/aistudio/_____________________________________________________________________________________..._________d2333403.jpg',
        surface: 'cobalt',
        accent: 'paper',
        pattern: 'dot-matrix',
        kicker: 'Election Grid',
      },
    ],
  },
  {
    id: 'ip-35',
    code: 'IP-35',
    kind: 'individual',
    title: 'UK Police Face-Covering Restrictions',
    category: 'News',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Breaking news graphic highlighting UK police bans on face coverings and new restrictions on anti-immigration demonstrations, framed with sharp red iconography.',
    tools: ['Photoshop'],
    palette: ['#C8232C', '#1C2833', '#E8F1F3'],
    slides: [
      {
        id: 'ip-35-s1',
        title: 'UK Police Face-Covering Restrictions',
        caption: 'Breaking news visual frame.',
        imageUrl: '/assets/aistudio/______________________________..______________________________________________________________cfd80fa6.jpg',
        surface: 'ink',
        accent: 'cobalt',
        pattern: 'diagonal-bar',
        kicker: 'Breaking News',
      },
    ],
  },
  {
    id: 'ip-36',
    code: 'IP-36',
    kind: 'individual',
    title: 'UK Immigration Adviser Report',
    category: 'News',
    year: 2026,
    dateLabel: '2026',
    caption:
      'Editorial news card reporting on a British immigration adviser who assisted more than 6,000 people relocate from London to Israel across 15 years.',
    tools: ['Photoshop'],
    palette: ['#7A2426', '#2B3540', '#E8F1F3'],
    slides: [
      {
        id: 'ip-36-s1',
        title: 'UK Immigration Adviser Report',
        caption: 'Editorial news visual for Al Arab in UK.',
        imageUrl: '/assets/aistudio/_6_______________________..__________________________________________________________________87c0ec73.jpg',
        surface: 'paper',
        accent: 'ink',
        pattern: 'split-field',
        kicker: 'News Feature',
      },
    ],
  }
];

const CAROUSEL_BLUEPRINTS: CarouselBlueprint[] = [
  {
    title: 'LIVEOMAN — Real Estate in Oman',
    category: 'Campaign',
    dateLabel: 'Oct 2026',
    year: 2026,
    caption:
      'Five-slide editorial carousel for Al Arab in UK × LIVEOMAN highlighting 100% freehold ownership, permanent family residency, quality of life, £200K investment value, 0% tax incentives, and the London exhibition.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'coral',
    secondary: 'ink',
    coverPattern: 'split-field',
    coverStat: '05 SLIDES',
    slides: [
      {
        title: 'Real Estate Investment in Oman',
        caption: 'Cover introducing how Muscat offers 100% freehold property ownership and permanent family residency.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_2eead838.jpg',
      },
      {
        title: 'Family Stability & Quality of Life',
        caption: 'International British schools, accredited healthcare, and global rankings for safety and livability.',
        kicker: 'Slide 02 · Lifestyle',
        imageUrl: '/assets/aistudio/2_ef7e994d.jpg',
      },
      {
        title: 'What £200,000 Unlocks in Oman',
        caption: 'Oman map infographic detailing waterfront living, 100% freehold rights, and permanent family residency.',
        kicker: 'Slide 03 · Investment',
        imageUrl: '/assets/aistudio/3_8a62d669.jpg',
      },
      {
        title: '0% Tax Investment Framework',
        caption: 'Zero capital gains or holding taxes, a 3% registration fee, and freehold access for 140+ nationalities.',
        kicker: 'Slide 04 · Tax Benefits',
        imageUrl: '/assets/aistudio/4_9a885b25.jpg',
      },
      {
        title: 'LIVEOMAN Exhibition — London',
        caption: 'Event CTA inviting UK visitors to 95 Oxford Street, London W1D 2AD through 04 October 2026.',
        kicker: 'Slide 05 · Event CTA',
        imageUrl: '/assets/aistudio/5_99b0cd8a.jpg',
      },
    ],
  },
  {
    title: 'LIVEOMAN — Leading Developers',
    category: 'Campaign',
    dateLabel: 'Oct 2026',
    year: 2026,
    caption:
      'Six-slide showcase for Al Arab in UK × LIVEOMAN spotlighting the international, national, and regional real estate developers exhibiting in London.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'coral',
    secondary: 'ink',
    coverPattern: 'staircase',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'Top Developers at LIVEOMAN',
        caption: 'Cover introducing the leading real estate companies exhibiting at Live Oman in London.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_f4c9d57b.jpg',
      },
      {
        title: 'International & Luxury Developers',
        caption: 'Highlights Ahly Sabbour (Wadi Zaha) and Muscat Bay coastal residential phases.',
        kicker: 'Slide 02 · International',
        imageUrl: '/assets/aistudio/2_d70c840d.jpg',
      },
      {
        title: 'National Integrated Projects',
        caption: 'Spotlights Al Abrar Real Estate (Al Siyabi Group) and the Hay Al Wafa community.',
        kicker: 'Slide 03 · National',
        imageUrl: '/assets/aistudio/3_c434fe90.jpg',
      },
      {
        title: 'Nama & Tathmeer Communities',
        caption: 'Showcases Nama Real Estate (Opal Residence) and Tathmeer Real Estate (Thuraya City).',
        kicker: 'Slide 04 · National',
        imageUrl: '/assets/aistudio/4_156657d4.jpg',
      },
      {
        title: 'Regional Alliances & Leaders',
        caption: 'Profiles Talaat Moustafa Group (TMG) / YAMNAL and Adante Realty investor sessions.',
        kicker: 'Slide 05 · Regional',
        imageUrl: '/assets/aistudio/5_fb025970.jpg',
      },
      {
        title: 'Meet the Developers in London',
        caption: 'Closing invitation to 95 Oxford Street, London W1D 2AD through 04 October 2026.',
        kicker: 'Slide 06 · Event CTA',
        imageUrl: '/assets/aistudio/6_6c0bca9b.jpg',
      },
    ],
  },
  {
    title: 'UK Travel Document Colours Guide',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Five-slide legal explainer for Al Arab in UK × BA comparing blue refugee, red stateless, black Certificate of Travel, and one-way IS137 UK travel documents.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'cobalt',
    secondary: 'ink',
    coverPattern: 'split-field',
    coverStat: '05 SLIDES',
    slides: [
      {
        title: 'UK Travel Document Colours',
        caption: 'Cover introducing the legal differences between blue, red, and black UK travel documents.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_3424d5db.jpg',
      },
      {
        title: 'Blue & Red Travel Documents',
        caption: 'Eligibility, validity, and travel scope for the 1951 Refugee (Blue) and 1954 Stateless (Red) booklets.',
        kicker: 'Slide 02 · Comparison',
        imageUrl: '/assets/aistudio/2_ef1a94b5.jpg',
      },
      {
        title: 'Black & Temporary IS137',
        caption: 'Breakdown of the Certificate of Travel (Black) and single-journey IS137 departure document.',
        kicker: 'Slide 03 · Comparison',
        imageUrl: '/assets/aistudio/3_1d254d93.jpg',
      },
      {
        title: 'Key Checks Before Booking',
        caption: 'Practical notes on fees, international acceptance, and confirming visa rules prior to travel.',
        kicker: 'Slide 04 · Checklist',
        imageUrl: '/assets/aistudio/4_48b36447.jpg',
      },
      {
        title: 'Community Engagement Outro',
        caption: 'Closing question inviting holders to share visa application experiences.',
        kicker: 'Slide 05 · Outro',
        imageUrl: '/assets/aistudio/5_27fe7acc.jpg',
      },
    ],
  },
  {
    title: 'UK Charities Funding Settlements',
    category: 'News',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Investigative editorial carousel based on Declassified UK reporting examining British charities linked to funding illegal settlements (slides 1–2 uploaded so far).',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'ink',
    secondary: 'cobalt',
    coverPattern: 'grid-headline',
    coverStat: '02 SLIDES',
    slides: [
      {
        title: 'UK Funds in Occupied Territories',
        caption: 'Cover introducing the Declassified UK investigation into six UK-registered charities.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_3b578716.jpg',
      },
      {
        title: 'Gainsborough Trust Profile',
        caption: 'Fact sheet covering declared activity, £448K+ raised (2021–2025), and ICJP complaint details.',
        kicker: 'Slide 02 · Case File',
        imageUrl: '/assets/aistudio/2_1a949706.jpg',
      },
    ],
  },
  {
    title: 'Totally Thames Festival 2026',
    category: 'Event',
    dateLabel: 'Sep 2026',
    year: 2026,
    caption:
      'Seven-slide family guide carousel introducing London’s annual Totally Thames Festival, covering kids’ workshops, free riverfront locations, transport links, and practical family tips.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'emerald',
    secondary: 'paper',
    coverPattern: 'split-field',
    coverStat: '07 SLIDES',
    slides: [
      {
        title: 'Totally Thames Festival Cover',
        caption: 'Editorial brush-roller cover inviting families to London’s September riverfront festival.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_db6b54bb.jpg',
      },
      {
        title: 'Festival Overview 2026',
        caption: 'Highlights 100+ free cultural, maritime, and educational events across the Thames.',
        kicker: 'Slide 02 · Overview',
        imageUrl: '/assets/aistudio/2_52e9d91b.jpg',
      },
      {
        title: 'Activities for Children',
        caption: 'Ship-building workshops, mudlarking tours, boat races, and evening light installations.',
        kicker: 'Slide 03 · Kids',
        imageUrl: '/assets/aistudio/3_1a356061.jpg',
      },
      {
        title: 'Locations & Free Entry',
        caption: 'Event hubs at Southbank, Tower Bridge, St Katharine Docks, and Greenwich.',
        kicker: 'Slide 04 · Map & Entry',
        imageUrl: '/assets/aistudio/4_a8c7429a.jpg',
      },
      {
        title: 'How to Get There',
        caption: 'Transit guide covering Underground, DLR, and family-friendly Uber Boat river crossings.',
        kicker: 'Slide 05 · Transit',
        imageUrl: '/assets/aistudio/5_c9cf19d7.jpg',
      },
      {
        title: 'Practical Family Tips',
        caption: 'Reminders on riverfront layers, pushchair accessibility, and picnic spaces.',
        kicker: 'Slide 06 · Tips',
        imageUrl: '/assets/aistudio/6_7e543917.jpg',
      },
      {
        title: 'Share & Official Schedule',
        caption: 'Closing phone-mockup CTA pointing to the official Thames Festival Trust website.',
        kicker: 'Slide 07 · CTA',
        imageUrl: '/assets/aistudio/7_ebd06ed4.jpg',
      },
    ],
  },
  {
    title: 'TfL Pink Card Reader Fare Guide',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Six-slide commuter guide explaining how tapping Transport for London’s Pink Card Readers prevents Zone 1 overcharges, complete with 17 station locations and fare finder instructions.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'lavender',
    secondary: 'paper',
    coverPattern: 'index-table',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'Overpaying on London Travel?',
        caption: 'Cover spotlighting the Oyster card and pink reader hack to cut TfL fares.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_01da365c.jpg',
      },
      {
        title: 'Tap Sequence Explained',
        caption: 'Step-by-step diagram: yellow reader in, pink reader on interchange, yellow reader out.',
        kicker: 'Slide 02 · How To',
        imageUrl: '/assets/aistudio/2_7f2e4fa8.jpg',
      },
      {
        title: 'If You Forget to Tap Pink',
        caption: 'Explains why missing the pink tap triggers higher Zone 1 and extension fares.',
        kicker: 'Slide 03 · Warning',
        imageUrl: '/assets/aistudio/3_e868a51d.jpg',
      },
      {
        title: 'All 17 Pink Reader Stations',
        caption: 'Alphabetical station directory from Blackhorse Road and Canada Water to Wimbledon.',
        kicker: 'Slide 04 · Stations',
        imageUrl: '/assets/aistudio/4_b1f6c57b.jpg',
      },
      {
        title: 'Single Fare Finder Tool',
        caption: 'Laptop and mobile UI mockup demonstrating the TfL fare checker before traveling.',
        kicker: 'Slide 05 · Tool Guide',
        imageUrl: '/assets/aistudio/5_aa21d0fd.jpg',
      },
      {
        title: 'Share & Save for Commutes',
        caption: 'Closing Oyster graphic inviting commuters to save and share the guide.',
        kicker: 'Slide 06 · Outro',
        imageUrl: '/assets/aistudio/6_183889f8.jpg',
      },
    ],
  },
  {
    title: 'Apps Linked to Israeli Tech',
    category: 'News',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Six-slide investigative carousel documenting widely used messaging, navigation, finance, and software apps linked to Israeli founding, management, or ownership.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'cobalt',
    secondary: 'ink',
    coverPattern: 'diagonal-bar',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'Popular Apps Linked to Israeli Tech',
        caption: 'Dramatic dark-blue cover with suspended app icons above a smartphone interface.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_59a1e0af.jpg',
      },
      {
        title: 'Messaging & Navigation Apps',
        caption: 'Profiles Viber, Waze, and Moovit alongside a glowing route visualization.',
        kicker: 'Slide 02 · Daily Apps',
        imageUrl: '/assets/aistudio/2_620823ee.jpg',
      },
      {
        title: 'Finance, Business & Tech',
        caption: 'Highlights eToro, Fiverr, and Monday.com with silhouetted editorial framing.',
        kicker: 'Slide 03 · Platforms',
        imageUrl: '/assets/aistudio/3_81080c85.jpg',
      },
      {
        title: 'Parent Groups & Subsidiaries',
        caption: 'Examines Lightricks and Kape Technologies across AI editing and VPN brands.',
        kicker: 'Slide 04 · Groups',
        imageUrl: '/assets/aistudio/4_dcdba8be.jpg',
      },
      {
        title: 'Data & Privacy Concerns',
        caption: 'CCTV visual outlining risks around location logs, financial data, and contacts.',
        kicker: 'Slide 05 · Risks',
        imageUrl: '/assets/aistudio/5_c986f784.jpg',
      },
      {
        title: 'Read the Full Report',
        caption: 'Closing phone preview directing readers to the full documented investigation online.',
        kicker: 'Slide 06 · CTA',
        imageUrl: '/assets/aistudio/6_71a08003.jpg',
      },
    ],
  },
  {
    title: 'GCSE 2026 Top Achievers (Pt. 2)',
    category: 'Editorial',
    dateLabel: 'Aug 2026',
    year: 2026,
    caption:
      'Six-slide celebratory showcase highlighting outstanding Arab students across the UK in the 2026 GCSE exams, styled with gold envelopes, wax seals, and taped portrait cards.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'paper',
    secondary: 'ink',
    coverPattern: 'dot-matrix',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'GCSE 2026 Stars of Excellence',
        caption: 'Cover featuring a golden results envelope, graduation cap, and confetti lighting.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_d929e52d.jpg',
      },
      {
        title: 'Jenin Abu Zeina — London',
        caption: 'Portrait and top-grade breakdown featuring 9s in English Literature and Arabic.',
        kicker: 'Slide 02 · Student',
        imageUrl: '/assets/aistudio/2_20abdba9.jpg',
      },
      {
        title: 'Luna Fashfash — Manchester',
        caption: 'Co-op Academy Belle Vue results card with seven grade 9s and distinction.',
        kicker: 'Slide 03 · Student',
        imageUrl: '/assets/aistudio/3_627bd347.jpg',
      },
      {
        title: 'Omar Al-Omari',
        caption: 'Spotlight card celebrating six grade 9s alongside high distinction in Engineering.',
        kicker: 'Slide 04 · Student',
        imageUrl: '/assets/aistudio/4_7588ba05.jpg',
      },
      {
        title: 'Ola Ali Ahmed — Sheffield',
        caption: 'Grade breakdown honoring top marks across Mathematics, English, History, and Sciences.',
        kicker: 'Slide 05 · Student',
        imageUrl: '/assets/aistudio/5_de440213.jpg',
      },
      {
        title: 'Submit Your Results CTA',
        caption: 'Closing invitation for families to send GCSE achievements via email or WhatsApp.',
        kicker: 'Slide 06 · Submission',
        imageUrl: '/assets/aistudio/6_470a8160.jpg',
      },
    ],
  },
  {
    title: 'Coastal Beaches Near London',
    category: 'Editorial',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Three-slide travel guide highlighting scenic British beaches under two hours from London—Viking Bay and Botany Bay—with Polaroid framing, wave overlays, and budget tips.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'cobalt',
    secondary: 'paper',
    coverPattern: 'split-field',
    coverStat: '03 SLIDES',
    slides: [
      {
        title: 'Beaches Near London Cover',
        caption: 'Collage cover featuring taped Polaroid shots of white cliffs and golden sands.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_ea38b00e.jpg',
      },
      {
        title: 'Viking Bay & Botany Bay',
        caption: 'Quick guide covering travel times, family amenities, and chalk cliff viewpoints in Kent.',
        kicker: 'Slide 02 · Destinations',
        imageUrl: '/assets/aistudio/2_a9db5d48.jpg',
      },
      {
        title: 'Budget Stay & Tide Tips',
        caption: 'Lifeguard board visual highlighting £12 stays and tide/train check reminders (MyLondon).',
        kicker: 'Slide 03 · Tips',
        imageUrl: '/assets/aistudio/3_b57045a5.jpg',
      },
    ],
  },
  {
    title: 'Bristol Balloon Fiesta 2026',
    category: 'Event',
    dateLabel: 'Aug 2026',
    year: 2026,
    caption:
      'Eight-slide festival guide (including an embedded Night Glow motion clip) covering Europe’s largest free hot air balloon fiesta at Ashton Court Estate, Bristol (7–9 August 2026).',
    tools: ['Photoshop', 'After Effects', 'Illustrator'],
    primary: 'lavender',
    secondary: 'paper',
    coverPattern: 'concentric',
    coverStat: '08 SLIDES',
    slides: [
      {
        title: 'Bristol Balloon Fiesta Cover',
        caption: 'Sunrise sky cover previewing Europe’s largest annual hot air balloon festival.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_cca54d93.jpg',
      },
      {
        title: 'Festival Dates & Overview',
        caption: 'Three-day free outdoor showcase running 7–9 August 2026.',
        kicker: 'Slide 02 · Overview',
        imageUrl: '/assets/aistudio/2_4750eba9.jpg',
      },
      {
        title: 'Night Glow Motion Reel',
        caption: 'Animated video slide capturing illuminated hot air balloons synced after dusk.',
        kicker: 'Slide 03 · Video',
        videoUrl: '/assets/aistudio/3_ccdf34cb.mp4',
      },
      {
        title: 'What Awaits at the Fiesta',
        caption: 'Night Glows, special-shaped character balloons, and aerial displays.',
        kicker: 'Slide 04 · Highlights',
        imageUrl: '/assets/aistudio/4_c3831da4.jpg',
      },
      {
        title: 'Mass Ascent Schedule',
        caption: 'Up to 100+ balloons launching together in morning and evening waves over Ashton Court.',
        kicker: 'Slide 05 · Ascent',
        imageUrl: '/assets/aistudio/5_aeba7ad6.jpg',
      },
      {
        title: 'Family Fun & Street Food',
        caption: 'Food stalls, fairground rides, kids’ zones, and live performances.',
        kicker: 'Slide 06 · Activities',
        imageUrl: '/assets/aistudio/6_bbccb77d.jpg',
      },
      {
        title: 'Free Entry & Directions',
        caption: 'Access details for Ashton Court Estate, Long Ashton, Bristol BS41 9JN.',
        kicker: 'Slide 07 · Access',
        imageUrl: '/assets/aistudio/7_6bdb3e3e.jpg',
      },
      {
        title: 'Share the Guide CTA',
        caption: 'Closing phone-frame visual inviting readers to plan their August trip.',
        kicker: 'Slide 08 · CTA',
        imageUrl: '/assets/aistudio/8_982dbf6f.jpg',
      },
    ],
  },
  {
    title: 'Anjum Hotel Makkah — Umrah',
    category: 'Campaign',
    dateLabel: 'Oct 2026',
    year: 2026,
    caption:
      'Four-slide promotional carousel for Al Arab in UK × SAWA revealing the five-star Anjum Hotel Makkah selected for the annual Umrah journey (23 October – 1 November).',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'cobalt',
    secondary: 'paper',
    coverPattern: 'staircase',
    coverStat: '04 SLIDES',
    slides: [
      {
        title: 'Which Hotel Did We Choose?',
        caption: 'Teaser cover over the Kaaba announcing the 23 Oct – 1 Nov Umrah trip with QR code.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_c081ad29.jpg',
      },
      {
        title: 'Anjum Hotel Makkah Reveal',
        caption: 'Five-star hotel announcement with exterior photography and comparable-tier guarantee.',
        kicker: 'Slide 02 · Hotel',
        imageUrl: '/assets/aistudio/2_6545f23a.jpg',
      },
      {
        title: 'Why We Chose Anjum Hotel',
        caption: 'Direct Haram courtyard access, comfortable suites, and dedicated seminar halls.',
        kicker: 'Slide 03 · Benefits',
        imageUrl: '/assets/aistudio/3_7678234b.jpg',
      },
      {
        title: 'Register Your Seat CTA',
        caption: 'Closing invitation with registration QR code for full itinerary details.',
        kicker: 'Slide 04 · CTA',
        imageUrl: '/assets/aistudio/4_2595a8b2.jpg',
      },
    ],
  },
  {
    title: 'Arab Figures Letter to UK PM',
    category: 'News',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Six-slide editorial dossier styled with manila folders, paperclips, and taped photographs covering an open letter from prominent British Arab figures to the UK Prime Minister.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'paper',
    secondary: 'ink',
    coverPattern: 'dot-matrix',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'Open Letter to UK PM Cover',
        caption: 'Case-file cover with portrait Polaroids introducing the formal letter and vision.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_1fbbf952.jpg',
      },
      {
        title: 'Who Signed the Letter?',
        caption: 'Profiles doctors, academics, lawyers, journalists, and community leaders nationwide.',
        kicker: 'Slide 02 · Signatories',
        imageUrl: '/assets/aistudio/2_b64d4eaa.jpg',
      },
      {
        title: 'Key Domestic Priorities',
        caption: 'Covers anti-racism, freedom of expression, fair immigration, and social equity.',
        kicker: 'Slide 03 · Domestic',
        imageUrl: '/assets/aistudio/3_c5ffec64.jpg',
      },
      {
        title: 'Gaza & Sudan Policy Calls',
        caption: 'Summary of international humanitarian protection and diplomatic accountability requests.',
        kicker: 'Slide 04 · Foreign Policy',
        imageUrl: '/assets/aistudio/4_0064479c.jpg',
      },
      {
        title: 'Role of British Arabs',
        caption: 'Lined-paper signature spread highlighting contributions across UK civic life.',
        kicker: 'Slide 05 · Statement',
        imageUrl: '/assets/aistudio/5_577e825d.jpg',
      },
      {
        title: 'Community Discussion Prompt',
        caption: 'Closing note card asking readers which issue should top the agenda.',
        kicker: 'Slide 06 · Prompt',
        imageUrl: '/assets/aistudio/6_81295315.jpg',
      },
    ],
  },
  {
    title: 'Buying a Home in the UK (10 Steps)',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Two-slide seamless panoramic guide for Al Arab in UK × PALM Financial Services walking first-time buyers through all ten stages of purchasing a house in Britain.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'emerald',
    secondary: 'paper',
    coverPattern: 'split-field',
    coverStat: '02 SLIDES',
    slides: [
      {
        title: 'Steps 01–05: Search to Legal',
        caption: 'Budgeting, property search, making an offer, mortgage application, and conveyancing.',
        kicker: 'Slide 01 · Steps 1–5',
        imageUrl: '/assets/aistudio/1_809a7958.jpg',
      },
      {
        title: 'Steps 06–10: Survey to Keys',
        caption: 'Home survey, building insurance, contract exchange, completion day, and registration.',
        kicker: 'Slide 02 · Steps 6–10',
        imageUrl: '/assets/aistudio/2_e890c46a.jpg',
      },
    ],
  },
  {
    title: 'Umrah Historical Landmarks Route',
    category: 'Event',
    dateLabel: 'Oct 2026',
    year: 2026,
    caption:
      'Six-slide seamless road-track carousel for Al Arab in UK × SAWA guiding Umrah travelers through Makkah’s historic mountains, caves, mosques, and sacred sites (23 Oct – 1 Nov).',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'cobalt',
    secondary: 'paper',
    coverPattern: 'index-table',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'Beyond the Haram Cover',
        caption: 'Panoramic highway motif opening the guided historical itinerary for Umrah 2026.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_5664b7f6.jpg',
      },
      {
        title: 'Jabal al-Nour & Cave of Hira',
        caption: 'Features the site of the first revelation and the Hira Cultural District below.',
        kicker: 'Slide 02 · Stop 01',
        imageUrl: '/assets/aistudio/2_54f684b6.jpg',
      },
      {
        title: 'Mount & Cave of Thawr',
        caption: 'Highlights the landmark south of Makkah tied to the Prophetic migration.',
        kicker: 'Slide 03 · Stop 02',
        imageUrl: '/assets/aistudio/3_2e556144.jpg',
      },
      {
        title: 'Historic Mosques & Al-Ma’la',
        caption: 'Stops at Masjid al-Jinn, Al-Ma’la Cemetery, and Masjid al-Tan’im.',
        kicker: 'Slide 04 · Stop 03',
        imageUrl: '/assets/aistudio/4_6158826a.jpg',
      },
      {
        title: 'Arafat, Mina & Muzdalifah',
        caption: 'Tour of Mount Arafat, Masjid Namirah, Mina tents, and Muzdalifah.',
        kicker: 'Slide 05 · Stop 04',
        imageUrl: '/assets/aistudio/5_2ff4bb7d.jpg',
      },
      {
        title: 'Book Your Umrah Spot CTA',
        caption: 'Closing registration frame with QR code for the 23 Oct – 1 Nov group.',
        kicker: 'Slide 06 · CTA',
        imageUrl: '/assets/aistudio/6_5dc2e5e6.jpg',
      },
    ],
  },
  {
    title: 'UK Pension Tax — The Age 75 Rule',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Seven-slide zine-collage explainer for Al Arab in UK × PALM Financial Services breaking down how UK pension inheritance tax rules differ before and after age 75.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'mint',
    secondary: 'ink',
    coverPattern: 'concentric',
    coverStat: '07 SLIDES',
    slides: [
      {
        title: 'Before or After Age 75',
        caption: 'Cutout collage cover framing how age 75 determines UK pension tax treatment.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_822311d6.jpg',
      },
      {
        title: 'Passing Before Age 75',
        caption: 'Explains how beneficiaries may inherit accumulated pension funds tax-free.',
        kicker: 'Slide 02 · Tax-Free',
        imageUrl: '/assets/aistudio/2_41f622fe.jpg',
      },
      {
        title: 'Passing After Age 75',
        caption: 'Receipt-collage visual showing standard income tax on beneficiary withdrawals.',
        kicker: 'Slide 03 · Taxed',
        imageUrl: '/assets/aistudio/3_31f14af5.jpg',
      },
      {
        title: 'Why Is Tax Applied After 75?',
        caption: 'Typographic transition framing the policy rationale behind the threshold.',
        kicker: 'Slide 04 · Question',
        imageUrl: '/assets/aistudio/4_90c2321b.jpg',
      },
      {
        title: 'Pensions Are Not Inheritance',
        caption: 'Illustrated flow showing tax relief is intended for retirement income, not estates.',
        kicker: 'Slide 05 · Concept',
        imageUrl: '/assets/aistudio/5_9294b053.jpg',
      },
      {
        title: 'After Age 75 Explained',
        caption: 'Calculator and tax-weight artwork explaining the legal life-expectancy view.',
        kicker: 'Slide 06 · After 75',
        imageUrl: '/assets/aistudio/6_ce71a144.jpg',
      },
      {
        title: 'Before Age 75 Exception',
        caption: 'Receipt graphic summarizing why early passing receives tax-free protection.',
        kicker: 'Slide 07 · Before 75',
        imageUrl: '/assets/aistudio/7_4f2d9e87.jpg',
      },
    ],
  },
  {
    title: 'After Starmer: 3 UK PM Contenders',
    category: 'News',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Five-slide political explainer profiling three leading contenders for 10 Downing Street following Keir Starmer’s resignation: Angela Rayner, Wes Streeting, and Andy Burnham.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'ink',
    secondary: 'cobalt',
    coverPattern: 'split-field',
    coverStat: '05 SLIDES',
    slides: [
      {
        title: 'Who Leads 10 Downing Street?',
        caption: 'Cover introducing the three top contenders in the wake of Keir Starmer’s resignation.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_f7a3b0cd.jpg',
      },
      {
        title: 'Angela Rayner',
        caption: 'Profile examining Angela Rayner’s background, base, and path to party leadership.',
        kicker: 'Slide 02 · Contender',
        imageUrl: '/assets/aistudio/2_a7a25432.jpg',
      },
      {
        title: 'Wes Streeting',
        caption: 'Profile reviewing Wes Streeting’s political positioning and cabinet track record.',
        kicker: 'Slide 03 · Contender',
        imageUrl: '/assets/aistudio/3_3977b1da.jpg',
      },
      {
        title: 'Andy Burnham',
        caption: 'Profile spotlighting Andy Burnham as the frontrunner entering the race.',
        kicker: 'Slide 04 · Frontrunner',
        imageUrl: '/assets/aistudio/4_68b2b882.jpg',
      },
      {
        title: 'Audience Poll & Discussion',
        caption: 'Closing prompt inviting readers to weigh in on who is best placed to lead the UK.',
        kicker: 'Slide 05 · Closing',
        imageUrl: '/assets/aistudio/5_0f5508ca.jpg',
      },
    ],
  },
  {
    title: '£80 UK Wheelie Bin Fine Law',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Four-slide legal awareness carousel for Al Arab in UK × BA explaining why leaving wheelie bins on the street can trigger an £80 council penalty under Section 46A of the Environmental Protection Act 1990.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'paper',
    secondary: 'ink',
    coverPattern: 'diagonal-bar',
    coverStat: '04 SLIDES',
    slides: [
      {
        title: 'Don’t Let a Bin Cost You £80',
        caption: 'Cover warning UK households about fixed penalties for unattended wheelie bins.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_98224a9d.jpg',
      },
      {
        title: 'Why Leaving Bins Out Is Risky',
        caption: 'Highlights everyday hazards including wind scatter, foxes, rodents, and flies.',
        kicker: 'Slide 02 · Risks',
        imageUrl: '/assets/aistudio/2_8229545c.jpg',
      },
      {
        title: 'What the Law Says',
        caption: 'Breaks down Section 46A of the Environmental Protection Act 1990 and council notices.',
        kicker: 'Slide 03 · Law',
        imageUrl: '/assets/aistudio/3_4408f349.jpg',
      },
      {
        title: 'Is the Penalty Too Harsh?',
        caption: 'Closing debate frame asking followers whether the fine feels fair or excessive.',
        kicker: 'Slide 04 · Closing',
        imageUrl: '/assets/aistudio/4_adee47a6.jpg',
      },
    ],
  },
  {
    title: 'London Vintage Buses — Route 213',
    category: 'Event',
    dateLabel: 'Jun 2026',
    year: 2026,
    caption:
      'Six-slide nostalgic event guide spotlighting the London Bus Museum’s free heritage bus day on Route 213 (Saturday 13 June 2026), complete with route stops, boarding steps, and visitor tips.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'paper',
    secondary: 'coral',
    coverPattern: 'grid-headline',
    coverStat: '06 SLIDES',
    slides: [
      {
        title: 'A Free Trip to Vintage London',
        caption: 'Cover inviting readers aboard restored black-and-white era buses across southwest London.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_4fc903a4.jpg',
      },
      {
        title: 'Heritage Fleet Revival',
        caption: 'Introduces the London Bus Museum’s classic 1950s–1970s fleet returning to service.',
        kicker: 'Slide 02 · Fleet',
        imageUrl: '/assets/aistudio/2_634b5758.jpg',
      },
      {
        title: 'Date & Route Map',
        caption: 'Maps the Sat 13 June 2026 schedule (10:00–17:00) from Kingston through New Malden and Cheam to Sutton.',
        kicker: 'Slide 03 · Route',
        imageUrl: '/assets/aistudio/3_d82e5d3f.jpg',
      },
      {
        title: 'How to Ride Step-by-Step',
        caption: 'Explains hailing Route 213 without an Oyster card and collecting a conductor souvenir ticket.',
        kicker: 'Slide 04 · Guide',
        imageUrl: '/assets/aistudio/4_1816e2a5.jpg',
      },
      {
        title: 'Important Visitor Notes',
        caption: 'Clarifies parallel modern 213 fares and accessibility notes on buggies and wheelchairs.',
        kicker: 'Slide 05 · Notes',
        imageUrl: '/assets/aistudio/5_ef363525.jpg',
      },
      {
        title: 'Tag Your Ride Companion',
        caption: 'Closing share prompt inviting followers to plan the heritage day out with friends.',
        kicker: 'Slide 06 · Closing',
        imageUrl: '/assets/aistudio/6_2fac5782.jpg',
      },
    ],
  },
  {
    title: 'Stories of the Day of Arafah',
    category: 'Editorial',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Three-slide editorial fact-check carousel separating verified historical accounts of the Day of Arafah from widely circulated unverified stories.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'paper',
    secondary: 'cobalt',
    coverPattern: 'dot-matrix',
    coverStat: '03 SLIDES',
    slides: [
      {
        title: 'Facts vs. Popular Narrations',
        caption: 'Cover framing the distinction between authenticated reports and common stories about Arafah.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_145024d0.jpg',
      },
      {
        title: 'Tears of Umar ibn al-Khattab',
        caption: 'Part 1 highlights the verified account recorded in Sahih al-Bukhari.',
        kicker: 'Slide 02 · Verified',
        imageUrl: '/assets/aistudio/2_e13b2866.jpg',
      },
      {
        title: 'Which Story Surprised You?',
        caption: 'Closing reflection question encouraging readers to engage and share.',
        kicker: 'Slide 03 · Closing',
        imageUrl: '/assets/aistudio/3_2880b9fe.jpg',
      },
    ],
  },
  {
    title: 'Senior UK Officials Annual Pay',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Infographic carousel examining the annual pay and public allowances of senior UK figures, opening with King Charles III and Prime Minister Keir Starmer and detailing the £86.3M Sovereign Grant (slides 1–2 included).',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'cobalt',
    secondary: 'paper',
    coverPattern: 'index-table',
    coverStat: '02 SLIDES',
    slides: [
      {
        title: 'What Senior UK Leaders Earn',
        caption: 'Cover posing the annual pay comparison featuring King Charles III and Keir Starmer.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_aa449fe9.jpg',
      },
      {
        title: 'The Sovereign Grant Breakdown',
        caption: 'Splits the £86.3M grant into £51.8M operational funding and £34.5M for royal palace upkeep.',
        kicker: 'Slide 02 · Monarchy',
        imageUrl: '/assets/aistudio/2_95dd2379.jpg',
      },
    ],
  },
  {
    title: 'Housing Guide in England',
    category: 'Infographic',
    dateLabel: '2026',
    year: 2026,
    caption:
      'Seven-slide practical housing guide adapted from Citizens Advice outlining council routes, social housing, private renting support, vulnerable-group protections, and rent assistance schemes across England.',
    tools: ['Photoshop', 'Illustrator'],
    primary: 'ink',
    secondary: 'emerald',
    coverPattern: 'staircase',
    coverStat: '07 SLIDES',
    slides: [
      {
        title: 'Housing Guide in England',
        caption: 'Cover introducing the structured Citizens Advice roadmap for finding housing support.',
        kicker: 'Slide 01 · Cover',
        imageUrl: '/assets/aistudio/1_5fe98d81.jpg',
      },
      {
        title: 'Starting With Your Local Council',
        caption: 'Explains how to approach local authorities as the primary housing entry point.',
        kicker: 'Slide 02 · Entry Route',
        imageUrl: '/assets/aistudio/2_49b15013.jpg',
      },
      {
        title: 'Social Housing & Waiting Lists',
        caption: 'Covers eligibility bands, applications, and realistic waiting-list expectations.',
        kicker: 'Slide 03 · Social',
        imageUrl: '/assets/aistudio/3_63d6e722.jpg',
      },
      {
        title: 'Private Renting Support',
        caption: 'Details deposits, upfront rent assistance, and council schemes for private tenancies.',
        kicker: 'Slide 04 · Private',
        imageUrl: '/assets/aistudio/4_c4530c7b.jpg',
      },
      {
        title: 'Support for Vulnerable Groups',
        caption: 'Outlines urgent pathways for ages 16–17, disabled residents, domestic abuse survivors, and Streetlink.',
        kicker: 'Slide 05 · Priority',
        imageUrl: '/assets/aistudio/5_eb738e1c.jpg',
      },
      {
        title: 'Rent Assistance Schemes',
        caption: 'Compares Housing Benefit, London Living Rent, and Universal Credit housing elements.',
        kicker: 'Slide 06 · Benefits',
        imageUrl: '/assets/aistudio/6_95f17a93.jpg',
      },
      {
        title: 'Key Advice & Next Steps',
        caption: 'Closing checklist summarizing practical actions and where to seek free guidance.',
        kicker: 'Slide 07 · Summary',
        imageUrl: '/assets/aistudio/7_ed659ff2.jpg',
      },
    ],
  },
];

const REMOVED_CAROUSEL_IDS = new Set(['c-03', 'c-04', 'c-16']);

export const SEED_WORKS: PortfolioWork[] = [
  ...INDIVIDUAL_POSTS,
  ...CAROUSEL_BLUEPRINTS.map((bp, i) => {
    const id = `c-${String(i + 1).padStart(2, '0')}`;
    return { bp, id, i };
  })
    .filter(({ id }) => !REMOVED_CAROUSEL_IDS.has(id))
    .map(({ bp, id, i }, displayIdx) => {
      const code = `C-${String(displayIdx + 1).padStart(2, '0')}`;
      return {
        id,
        code,
        kind: 'carousel' as const,
        title: bp.title,
        category: bp.category,
        year: bp.year,
        dateLabel: bp.dateLabel,
        caption: bp.caption,
        tools: bp.tools,
        palette: [SURFACE_HEX[bp.primary], SURFACE_HEX[bp.secondary], '#07090B'],
        slides: buildCarouselSlides(id, bp, i),
        featured: displayIdx < 3,
      };
    }),
];
