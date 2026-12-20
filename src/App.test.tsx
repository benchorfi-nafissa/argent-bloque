import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it("s'affiche sans planter", () => {
    const { container } = render(<App />)

    expect(container.firstChild).not.toBeNull()
  })
})