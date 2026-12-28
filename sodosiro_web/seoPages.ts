import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const SITE_URL = 'https://sodosiro.vercel.app'

// index.html에 적힌 기본값. 페이지마다 이 값을 바꿔 넣는다.
const DEFAULT = {
  title: '소도시로 | 강원도 소도시 여행',
  description:
    '아직 몰랐던 강원도를 만나보세요. AI가 숨은 명소를 모아 여행 코스를 추천해드려요.',
  image: `${SITE_URL}/og-image.jpg`,
}

type Page = { path: string; title: string; description: string; image?: string }
type Spot = {
  contentId: number
  title: string
  region: string
  overview: string | null
  firstImage: string | null
}

const PAGES: Page[] = [
  {
    path: '/explore',
    title: '강원도 여행 지도',
    description:
      '강원도의 관광지, 카페, 식당, 숙소를 지도에서 한눈에 찾아보세요.',
  },
  {
    path: '/popular',
    title: '지금 많이 찾는 장소',
    description: '지금 강원도에서 많이 찾는 여행 장소를 확인해보세요.',
  },
  {
    path: '/festival',
    title: '다가오는 강원 축제',
    description: '강원도에서 곧 열리는 축제와 일정을 확인해보세요.',
  },
]

const escapeHtml = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`)

const createHtml = (template: string, page: Page) => {
  const url = SITE_URL + page.path
  return template
    .replaceAll(DEFAULT.title, () => `${escapeHtml(page.title)} | 소도시로`)
    .replaceAll(DEFAULT.description, () => escapeHtml(page.description))
    .replace(DEFAULT.image, () => escapeHtml(page.image || DEFAULT.image))
    .replace(
      '</head>',
      () =>
        `  <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n  </head>`,
    )
}

const fetchPlacePages = async (apiBaseUrl: string): Promise<Page[]> => {
  const response = await fetch(
    `${apiBaseUrl}/api/v1/travel/spots?size=10000`,
    { signal: AbortSignal.timeout(30_000) },
  )
  if (!response.ok) throw new Error(`장소 목록 응답 ${response.status}`)

  const { items } = (await response.json()) as { items: Spot[] }
  return items.map((spot) => ({
    path: `/place/${spot.contentId}`,
    title: spot.title,
    description: `${spot.region} · ${spot.overview || `${spot.title}의 위치와 이용 정보를 확인해보세요.`}`,
    image: spot.firstImage ?? undefined,
  }))
}

/**
 * 자바스크립트를 실행하지 않는 검색 로봇과 링크 미리보기를 위해
 * 공개 화면마다 제목·설명이 담긴 HTML과 sitemap.xml을 만든다.
 */
export const seoPages = (apiBaseUrl: string): Plugin => ({
  name: 'seo-pages',
  apply: 'build',
  async writeBundle({ dir }, bundle) {
    const index = bundle['index.html']
    const template = index?.type === 'asset' ? String(index.source) : ''
    if (!dir || Object.values(DEFAULT).some((v) => !template.includes(v))) {
      this.error('index.html의 기본 제목·설명·이미지가 seoPages.ts와 다릅니다.')
    }

    // 서버에 문제가 있어도 배포는 되도록 장소 페이지만 건너뛴다.
    const places = await fetchPlacePages(apiBaseUrl).catch((error) => {
      this.warn(`장소 페이지를 만들지 못했습니다: ${error}`)
      return []
    })
    const pages = [...PAGES, ...places]

    await Promise.all(
      pages.map(async (page) => {
        const folder = join(dir, page.path)
        await mkdir(folder, { recursive: true })
        await writeFile(join(folder, 'index.html'), createHtml(template, page))
      }),
    )

    const urls = ['/', ...pages.map((page) => page.path)]
      .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
      .join('\n')
    await writeFile(
      join(dir, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    )
    this.info(`검색용 페이지 ${pages.length}개 생성`)
  },
})
