import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// ── Mock external dependencies ──────────────────────────────────
vi.mock('../lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => Promise.resolve({ data: [], error: null }),
    }),
  },
}))

vi.mock('../api/client', () => ({
  api: {
    get:  vi.fn(() => Promise.resolve({ makes: [], models: [] })),
    post: vi.fn(() => Promise.resolve({})),
  },
}))

vi.mock('../components/Layout', () => ({
  default: ({ children }) => <div data-testid="layout">{children}</div>,
}))

// ── Import component AFTER mocks are registered ─────────────────
import IdentifyCar from '../pages/customer/IdentifyCar'

// ──────────────────────────────────────────────────────────────────
// IdentifyCar — Smoke Tests
// ──────────────────────────────────────────────────────────────────

function renderComponent() {
  return render(
    <MemoryRouter>
      <IdentifyCar />
    </MemoryRouter>
  )
}

describe('IdentifyCar component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders without crashing', () => {
    expect(() => renderComponent()).not.toThrow()
  })

  it('renders inside the Layout wrapper', () => {
    renderComponent()
    expect(screen.getByTestId('layout')).toBeInTheDocument()
  })

  it('displays the page title "Select Your Vehicle"', () => {
    renderComponent()
    expect(screen.getByText('Select Your Vehicle')).toBeInTheDocument()
  })

  it('displays the AI Vehicle Scanner section', () => {
    renderComponent()
    expect(screen.getByText('AI Vehicle Scanner')).toBeInTheDocument()
  })

  it('displays the upload prompt', () => {
    renderComponent()
    expect(screen.getByText('Drop a vehicle photo here')).toBeInTheDocument()
  })

  it('displays the "or select manually" divider', () => {
    renderComponent()
    // Two elements contain "select manually" (page subtitle + the divider span).
    // We assert on the divider span specifically using getAllByText.
    const matches = screen.getAllByText(/select manually/i)
    expect(matches.length).toBeGreaterThanOrEqual(1)
    // The dedicated divider span has uppercase styling — confirm it exists
    const dividerSpan = matches.find(el => el.tagName === 'SPAN')
    expect(dividerSpan).toBeInTheDocument()
  })

  it('displays the Make dropdown label', () => {
    renderComponent()
    expect(screen.getByText('Step 1 - Select Make')).toBeInTheDocument()
  })

  it('displays the Model dropdown label', () => {
    renderComponent()
    expect(screen.getByText('Step 2 - Select Model')).toBeInTheDocument()
  })

  it('does not show the AI Match label on initial render', () => {
    renderComponent()
    expect(screen.queryByText(/AI Match Found/i)).not.toBeInTheDocument()
  })

  it('does not show the Vehicle Confirmed card on initial render', () => {
    renderComponent()
    expect(screen.queryByText('Get a Quote')).not.toBeInTheDocument()
  })
})
