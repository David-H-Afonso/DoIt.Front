import { configureStore } from '@reduxjs/toolkit'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { ToastProvider } from '@/components/Toasts/ToastProvider'
import type { AuthUser } from '@/models/auth'
import { AuthService } from '@/services'
import { authReducer, setUser } from '@/store/features/auth/authSlice'
import { themeReducer } from '@/store/features/theme/themeSlice'
import AccountAccess from './AccountAccess'

const user: AuthUser = { id: '1', username: 'ana', displayName: 'Ana', role: 'User', preferredLocale: 'es', isActive: true, createdAt: '', updatedAt: '' }
const date = '2026-12-20T10:00:00Z'
const current = { id: 'now', device: 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0', startedAt: date, lastUsedAt: date, isCurrent: true }

function renderAccess() {
	const store = configureStore({ reducer: { auth: authReducer, theme: themeReducer } })
	store.dispatch(setUser(user))
	render(<Provider store={store}><ToastProvider><AccountAccess accessToken='token' /></ToastProvider></Provider>)
	return store
}

describe('AccountAccess', () => {
	beforeEach(() => {
		vi.spyOn(AuthService, 'sessions')
			.mockResolvedValueOnce([current, { id: 'old', startedAt: date, lastUsedAt: date, isCurrent: false }])
			.mockResolvedValue([current])
	})
	afterEach(() => vi.restoreAllMocks())

	it('closes another session and refreshes the list', async () => {
		const close = vi.spyOn(AuthService, 'closeSession').mockResolvedValue()
		renderAccess()
		fireEvent.click(await screen.findByRole('button', { name: 'Cerrar: Dispositivo desconocido' }))
		await waitFor(() => expect(screen.queryByText('Dispositivo desconocido')).not.toBeInTheDocument())
		expect(close).toHaveBeenCalledWith('token', 'old')
		expect(screen.getByText('Chrome · Windows')).toBeInTheDocument()
		expect(screen.queryByRole('button', { name: 'Cerrar las demás sesiones' })).not.toBeInTheDocument()
	})

	it('saves the trimmed email in the account', async () => {
		vi.spyOn(AuthService, 'updateEmail').mockResolvedValue({ ...user, email: 'ana@example.test' })
		const store = renderAccess()
		fireEvent.change(screen.getByLabelText('Correo (opcional)'), { target: { value: ' ana@example.test ' } })
		fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
		await waitFor(() => expect(store.getState().auth.user?.email).toBe('ana@example.test'))
		expect(AuthService.updateEmail).toHaveBeenCalledWith('token', 'ana@example.test')
	})
})
