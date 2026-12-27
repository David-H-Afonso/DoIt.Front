import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '@/i18n'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { openQuickCreate } from '@/store/features/ui/uiSlice'
import { refreshSession } from '@/store/features/auth/authSlice'
import { fetchTasks } from '@/store/features/tasks/tasksSlice'
import { fetchXp } from '@/store/features/xp/xpSlice'
import { fetchZones } from '@/store/features/zones/zonesSlice'
import { fetchInbox } from '@/store/features/notifications/notificationsSlice'
import { fetchProposals } from '@/store/features/proposals/proposalsSlice'
import { fetchNow, setNowScope } from '@/store/features/now/nowSlice'
import type { NowScope } from '@/models/now'
import QuickCreateSheet from '@/components/Tasks/QuickCreateSheet'
import DoItLogo from '@/components/Brand/DoItLogo'
import { isCountedNotification } from '@/models/notifications'

const navItems = [
	{ to: '/now', labelKey: 'navigation.now', icon: 'M8 5.5h8M8 12h8M8 18.5h5M5 5.5h.01M5 12h.01M5 18.5h.01' },
	{ to: '/tasks', labelKey: 'navigation.tasks', icon: 'M5 6h14M5 12h14M5 18h9M8 6h.01M8 12h.01M8 18h.01' },
	{ to: '/zones', labelKey: 'navigation.zones', icon: 'M4.5 5.5h6v6h-6Zm9 0h6v6h-6Zm-9 9h6v6h-6Zm9 0h6v6h-6Z' },
	{ to: '/review', labelKey: 'navigation.review', icon: 'M8 7h10M8 12h10M8 17h6M4.5 7h.01M4.5 12h.01M4.5 17h.01' },
	{ to: '/statistics', labelKey: 'navigation.statistics', icon: 'M5 19V5m0 14h14M9 16v-4m5 4V8m5 8V5' },
	{ to: '/calendar', labelKey: 'navigation.calendar', icon: 'M6 4v3m12-3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm3 7h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01' },
	{ to: '/inbox', labelKey: 'navigation.inbox', icon: 'M4 5h16v14H4Zm0 9h4l1.5 2h5L16 14h4M8 9h8' },
	{ to: '/profile', labelKey: 'navigation.profile', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0' },
]

const MAX_TIMER_DELAY = 2 ** 31 - 1

export default function AppShell() {
	const { t } = useI18n()
	const dispatch = useAppDispatch()
	const location = useLocation()
	const accessToken = useAppSelector((state) => state.auth.accessToken)
	const accessTokenExpiresAt = useAppSelector((state) => state.auth.accessTokenExpiresAt)
	const nowScope = useAppSelector((state) => state.now.scope)
	const quickCreateOpen = useAppSelector((state) => state.ui.quickCreateOpen)
	const unreadCount = useAppSelector((state) => state.notifications.items.filter((item) => !item.isRead && isCountedNotification(item)).length)
	const initialDataLoading = useAppSelector((state) => state.notifications.loading || state.proposals.loading)
	const [moreOpen, setMoreOpen] = useState(false)
	const moreMenuId = useId()
	const moreMenuRef = useRef<HTMLDivElement>(null)
	const moreTriggerRef = useRef<HTMLButtonElement>(null)
	const progress = useAppSelector((state) => state.now.progress)
	const moreActive = [navItems[2], navItems[3], navItems[5], navItems[6], navItems[7]].some((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
	const completion = progress.total > 0 ? Math.round(((progress.done + progress.notApplicable) / progress.total) * 100) : 0
	const titleKey = location.pathname.startsWith('/zones')
		? 'zones.title'
		: location.pathname.startsWith('/tasks')
			? 'tasks.title'
		: location.pathname.startsWith('/review')
			? 'review.title'
				: location.pathname.startsWith('/statistics')
					? 'statistics.title'
				: location.pathname.startsWith('/calendar')
					? 'calendar.title'
					: location.pathname.startsWith('/inbox')
						? 'navigation.inbox'
					: location.pathname.startsWith('/profile')
				? 'profile.title'
				: 'now.title'
	const showScope = location.pathname === '/' || location.pathname.startsWith('/now')
	const isZoneDetail = location.pathname.startsWith('/zones/')
	const isTaskWorkspace = location.pathname.startsWith('/tasks')

	useEffect(() => {
		setMoreOpen(false)
	}, [location.pathname])

	useEffect(() => {
		if (!moreOpen) return
		const menu = moreMenuRef.current!
		menu.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
		const dismiss = (event: PointerEvent | FocusEvent) => {
			if (event.target instanceof Node && !menu.contains(event.target) && !moreTriggerRef.current?.contains(event.target)) setMoreOpen(false)
		}
		const navigateMenu = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault()
				setMoreOpen(false)
				moreTriggerRef.current?.focus()
				return
			}
			if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
			event.preventDefault()
			const links = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')]
			const index = links.indexOf(document.activeElement as HTMLElement)
			const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
			links[next]?.focus()
		}
		document.addEventListener('pointerdown', dismiss)
		document.addEventListener('focusin', dismiss)
		menu.addEventListener('keydown', navigateMenu)
		return () => {
			document.removeEventListener('pointerdown', dismiss)
			document.removeEventListener('focusin', dismiss)
			menu.removeEventListener('keydown', navigateMenu)
		}
	}, [moreOpen])

	useEffect(() => {
		if (accessToken) {
			dispatch(fetchZones())
			dispatch(fetchTasks())
			dispatch(fetchNow())
				dispatch(fetchXp())
				dispatch(fetchInbox())
				dispatch(fetchProposals())
		}
	}, [accessToken, accessTokenExpiresAt, dispatch])

	useEffect(() => {
		if (!accessToken || !accessTokenExpiresAt) {
			return
		}

		// Browsers fire longer delays at once; a token that outlives this one is just renewed early.
		const refreshIn = Math.min(MAX_TIMER_DELAY, Math.max(1000, new Date(accessTokenExpiresAt).getTime() - Date.now() - 60_000))
		const timer = window.setTimeout(() => {
			void dispatch(refreshSession())
		}, refreshIn)
		return () => window.clearTimeout(timer)
	}, [accessToken, accessTokenExpiresAt, dispatch])

	const changeScope = (scope: NowScope) => {
		dispatch(setNowScope(scope))
		dispatch(fetchNow({ scope }))
	}

	return (
		<div className='app-frame'>
			<a className='skip-link' href='#main-content'>{t('navigation.skipToContent')}</a>
			<aside className='command-rail' aria-label={t('navigation.main')}>
				<div className='command-rail__brand'>
					<DoItLogo />
				</div>
				<nav className='command-rail__nav'>
					{navItems.map((item) => (
						<NavLink key={item.to} to={item.to} className={({ isActive }) => `command-rail__item${isActive ? ' command-rail__item--active' : ''}`}>
							<svg aria-hidden='true' viewBox='0 0 24 24'>
								<path d={item.icon} />
							</svg>
							<span>{t(item.labelKey)}</span>{item.to === '/inbox' && unreadCount > 0 ? <b className='nav-unread-badge'>{unreadCount > 99 ? '99+' : unreadCount}</b> : null}
						</NavLink>
					))}
				</nav>
				<div className='command-rail__progress' role='progressbar' aria-label={t('now.progressLabel')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion} style={{ '--progress': `${completion}%` } as CSSProperties}>
					<div className='command-rail__progress-header'><span>{t('now.progress')}</span><strong>{completion}%</strong></div>
					<div className='command-rail__progress-track'><span style={{ width: `${completion}%` }} /></div>
				</div>
			</aside>

			<header className={`app-topbar${showScope ? ' app-topbar--scope' : ''}`}>
				<div className='app-title-block'>
					{isZoneDetail ? <Link className='app-context-back' to='/zones' aria-label={t('zones.back')}><svg viewBox='0 0 24 24' aria-hidden='true'><path d='m14 6-6 6 6 6' /></svg><span>{t('zones.back')}</span></Link> : null}
					<h1 className='app-page-title'>{t(isTaskWorkspace ? 'taskAlerts.listTitle' : titleKey)}</h1>
				</div>
				<div className='app-topbar__actions'>
					{isTaskWorkspace ? <Link className='tasks-global-settings' to='/profile' aria-label={t('taskAlerts.generalSettings')}><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 7h9m4 0h3M4 17h3m4 0h9M13 4v6M7 14v6' /></svg><span>{t('taskAlerts.generalSettings')}</span></Link> : null}
					{showScope ? (
						<div className='scope-switch' role='group' aria-label={t('now.scopeLabel')}>
							<button type='button' className={nowScope === 'me' ? 'is-active' : undefined} aria-pressed={nowScope === 'me'} onClick={() => changeScope('me')}>
								{t('now.scopeMe')}
							</button>
							<button type='button' className={nowScope === 'house' ? 'is-active' : undefined} aria-pressed={nowScope === 'house'} onClick={() => changeScope('house')}>
								{t('now.scopeHouse')}
							</button>
							<button type='button' className={nowScope === 'all' ? 'is-active' : undefined} aria-pressed={nowScope === 'all'} onClick={() => changeScope('all')}>
								{t('now.scopeAll')}
							</button>
						</div>
					) : null}
					<button className='create-command' type='button' onClick={() => dispatch(openQuickCreate())} aria-label={t('navigation.create')}>
						<svg aria-hidden='true' viewBox='0 0 24 24'>
							<path d='M12 5v14M5 12h14' />
						</svg>
						<span>{t('navigation.create')}</span>
					</button>
				</div>
			</header>

			<main className='app-content' id='main-content' tabIndex={-1}>
				{initialDataLoading ? <div className='app-loading' role='status'>{t('common.loading')}</div> : null}
				<Suspense fallback={<div className='app-loading' role='status'>{t('common.loading')}</div>}><Outlet /></Suspense>
			</main>

			<nav className='mobile-dock' aria-label={t('navigation.main')}>
				{navItems.slice(0, 2).map((item) => (
					<NavLink key={item.to} to={item.to} className={({ isActive }) => `mobile-dock__item${isActive ? ' mobile-dock__item--active' : ''}`}>
						<svg aria-hidden='true' viewBox='0 0 24 24'>
							<path d={item.icon} />
						</svg>
						<span>{t(item.labelKey)}</span>{item.to === '/inbox' && unreadCount > 0 ? <b className='nav-unread-badge'>{unreadCount > 99 ? '99+' : unreadCount}</b> : null}
					</NavLink>
				))}
				<button className='mobile-dock__create' type='button' onClick={() => dispatch(openQuickCreate())} aria-label={t('navigation.create')}>
					<svg aria-hidden='true' viewBox='0 0 24 24'>
						<path d='M12 5v14M5 12h14' />
					</svg>
				</button>
				<NavLink key={navItems[4].to} to={navItems[4].to} className={({ isActive }) => `mobile-dock__item${isActive ? ' mobile-dock__item--active' : ''}`}>
					<svg aria-hidden='true' viewBox='0 0 24 24'>
						<path d={navItems[4].icon} />
					</svg>
					<span>{t(navItems[4].labelKey)}</span>
				</NavLink>
				<button ref={moreTriggerRef} className={`mobile-dock__item mobile-dock__more${moreOpen || moreActive ? ' mobile-dock__item--active' : ''}`} type='button' aria-expanded={moreOpen} aria-haspopup='menu' aria-controls={moreOpen ? moreMenuId : undefined} onClick={() => setMoreOpen((open) => !open)} onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setMoreOpen(true) } }}>
					<svg aria-hidden='true' viewBox='0 0 24 24'><path d='M5 12h.01M12 12h.01M19 12h.01' /></svg>
					<span>{t('navigation.more')}</span>
				</button>
				{moreOpen ? <div className='mobile-dock__more-menu' id={moreMenuId} ref={moreMenuRef} role='menu' aria-label={t('navigation.more')}>
					{[navItems[2], navItems[3], navItems[5], navItems[6], navItems[7]].map((item) => (
						<NavLink key={item.to} to={item.to} role='menuitem' className={({ isActive }) => `mobile-dock__more-link${isActive ? ' is-active' : ''}`} onClick={() => setMoreOpen(false)}>
							<svg aria-hidden='true' viewBox='0 0 24 24'><path d={item.icon} /></svg>
							<span>{t(item.labelKey)}</span>{item.to === '/inbox' && unreadCount > 0 ? <b className='nav-unread-badge'>{unreadCount > 99 ? '99+' : unreadCount}</b> : null}
						</NavLink>
					))}
				</div> : null}
			</nav>

			{quickCreateOpen ? <QuickCreateSheet /> : null}
		</div>
	)
}
