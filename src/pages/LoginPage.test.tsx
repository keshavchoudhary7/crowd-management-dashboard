import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { login } from '../api/client'
import { AuthProvider } from '../auth'
import LoginPage from './LoginPage'

vi.mock('../api/client', () => ({ login: vi.fn() }))

const loginMock = vi.mocked(login)

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function submit(email: string, password: string) {
  await userEvent.type(screen.getByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    sessionStorage.clear()
    loginMock.mockReset()
  })

  it('shows the message the API sends back', async () => {
    loginMock.mockRejectedValueOnce(new Error('Invalid credentials'))
    renderLogin()

    await submit('dev@example.com', 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials')
    expect(sessionStorage.getItem('cm.token')).toBeNull()
  })

  it('stores the token after a good login', async () => {
    loginMock.mockResolvedValueOnce({ token: 'jwt-123' })
    renderLogin()

    await submit('dev@example.com', 'correct-horse')

    expect(loginMock).toHaveBeenCalledWith('dev@example.com', 'correct-horse')
    expect(sessionStorage.getItem('cm.token')).toBe('jwt-123')
  })

  it('masks the password until you ask to see it', async () => {
    renderLogin()
    const password = screen.getByLabelText('Password')

    expect(password).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
  })
})
