import type { CategoryId, PaymentSource } from '../domain/categories'
import { nairaToKobo } from '../domain/money'
import type { Transaction } from '../domain/transaction'

interface SeedItem {
  title: string
  naira: number
  categoryId: CategoryId
  source: PaymentSource
  daysAgo: number
  hour: number
  isIncome?: boolean
}

/** The same demo month as the Flutter app's mock data, so both apps tell one story. */
const SEED: SeedItem[] = [
  { title: 'Salary - Lagos Startup', naira: 320_000, categoryId: 'income', source: 'bankTransfer', daysAgo: 9, hour: 9, isIncome: true },
  { title: 'Bolt to Yaba', naira: 4_500, categoryId: 'transport', source: 'card', daysAgo: 0, hour: 8 },
  { title: 'Mama put - jollof & turkey', naira: 3_800, categoryId: 'chow', source: 'cash', daysAgo: 0, hour: 13 },
  { title: 'Urgent 2k to Tunde', naira: 2_000, categoryId: 'urgent2k', source: 'ussd', daysAgo: 1, hour: 17 },
  { title: 'MTN 10GB Data', naira: 3_500, categoryId: 'data', source: 'ussd', daysAgo: 2, hour: 10 },
  { title: 'Mum - monthly support', naira: 35_000, categoryId: 'family', source: 'bankTransfer', daysAgo: 3, hour: 11 },
  { title: 'Ikeja Electric token', naira: 15_000, categoryId: 'bills', source: 'bankTransfer', daysAgo: 4, hour: 19 },
  { title: 'Asoebi - Bisi wedding', naira: 22_000, categoryId: 'owambe', source: 'bankTransfer', daysAgo: 5, hour: 15 },
  { title: 'Shoprite groceries', naira: 28_500, categoryId: 'chow', source: 'card', daysAgo: 6, hour: 18 },
  { title: 'Japa fund top-up', naira: 50_000, categoryId: 'japa', source: 'bankTransfer', daysAgo: 7, hour: 9 },
  { title: 'Fuel - Mobil', naira: 18_000, categoryId: 'transport', source: 'card', daysAgo: 8, hour: 12 },
  { title: 'Birthday gift - Ada', naira: 8_000, categoryId: 'gifts', source: 'cash', daysAgo: 8, hour: 16 },
]

/** Demo transactions dated relative to `today`, so the dashboard always looks alive. */
export function buildDemoTransactions(today: Date): Transaction[] {
  return SEED.map((item, index) => {
    const at = new Date(today.getFullYear(), today.getMonth(), today.getDate() - item.daysAgo, item.hour).getTime()
    return {
      id: `demo-${index + 1}`,
      title: item.title,
      amountKobo: nairaToKobo(item.naira),
      isIncome: item.isIncome ?? false,
      categoryId: item.categoryId,
      source: item.source,
      occurredAt: at,
      createdAt: at,
    }
  })
}
