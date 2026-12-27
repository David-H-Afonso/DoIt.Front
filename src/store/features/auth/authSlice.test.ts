import { configureStore } from '@reduxjs/toolkit'
import { AuthService } from '@/services'
import { ApiError } from '@/services/httpClient'
import { authReducer, logoutLocal, refreshSession } from './authSlice'

describe('refreshSession', () => {
	afterEach(() => vi.restoreAllMocks())

	it.each([
		['keeps the session while the server is unavailable', 502, 'refresh'],
		['ends the session when the server refuses it', 401, null],
	])('%s', async (_, status, expected) => {
		vi.spyOn(AuthService, 'refresh').mockRejectedValue(new ApiError('failed', status))
		const auth = { ...authReducer(undefined, { type: 'init' }), accessToken: 'access', refreshToken: 'refresh' }
		const store = configureStore({ reducer: { auth: authReducer }, preloadedState: { auth } })
		await store.dispatch(refreshSession())
		expect(store.getState().auth.refreshToken).toBe(expected)
	})
})

describe('authSlice', () => {
	it('clears local session on logout', () => {
		const state = authReducer(
			{
				user: {
					id: '1',
					username: 'rikku',
					displayName: 'Rikku',
					role: 'Admin',
					preferredLocale: 'es',
					isActive: true,
					createdAt: 'now',
					updatedAt: 'now',
				},
				accessToken: 'access',
				refreshToken: 'refresh',
				accessTokenExpiresAt: 'later',
				refreshTokenExpiresAt: 'much-later',
				loading: false,
				error: null,
			},
			logoutLocal()
		)

		expect(state.accessToken).toBeNull()
		expect(state.refreshToken).toBeNull()
		expect(state.user).toBeNull()
	})
})
