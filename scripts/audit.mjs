import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const OUT = process.argv[2] ?? './audit'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})

async function run(label, contextOpts, stops) {
  const ctx = await browser.newContext(contextOpts)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))

  await page.goto('http://localhost:5199', { waitUntil: 'networkidle' })
  await page.waitForTimeout(3000)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  for (const [i, s] of stops.entries()) {
    await page.evaluate((t) => {
      const max = document.documentElement.scrollHeight - innerHeight
      window.scrollTo({ top: max * t, behavior: 'instant' })
    }, s)
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `${OUT}/${label}-${String(i).padStart(2, '0')}.png` })
  }

  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  console.log(label, JSON.stringify({ overflowX: overflow, height, errors }))
  await ctx.close()
}

await run(
  'mobile',
  { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  [0, 0.2, 0.45, 0.7, 0.9],
)

await run(
  'reduced',
  { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
  [0, 0.3, 0.6, 0.9],
)

await browser.close()
