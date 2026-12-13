/**
 * Integration tests: the whole app, rendered in jsdom, backed by
 * fake-indexeddb. Queries use roles and labels, the way a user (or a
 * screen reader) finds things, rather than CSS classes.
 */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { db } from './data/db'
import { ensureDemoData } from './data/repository'

const today = new Date(2026, 11, 13, 9)

beforeEach(async () => {
  await db.delete()
  await db.open()
})

function renderApp() {
  const user = userEvent.setup()
  render(<App today={today} />)
  return user
}

describe('SapaGuard', () => {
  it('shows the empty state for a new user', async () => {
    renderApp()
    expect(await screen.findByText(/Wallet dey quiet/)).toBeInTheDocument()
    expect(screen.getByTestId('balance')).toHaveTextContent('₦0.00')
  })

  it('logs a transaction and updates the dashboard', async () => {
    const user = renderApp()
    await screen.findByText(/Wallet dey quiet/)

    await user.click(screen.getByRole('button', { name: '+ Add transaction' }))
    const dialog = screen.getByRole('dialog', { name: 'Log a transaction' })
    await user.type(within(dialog).getByLabelText('Amount (₦)'), '4500')
    await user.type(within(dialog).getByLabelText('What was it for?'), 'Bolt to Yaba')
    await user.selectOptions(within(dialog).getByLabelText('Category'), 'transport')
    await user.click(within(dialog).getByRole('button', { name: 'Add transaction' }))

    expect(await screen.findByText('Bolt to Yaba')).toBeInTheDocument()
    expect(screen.getByTestId('balance')).toHaveTextContent('-₦4,500.00')
    expect(screen.getByText('Logged "Bolt to Yaba"')).toBeInTheDocument()
  })

  it('shows field errors instead of saving bad input', async () => {
    const user = renderApp()
    await screen.findByText(/Wallet dey quiet/)

    await user.click(screen.getByRole('button', { name: '+ Add transaction' }))
    const dialog = screen.getByRole('dialog', { name: 'Log a transaction' })
    await user.click(within(dialog).getByRole('button', { name: 'Add transaction' }))

    expect(within(dialog).getByText('Enter an amount.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Amount (₦)')).toHaveAttribute('aria-invalid', 'true')
    expect(await db.transactions.count()).toBe(0)
  })

  it('deletes a transaction and brings it back with Undo', async () => {
    await ensureDemoData(today)
    const user = renderApp()

    await user.click(await screen.findByRole('button', { name: 'Delete "Bolt to Yaba"' }))
    // The delete is async (IndexedDB write → live query re-runs), so wait for it.
    await waitFor(() => expect(screen.queryByText('Bolt to Yaba')).not.toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(await screen.findByText('Bolt to Yaba')).toBeInTheDocument()
  })

  it('edits a transaction by tapping its row, and deletes from the editor', async () => {
    await ensureDemoData(today)
    const user = renderApp()

    await user.click(await screen.findByRole('button', { name: /^Bolt to Yaba/ }))
    let dialog = screen.getByRole('dialog', { name: 'Edit transaction' })
    const title = within(dialog).getByLabelText('What was it for?')
    await user.clear(title)
    await user.type(title, 'Bolt to Lekki')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Bolt to Lekki')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Bolt to Lekki/ }))
    dialog = screen.getByRole('dialog', { name: 'Edit transaction' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }))
    // The delete is async (IndexedDB write → live query re-runs), so wait for it.
    await waitFor(() => expect(screen.queryByText('Bolt to Lekki')).not.toBeInTheDocument())
  })

  it('raises the Sapa Shield alarm when spending outruns the month', async () => {
    await ensureDemoData(today)
    const user = renderApp()
    // Demo month: ₦140,300 of ₦250,000 spent (56%) by 13 December (42% of the month).
    expect(await screen.findByTestId('risk-level')).toHaveTextContent('Medium')

    // Shrink the budget so the same spending is now far ahead of the calendar.
    await user.click(screen.getByRole('button', { name: 'Edit budget' }))
    const dialog = screen.getByRole('dialog', { name: 'Set your budget' })
    const total = within(dialog).getByLabelText('Monthly budget (₦)')
    await user.clear(total)
    await user.type(total, '150000')
    await user.click(within(dialog).getByRole('button', { name: 'Save budget' }))

    expect(await screen.findByText(/Sapa Risk Level: High/)).toBeInTheDocument()
  })

  it('moves between months', async () => {
    const user = renderApp()
    await screen.findByText('December 2026')
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(screen.getByText('November 2026')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'This month' }))
    expect(screen.getByText('December 2026')).toBeInTheDocument()
  })
})
