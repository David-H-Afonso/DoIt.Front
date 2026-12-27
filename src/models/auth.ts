export type AuthUser = {
	id: string
	username: string
	email?: string | null
	displayName: string
	role: string
	preferredLocale: string
	isActive: boolean
	createdAt: string
	updatedAt: string
	lastLoginAt?: string | null
}

export type UserSession = {
	id: string
	device?: string | null
	startedAt: string
	lastUsedAt: string
	isCurrent: boolean
}

export type AuthResponse = {
	user: AuthUser
	accessToken: string
	refreshToken: string
	accessTokenExpiresAt: string
	refreshTokenExpiresAt: string
}

export type LoginRequest = {
	username: string
	password: string
}

export type RegisterRequest = LoginRequest & {
	displayName: string
	locale?: string
}

export type CreateUserRequest = RegisterRequest & {
	email?: string
	role?: string | null
}

export type UpdateUserRequest = {
	displayName: string
	locale?: string | null
	role?: string | null
	isActive: boolean
	/** Omitted leaves it as it is; empty removes it. */
	email?: string
}

export type ResetUserPasswordRequest = {
	password: string
}
