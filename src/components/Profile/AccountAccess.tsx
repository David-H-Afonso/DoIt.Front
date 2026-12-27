import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useI18n } from '@/i18n'
import type { UserSession } from '@/models/auth'
import { AuthService } from '@/services'
import { ApiError } from '@/services/httpClient'
import { setUser } from '@/store/features/auth/authSlice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { useToast } from '@/components/Toasts/useToast'
import { describeDevice } from '@/utils/describeDevice'

export default function AccountAccess({ accessToken }: { accessToken: string }) {
	const { locale, t } = useI18n()
	const dispatch = useAppDispatch()
	const { showToast } = useToast()
	const savedEmail = useAppSelector((state) => state.auth.user?.email ?? '')
	const [email, setEmail] = useState(savedEmail)
	const [sessions, setSessions] = useState<UserSession[] | null>(null)
	const [failed, setFailed] = useState(false)
	const [busy, setBusy] = useState(false)

	const load = useCallback(async () => {
		try {
			setSessions(await AuthService.sessions(accessToken))
			setFailed(false)
		} catch {
			setFailed(true)
		}
	}, [accessToken])

	useEffect(() => {
		void load()
	}, [load])

	const saveEmail = async (event: FormEvent) => {
		event.preventDefault()
		setBusy(true)
		try {
			const user = await AuthService.updateEmail(accessToken, email.trim())
			dispatch(setUser(user))
			setEmail(user.email ?? '')
			showToast({ type: 'success', title: t('access.emailSaved') })
		} catch (error) {
			const taken = error instanceof ApiError && error.code === 'email_exists'
			showToast({ type: 'error', title: t(taken ? 'access.emailTaken' : 'access.emailError') })
		} finally {
			setBusy(false)
		}
	}

	const close = async (action: () => Promise<void>) => {
		setBusy(true)
		try {
			await action()
			await load()
		} catch {
			setFailed(true)
		} finally {
			setBusy(false)
		}
	}

	const formatDate = (value: string) => new Date(value).toLocaleDateString(locale)

	return (
		<section className='profile-admin-card' aria-labelledby='profile-access-title'>
			<div className='profile-card__header'>
				<h2 id='profile-access-title'>{t('access.title')}</h2>
			</div>
			<form className='profile-user-form' onSubmit={saveEmail}>
				<label>{t('access.email')}<input type='email' maxLength={254} autoComplete='email' value={email} onChange={(event) => setEmail(event.target.value)} /></label>
				<button className='primary-action' type='submit' disabled={busy || email.trim() === savedEmail}>{t('common.save')}</button>
			</form>
			<p>{t('access.emailDescription')}</p>
			<h3>{t('access.sessions')}</h3>
			{failed ? <p className='form-error' role='alert'>{t('access.sessionsError')}</p> : null}
			{!sessions && !failed ? <p className='empty-state'>{t('common.loading')}</p> : null}
			<div className='profile-users-list'>
				{sessions?.map((session) => {
					const device = describeDevice(session.device) ?? t('access.unknownDevice')
					return (
						<article className='profile-user-row' key={session.id}>
							<div className='profile-user-row__identity'>
								<strong>{device}</strong>
								<span>{t('access.started')} {formatDate(session.startedAt)} · {t('access.lastUsed')} {formatDate(session.lastUsedAt)}</span>
							</div>
							{session.isCurrent
								? <div className='profile-user-row__status'><span className='is-active'>{t('access.current')}</span></div>
								: <button className='secondary-action' type='button' disabled={busy} aria-label={`${t('common.close')}: ${device}`} onClick={() => void close(() => AuthService.closeSession(accessToken, session.id))}>{t('common.close')}</button>}
						</article>
					)
				})}
			</div>
			{sessions?.some((session) => !session.isCurrent)
				? <button className='secondary-action' type='button' disabled={busy} onClick={() => void close(() => AuthService.closeOtherSessions(accessToken))}>{t('access.closeOthers')}</button>
				: null}
		</section>
	)
}
