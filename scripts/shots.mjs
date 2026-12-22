import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const OUT = process.argv[2] ?? './shots'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))

await page.goto('http://localhost:5199', { waitUntil: 'networkidle' })
await page.waitForTimeout(3500)

const info = await page.evaluate(() => {
  const cv = document.querySelector('canvas')
  return {
    canvas: cv ? [cv.width, cv.height] : null,
    docHeight: document.documentElement.scrollHeight,
    vh: innerHeight,
  }
})
console.log('info', JSON.stringify(info))

const stops = [0, 0.08, 0.17, 0.26, 0.36, 0.46, 0.56, 0.66, 0.76, 0.86, 0.95, 1]
for (const [i, s] of stops.entries()) {
  await page.evaluate((t) => {
    const max = document.documentElement.scrollHeight - innerHeight
    window.scrollTo({ top: max * t, behavior: 'instant' })
  }, s)
  await page.waitForTimeout(1400)
  await page.screenshot({ path: `${OUT}/${String(i).padStart(2, '0')}-${s}.png` })
}

console.log('errors', JSON.stringify(errors.slice(0, 12), null, 1))
await browser.close()
