/** Category returned by GET /api/academy. */
export interface Category {
  id: number
  name_en: string
  name_ar: string
  count: number | null
}

/** Video returned by GET /api/academy. */
export interface Video {
  id: number
  title: string
  description: string
  video_url: string
  thumbnail: string
  category_id: number
  level: 'Standard' | 'Advanced'
  is_hidden: boolean
}

/** Payload returned by GET /api/academy. */
export interface AcademyResponse {
  categories: Category[]
  videos: Video[]
}

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name_en: 'All Videos', name_ar: 'كل الفيديوهات', count: 0 },
  { id: 2, name_en: 'Getting Started', name_ar: 'ابدأ هنا', count: 0 },
  { id: 3, name_en: 'Irrigation & Canopy', name_ar: 'الري والمظلات', count: 0 },
  { id: 4, name_en: 'Devices & Sensors', name_ar: 'الأجهزة والحساسات', count: 0 },
  { id: 5, name_en: 'Weather & Climate Alerts', name_ar: 'الطقس والتنبيهات المناخية', count: 0 },
  { id: 6, name_en: 'Farm Cost & Pricing', name_ar: 'التكلفة والأسعار', count: 0 },
  { id: 7, name_en: 'Success Stories', name_ar: 'قصص نجاح المزارعين', count: 0 },
]

const MOCK_VIDEOS: Video[] = [
  {
    id: 1,
    title: 'Plant Green — Getting Started with Your Smart Farm',
    description: 'Overview of your Plant Green workspace, farm zones, and daily monitoring workflow.',
    video_url: 'https://youtube.com/watch?v=AAAAAAAAAAA',
    thumbnail: 'https://placehold.co/400x225',
    category_id: 2,
    level: 'Standard',
    is_hidden: false,
  },
  {
    id: 2,
    title: 'Plant Green — Smart Irrigation Basics',
    description: 'Learn how to configure automated irrigation schedules and monitor soil moisture across your farm zones.',
    video_url: 'https://youtube.com/watch?v=BBBBBBBBBBB',
    thumbnail: 'https://placehold.co/400x225',
    category_id: 3,
    level: 'Standard',
    is_hidden: false,
  },
  {
    id: 3,
    title: 'Plant Green — Setting Up Soil & Weather Sensors',
    description: 'Step-by-step guide to connecting and calibrating your IoT sensors for real-time farm data.',
    video_url: 'https://youtube.com/watch?v=CCCCCCCCCCC',
    thumbnail: 'https://placehold.co/400x225',
    category_id: 4,
    level: 'Standard',
    is_hidden: false,
  },
  {
    id: 4,
    title: 'Plant Green — Understanding Weather Risk Alerts',
    description: 'How to interpret heat stress, wind, and drought risk alerts and take timely protective action.',
    video_url: 'https://youtube.com/watch?v=DDDDDDDDDDD',
    thumbnail: 'https://placehold.co/400x225',
    category_id: 5,
    level: 'Standard',
    is_hidden: false,
  },
  ...Array.from({ length: 15 }, (_, index): Video => {
    const id = index + 5

    return {
      id,
      title: `Plant Green — Sample Video ${id}`,
      description: 'Sample educational content. Real video coming soon.',
      video_url: `https://youtube.com/watch?v=SAMPLEID${String(id).padStart(3, '0')}`,
      thumbnail: 'https://placehold.co/400x225',
      category_id: [2, 3, 4, 5, 6, 7][index % 6],
      level: 'Standard',
      is_hidden: false,
    }
  }),
]

// Derive badge counts from visible mock videos.
for (const category of MOCK_CATEGORIES) {
  category.count = category.id === 1
    ? MOCK_VIDEOS.filter((video) => !video.is_hidden).length
    : MOCK_VIDEOS.filter((video) => !video.is_hidden && video.category_id === category.id).length
}

/**
 * Mock implementation of GET /api/academy.
 * Replace only this function's body with the real HTTP request when available.
 */
export function getAcademyData(): Promise<AcademyResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        categories: MOCK_CATEGORIES.map((category) => ({ ...category })),
        videos: MOCK_VIDEOS.map((video) => ({ ...video })),
      })
    }, 400)
  })
}
