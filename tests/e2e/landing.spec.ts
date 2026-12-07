import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 667 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-landscape', width: 844, height: 390 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
] as const

const PAGES = ['/', '/kain-dimensi', '/anatomi', '/portofolio', '/faq', '/konsultasi'] as const

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  return errors
}

test.describe('SOVA redesign', () => {
  test('homepage renders every section without console errors', async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: /Bentuk Keindahan, Hadirkan Kenyamanan/i })).toBeVisible()
    for (const id of ['hero', 'koleksi', 'material', 'bawa-pulang']) {
      await expect(page.locator(`#${id}`)).toBeAttached()
    }
    await expect(page.getByRole('heading', { name: /satu bentuk, lima karakter/i })).toBeAttached()
    await expect(page.getByRole('heading', { name: /spesifikasi, bukan janji/i })).toBeAttached()

    await page.waitForTimeout(1500)
    expect(errors).toEqual([])
  })

  test('collection switching updates the featured product and the consultation form', async ({ page }) => {
    await page.goto('/')
    const picker = page.locator('#koleksi').getByRole('group', { name: /Pilih kain/i })
    await picker.getByRole('button', { name: /Forest Moss/i }).click()

    await expect(page.locator('#koleksi').getByRole('heading', { level: 3, name: /forest moss/i })).toBeVisible()
    await expect(page.locator('#koleksi').getByRole('link', { name: /Atur di studio 3D/i })).toHaveAttribute(
      'href',
      /fabric=forest-moss/,
    )
    await expect(page.locator('#consultation-form input[name="preferredFabric"][value="forest-moss"]')).toBeChecked()
  })

  test('consultation form requires explicit privacy consent', async ({ page }) => {
    await page.goto('/konsultasi?fabric=oat-linen')
    const form = page.locator('#consultation-form')
    await expect(form.locator('input[name="preferredFabric"][value="oat-linen"]')).toBeChecked()
    await expect(form.locator('#consult-consent')).not.toBeChecked()

    await form.locator('#consult-name').fill('Nadya Pratama')
    await form.locator('#consult-whatsapp').fill('081234567890')
    await form.getByRole('button', { name: /Konsultasi gratis/i }).click()
    await expect(form.getByRole('alert').filter({ hasText: /persetujuan/i })).toBeVisible()
  })

  test('studio exposes fabric, size and price controls', async ({ page }) => {
    await page.goto('/kain-dimensi?fabric=umber-earth&ukuran=2-seater')
    // URL selection is applied on the client: wait for hydration (set by app Providers).
    await page.waitForFunction(() => (window as Window & { __sovaMotionReady?: boolean }).__sovaMotionReady === true, null, {
      timeout: 30_000,
    })
    await expect(page.getByRole('button', { name: 'Umber Earth', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: /2-Seater/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Rp 12.900.000').first()).toBeVisible()
  })

  for (const viewport of VIEWPORTS) {
    test(`no horizontal overflow at ${viewport.name}`, async ({ page }) => {
      // Six pages with live WebGL shadows: software GL in CI is slow, layout is what we test.
      test.setTimeout(120_000)
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      for (const path of PAGES) {
        await page.goto(path, { waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(400)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow, `${path} at ${viewport.name}`).toBeLessThanOrEqual(0)
      }
    })
  }

  test('mobile layouts avoid collisions, enforce 44px touch targets, and prevent iOS input zoom', async ({ page }) => {
    for (const vp of [
      { width: 360, height: 667 },
      { width: 844, height: 390 },
    ]) {
      await page.setViewportSize(vp)
      await page.goto('/')
      await page.waitForFunction(() => (window as Window & { __sovaMotionReady?: boolean }).__sovaMotionReady === true, null, {
        timeout: 30_000,
      })

      const stageBox = await page.locator('[data-hero-stage]').boundingBox()
      const bottomBox = await page.locator('[data-hero-bottom]').boundingBox()
      expect(stageBox).not.toBeNull()
      expect(bottomBox).not.toBeNull()
      expect(stageBox!.y + stageBox!.height).toBeLessThanOrEqual(bottomBox!.y + 8)

      const swatches = page.locator('#hero [role="group"] button')
      const count = await swatches.count()
      expect(count).toBeGreaterThan(0)
      for (let i = 0; i < count; i += 1) {
        const box = await swatches.nth(i).boundingBox()
        expect(box).not.toBeNull()
        expect(box!.width).toBeGreaterThanOrEqual(44)
        expect(box!.height).toBeGreaterThanOrEqual(44)
      }
    }

    for (const vp of [
      { width: 360, height: 667 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp)
      await page.goto('/kain-dimensi')
      await page.waitForFunction(() => (window as Window & { __sovaMotionReady?: boolean }).__sovaMotionReady === true, null, {
        timeout: 30_000,
      })

      const meta = page.locator('[data-studio-meta]')
      const modeSwitch = page.locator('[data-studio-mode]')
      await expect(meta).toBeVisible()
      if ((await modeSwitch.count()) > 0) {
        const metaBox = await meta.boundingBox()
        const modeBox = await modeSwitch.boundingBox()
        expect(metaBox).not.toBeNull()
        expect(modeBox).not.toBeNull()
        expect(metaBox!.x + metaBox!.width).toBeLessThanOrEqual(modeBox!.x)

        const modeButtons = modeSwitch.locator('button')
        const btnCount = await modeButtons.count()
        for (let i = 0; i < btnCount; i += 1) {
          const box = await modeButtons.nth(i).boundingBox()
          expect(box).not.toBeNull()
          expect(box!.height).toBeGreaterThanOrEqual(44)
        }
      }
    }

    await page.setViewportSize({ width: 360, height: 667 })
    await page.goto('/konsultasi')
    const inputFontSize = await page.locator('#consult-name').evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
    expect(inputFontSize).toBeGreaterThanOrEqual(16)
  })

  test('pages have no serious accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const path of PAGES) {
      await page.goto(path)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(serious.map((v) => `${path}: ${v.id} (${v.nodes.length})`)).toEqual([])
    }
  })
})
