// P5-02 Proof capture: drives a real browser against a target deployment and
// records the filtered-balance bug for upstream #4381 / #5640.
//
//   node course-deliverables/p5-02/capture-proof.mjs <url> <outdir>
//
//   before: node capture-proof.mjs https://edge.actualbudget.org ./before
//   after:  node capture-proof.mjs http://localhost:3001 ./after   (yarn start)
//
// Replicates packages/desktop-client/e2e/split-parent-note.test.ts:
// demo file -> Ally Savings -> $333.33 split tagged #split-tag on the parent
// only -> filter by Note -> screenshot the page (Filtered balance: 0.00 on
// the buggy build, -333.33 once fixed).
import { chromium } from 'playwright';

const [url = 'https://edge.actualbudget.org', outdir = '.'] =
  process.argv.slice(2);

const shot = async (page, name) => {
  const path = `${outdir}/${name}.png`;
  await page.screenshot({ path, fullPage: false });
  console.log('[proof] saved', path);
};

async function fillRow(row, page, { payee, notes, category, debit }) {
  if (payee) {
    const cell = row.getByTestId('payee');
    await cell.click();
    const input = cell.getByRole('textbox');
    if (await input.inputValue()) await input.selectText();
    await input.pressSequentially(payee);
    await page.keyboard.press('Tab');
  }
  if (notes) {
    const cell = row.getByTestId('notes');
    await cell.click();
    await cell.getByRole('combobox').fill(notes);
    await page.keyboard.press('Tab');
  }
  if (category === 'split') {
    await row.getByTestId('category').click();
    await page.getByTestId('split-transaction-button').click();
  } else if (category) {
    const cell = row.getByTestId('category');
    await cell.click();
    const input = cell.getByRole('textbox');
    if (await input.inputValue()) await input.selectText();
    await input.pressSequentially(category);
    await page.keyboard.press('Tab');
  }
  if (debit) {
    const cell = row.getByTestId('debit');
    await cell.click();
    const input = cell.getByRole('textbox');
    if (await input.inputValue()) await input.selectText();
    await input.pressSequentially(debit);
    await page.keyboard.press('Tab');
  }
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(60000);

try {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('button', { name: 'Try the demo', exact: true })
    .click();

  // Demo file loaded: go to Ally Savings like the e2e spec does.
  await page
    .getByRole('link', { name: /^Ally Savings/ })
    .first()
    .click();
  const table = page.getByTestId('transaction-table');
  await table.waitFor();

  // Split: parent carries #split-tag, children carry the money.
  await page.getByRole('button', { name: 'Add New' }).click();
  const newRows = page.getByTestId('new-transaction').getByTestId('row');
  await fillRow(newRows.first(), page, {
    payee: 'Krogger',
    notes: '#split-tag',
    category: 'split',
    debit: '333.33',
  });
  await fillRow(newRows.nth(1), page, { category: 'General', debit: '222.22' });
  await fillRow(newRows.nth(2), page, { debit: '111.11' });
  await page.getByTestId('add-button').click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await shot(page, 'split-created');

  // Filter on the parent's note.
  await page.getByRole('button', { name: 'Filter' }).click();
  await page
    .getByTestId('filters-select-tooltip')
    .getByRole('button', { name: 'Note' })
    .click();
  await page.keyboard.type('#split-tag');
  await page
    .getByTestId('filters-menu-tooltip')
    .getByRole('button', { name: 'Apply' })
    .click();

  const balance = await page
    .getByText('Filtered balance:')
    .innerText()
    .catch(() => '(filtered balance label not found)');
  console.log('[proof] filtered balance =', JSON.stringify(balance));
  await page.waitForTimeout(1500);
  await shot(page, 'filtered-balance');
} finally {
  await browser.close();
}
