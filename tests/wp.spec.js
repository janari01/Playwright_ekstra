import { test, expect } from "@playwright/test"

test('Test 1 - leida enda tunniplaan', async ({ page }) => {
  await page.goto('https://konto.siseveeb.voco.ee/?redirect_uri=https://siseveeb.voco.ee')
  
  const parent = page.locator('.text-dynamic')
  const secondEl = parent.locator('div').nth(1)
  await secondEl.click()

  const url = new URL(page.url())

  url.searchParams.set('oppegrupp', '1844&nadal=18.02.2026')
  console.log(url.toString())
  await page.goto(url.toString())

  await page.screenshot({ path: 'test1.png', fullPage: true })
})

const testCases = [
  {
    nadal: '18.02.2026',
    no_export: '1',
    opetaja: '39755'
  },
  {
    nadal: '18.02.2026',
    no_export: '1',
    opetaja: '62974'
  },
  {
    nadal: '18.02.2026',
    no_export: '1',
    opetaja: '66244'
  }
]

for (let key in testCases) {
  let testCase = testCases[key]

  test(`Test 2.${key} - leida mitme õpetaja tunniplaan`, async ({ page }) => {
    test.setTimeout(60000)

    await page.goto('https://konto.siseveeb.voco.ee/?redirect_uri=https://siseveeb.voco.ee')
    const parent = page.locator('.text-dynamic')
    const secondEl = parent.locator('div').nth(1)
    await secondEl.click()
    
    const url = new URL(page.url())
    
    url.searchParams.set('nadal', `${testCase.nadal}`)
    url.searchParams.set('no_export', `${testCase.no_export}`)
    url.searchParams.set('opetaja', `${testCase.opetaja}`)
    
    await Promise.all([

      page.waitForResponse(response => response.status() == 200),
      page.goto(url.toString())
    ])
    
    await page.screenshot({ path: `test2_${key}.png`, fullPage: true })
  })
}

test('Test 3 - getByRole, getByText, getByTestId kasutamine', async ({ page }) => {
  await page.goto('https://konto.siseveeb.voco.ee/?redirect_uri=https://siseveeb.voco.ee')

  await expect(page.getByRole('button', { name: 'Sisene' })).toBeVisible()
  await expect(page.getByText('Sisselogimiseks kasutage siseveebi kasutajatunnust / isikukoodi ja parooli.')).toBeVisible()

  // veebilehel puudub vastav element, seega testi ei tehta
  // await expect(page.getByTestId('')).toBeVisible()
})

test('Test 4 - lehe laadimisaja mõõtmine', async ({ page }) => {
  await page.goto('https://konto.siseveeb.voco.ee/?redirect_uri=https://siseveeb.voco.ee')

  const [performanceTiming] = await page.evaluate(() => {
    const [timing] = performance.getEntriesByType('navigation')
    return [timing]
  })

  const startToLoadEventEnd = performanceTiming.loadEventEnd - performanceTiming.startTime
  console.log(`${startToLoadEventEnd} ms`)
})

test('Test 5 - vale parooliga sisselogimine, veateate kuvamise kontroll', async ({ page }) => {
  await page.goto('https://konto.siseveeb.voco.ee/?redirect_uri=https://siseveeb.voco.ee')

  await page.getByRole('textbox', { name: 'Kasutajatunnus' }).fill('nimi')
  await page.getByRole('textbox', { name: 'Parool' }).fill('password123')

  await page.getByRole('button', { name: 'Sisene' }).click()

  await expect(page.getByText('Sisselogimine ebaõnnestus')).toBeVisible()
})