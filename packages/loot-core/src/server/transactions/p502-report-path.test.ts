// P5-02 verification: drive the *custom report* path for upstream #5640.
//
// A custom report (desktop-client reports/spreadsheets) resolves its filter
// conditions through `send('make-filters-from-conditions')`, which is
// `conditionsToAQL`, then runs `makeQuery(name, ...)`:
//
//   q('transactions')
//     .filter({ [conditionsOpKey]: filters })
//     .filter({ $and: [date >= start, date <= end] })  // interval transform
//     .filter({ amount: { $lt: 0 } })                  // 'debts'
//     .groupBy([intervalGroup, account, payee, category, transfer_acct])
//     .select([..., { amount: { $sum: '$amount' } }])
//
// No `.options({ splits })` is set, so the transactions executor defaults to
// 'inline': aggregate rows sum only `is_parent = 0` rows. The query below is
// byte-for-byte the shape `makeQuery` builds; the debts total is the sum of
// the returned `amount` column, which is what the report displays.
import { aqlQuery } from '#server/aql';
import * as db from '#server/db';
import { batchMessages, setSyncingMode } from '#server/sync';
import { conditionsToAQL } from '#server/transactions/transaction-rules';
import { q } from '#shared/query';

beforeEach(global.emptyDatabase());

async function insertAll(
  transactions: Parameters<typeof db.insertTransaction>[0][],
) {
  await db.insertAccount({ id: 'acc', name: 'test' });
  return batchMessages(async () => {
    for (const trans of transactions) {
      void db.insertTransaction(trans);
    }
  });
}

// Mirrors fetchSpreadsheetQueryData -> makeQuery('debts', ...) -> aqlQuery.
async function reportDebtsTotal(
  conditions: Parameters<typeof conditionsToAQL>[0],
  { startDate = '2026-01', endDate = '2026-01' } = {},
) {
  const { filters, errors } = conditionsToAQL(conditions);
  expect(errors).toEqual([]);

  const { data } = await aqlQuery(
    q('transactions')
      .filter({ $and: filters })
      .filter({
        $and: [
          { date: { $transform: '$month', $gte: startDate } },
          { date: { $transform: '$month', $lte: endDate } },
        ],
      })
      .filter({ amount: { $lt: 0 } })
      .groupBy([
        { $month: '$date' },
        { $id: '$account' },
        { $id: '$payee' },
        { $id: '$category' },
        { $id: '$payee.transfer_acct.id' },
      ])
      .select([
        { date: { $month: '$date' } },
        { category: { $id: '$category.id' } },
        { categoryHidden: { $id: '$category.hidden' } },
        { categoryIncome: { $id: '$category.is_income' } },
        { categoryGroup: { $id: '$category.group.id' } },
        { categoryGroupHidden: { $id: '$category.group.hidden' } },
        { account: { $id: '$account.id' } },
        { accountOffBudget: { $id: '$account.offbudget' } },
        { payee: { $id: '$payee.id' } },
        { transferAccount: { $id: '$payee.transfer_acct.id' } },
        { amount: { $sum: '$amount' } },
      ])
      .serialize(),
  );

  const rows = data as Array<{ amount: number }>;
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  console.log(
    '[P5-02] conditions=%s rows=%s debtsTotal=%s',
    JSON.stringify(conditions),
    JSON.stringify(rows),
    total,
  );
  return total;
}

describe('P5-02 report path: custom report tag filter on splits (#5640)', () => {
  beforeEach(async () => {
    setSyncingMode('import');
    await insertAll([
      // $50 normal transaction, tagged
      {
        id: 'n1',
        date: '2026-01-05',
        account: 'acc',
        amount: -5000,
        notes: '#test-tag',
      },
      // $1,000 split, tagged only on the parent
      {
        id: 'p1',
        date: '2026-01-05',
        account: 'acc',
        amount: -100000,
        notes: '#test-tag',
        is_parent: true,
      },
      {
        id: 'c1',
        date: '2026-01-05',
        account: 'acc',
        amount: -75000,
        parent_id: 'p1',
        is_child: true,
      },
      {
        id: 'c2',
        date: '2026-01-05',
        account: 'acc',
        amount: -25000,
        parent_id: 'p1',
        is_child: true,
      },
      // $200 split where only one child carries the tag (nothing flows up)
      {
        id: 'p2',
        date: '2026-01-06',
        account: 'acc',
        amount: -20000,
        is_parent: true,
      },
      {
        id: 'c3',
        date: '2026-01-06',
        account: 'acc',
        amount: -3000,
        notes: '#child-tag',
        parent_id: 'p2',
        is_child: true,
      },
      {
        id: 'c4',
        date: '2026-01-06',
        account: 'acc',
        amount: -17000,
        parent_id: 'p2',
        is_child: true,
      },
    ]);
  });

  test('report total for parent-tagged split is -105000 (bug: -5000)', async () => {
    const total = await reportDebtsTotal([
      { field: 'notes', op: 'hasTags', value: '#test-tag' },
    ]);
    expect(total).toBe(-105000);
  });

  test('report total via contains() is -105000 (bug: -5000)', async () => {
    const total = await reportDebtsTotal([
      { field: 'notes', op: 'contains', value: '#test-tag' },
    ]);
    expect(total).toBe(-105000);
  });

  test('a split tagged only on a child reports just that child (-3000)', async () => {
    const total = await reportDebtsTotal([
      { field: 'notes', op: 'hasTags', value: '#child-tag' },
    ]);
    expect(total).toBe(-3000);
  });
});
