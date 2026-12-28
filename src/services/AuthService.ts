import { environment } from '@/environments'
import type { AuthResponse, AuthUser, LoginRequest, RegisterRequest, UserSession } from '@/models/auth'
import { apiRequest } from './httpClient'

export const AuthService = {
	login: (request: LoginRequest) =>
		apiRequest<AuthResponse>(environment.apiRoutes.auth.login, { method: 'POST', body: request }),
	registration: () => apiRequest<{ open: boolean }>(environment.apiRoutes.auth.registration),
	register: (request: RegisterRequest) =>
		apiRequest<AuthResponse>(environment.apiRoutes.auth.register, { method: 'POST', body: request }),
	refresh: (refreshToken: string) =>
		apiRequest<AuthResponse>(environment.apiRoutes.auth.refresh, {
			method: 'POST',
			body: { refreshToken },
		}),
	logout: (refreshToken: string) =>
		apiRequest<void>(environment.apiRoutes.auth.logout, {
			method: 'POST',
			body: { refreshToken },
		}),
	updateEmail: (accessToken: string, email: string) =>
		apiRequest<AuthUser>(environment.apiRoutes.auth.email, { method: 'PUT', accessToken, body: { email } }),
	sessions: (accessToken: string) =>
		apiRequest<UserSession[]>(environment.apiRoutes.auth.sessions, { accessToken }),
	closeSession: (accessToken: string, id: string) =>
		apiRequest<void>(environment.apiRoutes.auth.session(id), { method: 'DELETE', accessToken }),
	closeOtherSessions: (accessToken: string) =>
		apiRequest<void>(environment.apiRoutes.auth.sessions, { method: 'DELETE', accessToken }),
}
