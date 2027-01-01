import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const box = (page: Page) => page.getByLabel('Paste CINs and LLPINs, one per line')
const summary = (page: Page) => page.getByRole('region', { name: 'Results' }).getByRole('heading')
const check = async (page: Page, text: string) => {
  await box(page).fill(text)
  await page.getByRole('button', { name: 'Check', exact: true }).click()
}
/** Pastes without touching the real clipboard of the computer running the test. */
const paste = (page: Page, text: string) =>
  box(page).evaluate((el, pasted) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', pasted)
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, text)
const noSidewaysScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

let problems: string[]
let requests: string[]
test.beforeEach(async ({ page }) => {
  problems = []
  requests = []
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()) })
  page.on('pageerror', e => problems.push(e.message))
  page.on('request', r => requests.push(r.url()))
  await page.goto('/')
})
test.afterEach(async ({ page, baseURL }) => {
  await noSidewaysScroll(page)
  expect(problems).toEqual([])
  // Nothing is ever sent anywhere: every request is for the page's own files.
  expect(requests.filter(url => new URL(url).origin !== new URL(baseURL!).origin)).toEqual([])
})

test('a pasted list gets an answer for every line', async ({ page }) => {
  await check(page, 'L17110MH1973PLC019786\nAAA-1234\nL17110MH1973PLCO19786')
  await expect(summary(page)).toHaveText('3 checked, 2 valid, 1 not valid')
  const [reliance, llp, broken] = [1, 2, 3].map(i => page.getByRole('row').nth(i))
  for (const words of ['Valid', 'Company', 'Listed', 'Maharashtra', '1973', 'Public company']) await expect(reliance!).toContainText(words)
  await expect(llp!).toContainText('LLP')
  await expect(broken!).toContainText('Character 16 is the letter O. This part needs a digit. Did you mean 0?')
  await expect(broken!.locator('mark')).toHaveText('O')
})

test('one number gets a full answer and a FileSure link', async ({ page }) => {
  await check(page, 'l17110mh1973plc019786')
  await expect(page.getByText('A listed public company in Maharashtra, incorporated in 1973.')).toBeVisible()
  await expect(page.getByRole('link', { name: /FileSure record/ })).toHaveAttribute('href', 'https://www.filesure.in/search?q=L17110MH1973PLC019786')
})

test('an unusual number is marked worth checking, and valid is never called proof', async ({ page }) => {
  await check(page, 'L01631KA2010PTC096843')
  await expect(summary(page)).toHaveText('1 checked, 1 worth checking')
  await expect(page.getByText('marked as both listed and private')).toBeVisible()
  await expect(page.getByText("It doesn't prove that the company exists")).toBeVisible()
})

test('repeats are pointed out, and Clear starts again', async ({ page }) => {
  await check(page, 'L17110MH1973PLC019786\nl17110mh1973plc019786')
  await expect(page.getByText('Same as line 1')).toBeVisible()
  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(box(page)).toHaveValue('')
  await expect(box(page)).toBeFocused()
  await expect(page.getByRole('row')).toHaveCount(0)
})

test('the browser itself blocks the page from sending anything', async ({ page }) => {
  const sent = await page.evaluate(() => fetch('/', { method: 'POST', body: 'a list' }).then(() => true, () => false))
  expect(sent).toBe(false)
  // The block is reported as an error, which is the point here. Any other error still fails the test.
  await expect.poll(() => problems.some(p => p.includes('Content Security Policy'))).toBe(true)
  problems = problems.filter(p => !p.includes('Content Security Policy'))
})

test('the fix is applied only when the person asks for it', async ({ page }) => {
  await check(page, 'Reliance: L17110MH1973PLCO19786 (Mumbai)')
  await expect(box(page)).toHaveValue('Reliance: L17110MH1973PLCO19786 (Mumbai)')
  await page.getByRole('button', { name: /Use this/ }).click()
  await expect(box(page)).toHaveValue('Reliance: L17110MH1973PLC019786 (Mumbai)')
  await expect(summary(page)).toHaveText('1 checked, 1 valid')
})

test('a fix leaves everything else on the line alone', async ({ page }) => {
  for (const [pasted, fixed] of [
    ['U40109PB2010SGC033813, L17110-MH-1973-PLC-O19786', 'U40109PB2010SGC033813, L17110MH1973PLC019786'],
    ['CIN no. l17110 mh 1973 plc o19786', 'CIN no. L17110MH1973PLC019786'],
    ['Our LLP is AAA12O4, Pune', 'Our LLP is AAA-1204, Pune'],
  ] as const) {
    await check(page, pasted)
    await page.getByRole('button', { name: /Use this/ }).click()
    await expect(box(page)).toHaveValue(fixed)
  }
})

test('empty input gets a helpful message', async ({ page }) => {
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Paste at least one CIN or LLPIN, or try an example.')
  await expect(box(page)).toBeFocused()
  await page.getByRole('button', { name: 'Try an example' }).click()
  await expect(page.getByRole('alert')).toBeEmpty()
  await expect(summary(page)).toHaveText('5 checked, 3 valid, 2 not valid')
})

test('results appear by themselves after typing stops', async ({ page }) => {
  await box(page).pressSequentially('AAA-1234')
  await expect(summary(page)).toHaveText('1 checked, 1 valid')
})

test('wrong and hostile text is shown as plain text', async ({ page }) => {
  await check(page, '<img src=x onerror=alert(1)>\n27AAPFU0939F1ZV\nhello')
  await expect(summary(page)).toHaveText('3 checked, 3 not valid')
  await expect(page.getByText('<img src=x onerror=alert(1)>', { exact: true })).toBeVisible()
  await expect(page.getByText('This looks like a GSTIN')).toBeVisible()
})

test('a very long list and a very long line both work', async ({ page }) => {
  const real = readFileSync('real-cins.txt', 'utf8').trim().split(/\r?\n/)
  await box(page).fill('AAA-1234\n')
  await paste(page, [...Array.from({ length: 49_999 }, (_, i) => real[i % real.length]), 'A'.repeat(100_000)].join('\n'))
  await expect(summary(page)).toHaveText('50,001 checked, 50,000 valid, 1 not valid')
  await expect(page.getByRole('row')).toHaveCount(101)
  await noSidewaysScroll(page)
  await page.getByRole('button', { name: 'Show 100 more' }).click()
  await expect(page.getByRole('row')).toHaveCount(201)
  await page.getByRole('button', { name: /Needs a look/ }).click()
  await expect(page.getByRole('row')).toHaveCount(2)
})

test('the list downloads as a CSV file', async ({ page }) => {
  await check(page, 'L17110MH1973PLC019786\n=1+1')
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download CSV' }).click()])
  const csv = readFileSync(await file.path(), 'utf8')
  expect(csv).toContain('"Valid","Company","Listed","Maharashtra","1973","Public company"')
  expect(csv).toContain(`"'=1+1"`)
})

test('it works with the keyboard alone', async ({ page }) => {
  await box(page).fill('AAA-123')
  await box(page).focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Check', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('has 3 digits and needs 4')).toBeVisible()
})

test('after a paste, the answer is on the screen', async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 600 })
  // What the browser does for an ordinary short paste, without touching the real clipboard.
  await box(page).evaluate(el => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
    setValue.call(el, 'L17110MH1973PLC019786')
    el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }))
  })
  await expect(page.getByText('A listed public company in Maharashtra')).toBeInViewport({ ratio: 1 })
})
