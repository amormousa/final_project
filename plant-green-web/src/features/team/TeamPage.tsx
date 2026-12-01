import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Leaf,
  LockKeyhole,
  Mail,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './TeamPage.css'

type MemberStatus = 'active' | 'pending' | 'inactive'
type FarmAccess = { mode: 'all' | 'selected'; farmIds: string[] }
type TeamMember = {
  id: string
  name: string
  email: string
  phone: string
  roleId: string
  status: MemberStatus
  farmAccess: FarmAccess
  lastActiveAt: string | null
}
type TeamRole = {
  id: string
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  isOwner: boolean
  isCustom: boolean
  permissions: string[]
}

const farms = [
  { id: 'farm_1', name: 'North Farm', nameAr: 'المزرعة الشمالية' },
  { id: 'farm_2', name: 'Delta Greenhouse', nameAr: 'صوبة الدلتا' },
  { id: 'farm_3', name: 'Oasis Field', nameAr: 'حقل الواحة' },
]

const permissionModules = [
  { key: 'farmsModule', permissions: ['farms.view', 'farms.edit', 'farms.profile.edit'] },
  { key: 'zonesModule', permissions: ['zones.view', 'zones.edit'] },
  { key: 'soilModule', permissions: ['soil.view', 'soil.export', 'soil.thresholds.edit'] },
  {
    key: 'irrigationModule',
    permissions: ['devices.view', 'irrigation.manual', 'irrigation.schedule.edit', 'irrigation.ai.approve'],
  },
  {
    key: 'aiModule',
    permissions: ['ai.assistant', 'ai.diagnosis', 'planner.edit', 'reports.view', 'reports.export'],
  },
  {
    key: 'financeModule',
    permissions: ['subs.view', 'subs.manage', 'insurance.view', 'insurance.apply'],
  },
  {
    key: 'marketplaceModule',
    permissions: ['store.browse', 'store.checkout', 'orders.view', 'orders.cancel', 'returns.request'],
  },
  { key: 'academyModule', permissions: ['academy.view'] },
  { key: 'teamModule', permissions: ['team.view', 'team.invite'] },
  { key: 'settingsModule', permissions: ['settings.view', 'settings.edit'] },
]

const permissionLabels: Record<string, string> = {
  'farms.view': 'view',
  'farms.edit': 'editAccess',
  'farms.profile.edit': 'editAccess',
  'zones.view': 'view',
  'zones.edit': 'editAccess',
  'soil.view': 'view',
  'soil.export': 'export',
  'soil.thresholds.edit': 'thresholds',
  'devices.view': 'view',
  'irrigation.manual': 'manualIrrigation',
  'irrigation.schedule.edit': 'scheduleIrrigation',
  'irrigation.ai.approve': 'approveAi',
  'ai.assistant': 'view',
  'ai.diagnosis': 'view',
  'planner.edit': 'editAccess',
  'reports.view': 'view',
  'reports.export': 'export',
  'subs.view': 'view',
  'subs.manage': 'manage',
  'insurance.view': 'view',
  'insurance.apply': 'manage',
  'store.browse': 'browse',
  'store.checkout': 'checkout',
  'orders.view': 'view',
  'orders.cancel': 'manage',
  'returns.request': 'manage',
  'academy.view': 'view',
  'team.view': 'view',
  'team.invite': 'manage',
  'settings.view': 'view',
  'settings.edit': 'editAccess',
}

const initialRoles: TeamRole[] = [
  {
    id: 'role_owner',
    name: 'Farm Owner',
    nameAr: 'مالك المزرعة',
    description: 'Full access to the farm and team.',
    descriptionAr: 'وصول كامل إلى المزرعة والفريق.',
    isOwner: true,
    isCustom: false,
    permissions: ['*'],
  },
  {
    id: 'role_manager',
    name: 'Farm Manager',
    nameAr: 'مدير المزرعة',
    description: 'Runs daily farm operations and team invitations.',
    descriptionAr: 'يدير العمليات اليومية للمزرعة ودعوات الفريق.',
    isOwner: false,
    isCustom: false,
    permissions: [
      'farms.view', 'farms.edit', 'farms.profile.edit', 'zones.view', 'zones.edit', 'soil.view', 'soil.export',
      'soil.thresholds.edit', 'devices.view', 'irrigation.manual', 'irrigation.schedule.edit', 'irrigation.ai.approve',
      'ai.assistant', 'ai.diagnosis', 'planner.edit', 'reports.view', 'reports.export', 'subs.view', 'insurance.view',
      'store.browse', 'store.checkout', 'orders.view', 'orders.cancel', 'returns.request', 'academy.view', 'team.view',
      'team.invite', 'settings.view', 'settings.edit',
    ],
  },
  {
    id: 'role_agronomist',
    name: 'Agronomist',
    nameAr: 'مهندس زراعي',
    description: 'Monitors soil, irrigation plans and crop health.',
    descriptionAr: 'يتابع التربة وخطط الري وصحة المحاصيل.',
    isOwner: false,
    isCustom: false,
    permissions: [
      'farms.view', 'zones.view', 'zones.edit', 'soil.view', 'soil.export', 'soil.thresholds.edit', 'devices.view',
      'irrigation.manual', 'irrigation.schedule.edit', 'irrigation.ai.approve', 'ai.assistant', 'ai.diagnosis',
      'planner.edit', 'reports.view', 'reports.export', 'store.browse', 'academy.view',
    ],
  },
  {
    id: 'role_operator',
    name: 'Irrigation Operator',
    nameAr: 'مشغّل الري',
    description: 'Works with field devices and manual irrigation.',
    descriptionAr: 'يتعامل مع أجهزة الحقل والري اليدوي.',
    isOwner: false,
    isCustom: false,
    permissions: [
      'farms.view', 'zones.view', 'soil.view', 'soil.thresholds.edit', 'devices.view', 'irrigation.manual',
      'ai.assistant', 'academy.view',
    ],
  },
  {
    id: 'role_finance',
    name: 'Finance & Purchasing',
    nameAr: 'المالية والمشتريات',
    description: 'Handles subscriptions, insurance and purchases.',
    descriptionAr: 'يتابع الاشتراكات والتأمين والمشتريات.',
    isOwner: false,
    isCustom: false,
    permissions: [
      'farms.view', 'reports.view', 'reports.export', 'subs.view', 'subs.manage', 'insurance.view', 'insurance.apply',
      'store.browse', 'store.checkout', 'orders.view', 'orders.cancel', 'returns.request', 'academy.view',
    ],
  },
]

const initialMembers: TeamMember[] = [
  {
    id: 'm1', name: 'Khaled Mansour', email: 'khaled@example.com', phone: '+201001110001', roleId: 'role_owner',
    status: 'active', farmAccess: { mode: 'all', farmIds: [] }, lastActiveAt: '2026-12-01T08:30:00Z',
  },
  {
    id: 'm2', name: 'Mona Adel', email: 'mona@example.com', phone: '+201001110002', roleId: 'role_manager',
    status: 'active', farmAccess: { mode: 'all', farmIds: [] }, lastActiveAt: '2026-12-01T07:10:00Z',
  },
  {
    id: 'm3', name: 'Youssef Samir', email: 'youssef@example.com', phone: '', roleId: 'role_agronomist',
    status: 'active', farmAccess: { mode: 'selected', farmIds: ['farm_1', 'farm_2'] }, lastActiveAt: '2026-11-30T16:45:00Z',
  },
  {
    id: 'm4', name: 'Hassan Fathy', email: 'hassan@example.com', phone: '+201001110004', roleId: 'role_operator',
    status: 'active', farmAccess: { mode: 'selected', farmIds: ['farm_3'] }, lastActiveAt: '2026-11-29T05:20:00Z',
  },
  {
    id: 'm5', name: 'Nour Ibrahim', email: 'nour@example.com', phone: '+201001110005', roleId: 'role_finance',
    status: 'pending', farmAccess: { mode: 'all', farmIds: [] }, lastActiveAt: null,
  },
  {
    id: 'm6', name: 'Tarek Wahba', email: 'tarek@example.com', phone: '+201001110006', roleId: 'role_operator',
    status: 'inactive', farmAccess: { mode: 'selected', farmIds: ['farm_1'] }, lastActiveAt: '2026-10-12T09:00:00Z',
  },
]

function getRoleName(role: TeamRole, isRtl: boolean) {
  return isRtl ? role.nameAr : role.name
}

function getRoleDescription(role: TeamRole, isRtl: boolean) {
  return isRtl ? role.descriptionAr : role.description
}

function TeamPage() {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const [members, setMembers] = useState(initialMembers)
  const [roles, setRoles] = useState(initialRoles)
  const [status, setStatus] = useState<MemberStatus>('active')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [farmFilter, setFarmFilter] = useState('')
  const [dialog, setDialog] = useState<'invite' | 'role' | null>(null)
  const [roleFromInvite, setRoleFromInvite] = useState(false)
  const [editingRole, setEditingRole] = useState<TeamRole | null>(null)
  const [notice, setNotice] = useState('')

  const counts = useMemo(() => ({
    active: members.filter((member) => member.status === 'active').length,
    pending: members.filter((member) => member.status === 'pending').length,
    inactive: members.filter((member) => member.status === 'inactive').length,
  }), [members])

  const visibleMembers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return members.filter((member) => {
      const matchesStatus = member.status === status
      const matchesSearch = !query
        || member.name.toLocaleLowerCase().includes(query)
        || member.email.toLocaleLowerCase().includes(query)
      const matchesRole = !roleFilter || member.roleId === roleFilter
      const matchesFarm = !farmFilter || member.farmAccess.mode === 'all' || member.farmAccess.farmIds.includes(farmFilter)
      return matchesStatus && matchesSearch && matchesRole && matchesFarm
    })
  }, [farmFilter, members, roleFilter, search, status])

  const openRoleDialog = (role: TeamRole | null, fromInvite = false) => {
    setEditingRole(role)
    setRoleFromInvite(fromInvite)
    setDialog('role')
  }

  const saveRole = (role: TeamRole) => {
    setRoles((current) => {
      const exists = current.some((item) => item.id === role.id)
      return exists ? current.map((item) => item.id === role.id ? role : item) : [...current, role]
    })
    setNotice(t('team.roleSaved'))
    setDialog(roleFromInvite ? 'invite' : null)
    setEditingRole(null)
  }

  const inviteMember = (member: Omit<TeamMember, 'id' | 'status' | 'lastActiveAt'>) => {
    const duplicate = members.some((item) => item.email.toLocaleLowerCase() === member.email.toLocaleLowerCase())
    if (duplicate) return t('team.duplicateEmail')
    if (!member.roleId) return t('team.roleRequired')
    if (member.farmAccess.mode === 'selected' && member.farmAccess.farmIds.length === 0) {
      return t('team.selectedFarmsRequired')
    }

    setMembers((current) => [{
      ...member,
      id: `m${Date.now()}`,
      status: 'pending',
      lastActiveAt: null,
    }, ...current])
    setStatus('pending')
    setNotice(t('team.inviteSent'))
    setDialog(null)
    return ''
  }

  const updateMemberStatus = (member: TeamMember) => {
    if (member.roleId === 'role_owner') return
    if (member.status === 'pending') {
      setNotice(t('team.resendSent', { name: member.name }))
      return
    }
    const nextStatus: MemberStatus = member.status === 'active' ? 'inactive' : 'active'
    setMembers((current) => current.map((item) => item.id === member.id ? { ...item, status: nextStatus } : item))
    setNotice(`${member.name}: ${t(`team.${nextStatus}`)}`)
  }

  const deleteRole = (role: TeamRole) => {
    if (role.isOwner) return
    if (members.some((member) => member.roleId === role.id)) {
      setNotice(t('team.roleInUse'))
      return
    }
    setRoles((current) => current.filter((item) => item.id !== role.id))
    setNotice(t('team.roleDeleted'))
  }

  const statusTabs: MemberStatus[] = ['active', 'pending', 'inactive']
  const isEmpty = members.length === 0

  return (
    <div className="team-page" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="team-page__header">
        <div>
          <p className="team-page__eyebrow">{t('sidebar.brand')}</p>
          <h1>{t('team.title')}</h1>
          <p className="team-page__subtitle">{t('team.subtitle')}</p>
        </div>
        <span className="team-page__sample"><span />{t('team.sampleData')}</span>
      </header>

      {isEmpty && (
        <section className="team-onboarding" aria-labelledby="team-onboarding-title">
          <h2 id="team-onboarding-title">{t('team.buildTeam')}</h2>
          <div className="team-onboarding__steps">
            {[t('team.stepAdd'), t('team.stepRole'), t('team.stepInvite')].map((step, index) => (
              <div className="team-onboarding__step" key={step}>
                <span>{index + 1}</span><b>{step}</b>
              </div>
            ))}
          </div>
          <button type="button" className="team-button team-button--primary" onClick={() => setDialog('invite')}>
            <UserPlus size={18} aria-hidden="true" />{t('team.addMember')}
          </button>
        </section>
      )}

      <section className="team-stat-grid" aria-label={t('team.title')}>
        <article className="team-stat-card team-stat-card--members">
          <span className="team-stat-card__icon"><Users size={20} aria-hidden="true" /></span>
          <span className="team-stat-card__value">{members.length}</span>
          <span className="team-stat-card__label">{t('team.totalMembers')}</span>
        </article>
        <article className="team-stat-card team-stat-card--roles">
          <span className="team-stat-card__icon"><ShieldCheck size={20} aria-hidden="true" /></span>
          <span className="team-stat-card__value">{roles.length}</span>
          <span className="team-stat-card__label">{t('team.totalRoles')}</span>
        </article>
        <button type="button" className="team-stat-card team-stat-card--action" onClick={() => setDialog('invite')}>
          <span className="team-stat-card__icon"><Plus size={21} aria-hidden="true" /></span>
          <b>{t('team.addMember')}</b>
          <span className="team-stat-card__label">{t('team.members')}</span>
        </button>
        <button type="button" className="team-stat-card team-stat-card--action" onClick={() => openRoleDialog(null)}>
          <span className="team-stat-card__icon"><Plus size={21} aria-hidden="true" /></span>
          <b>{t('team.addRole')}</b>
          <span className="team-stat-card__label">{t('team.roles')}</span>
        </button>
      </section>

      <section className="team-panel" aria-labelledby="team-members-title">
        <div className="team-section-heading">
          <div>
            <h2 id="team-members-title">{t('team.members')}</h2>
            <p>{t('team.membersDescription')}</p>
          </div>
          <button type="button" className="team-button team-button--secondary" onClick={() => setDialog('invite')}>
            <UserPlus size={17} aria-hidden="true" />{t('team.addMember')}
          </button>
        </div>

        <div className="team-count-grid" aria-label={t('team.memberStatuses')}>
          {statusTabs.map((item) => (
            <button
              type="button"
              className={`team-count-card team-count-card--${item}${status === item ? ' is-selected' : ''}`}
              key={item}
              onClick={() => setStatus(item)}
              aria-pressed={status === item}
            >
              <span className="team-count-card__label">
                <span className="team-count-card__dot" />{t(`team.${item}`)}
              </span>
              <strong>{counts[item]}</strong>
            </button>
          ))}
        </div>

        <div className="team-toolbar">
          <label className="team-search">
            <Search size={17} aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('team.search')} />
          </label>
          <label className="team-select">
            <span className="team-visually-hidden">{t('team.filterRole')}</span>
            <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
              <option value="">{t('team.filterRole')}</option>
              {roles.map((role) => <option key={role.id} value={role.id}>{getRoleName(role, isRtl)}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
          <label className="team-select">
            <span className="team-visually-hidden">{t('team.filterFarm')}</span>
            <select value={farmFilter} onChange={(event) => setFarmFilter(event.target.value)}>
              <option value="">{t('team.filterFarm')}</option>
              {farms.map((farm) => <option key={farm.id} value={farm.id}>{isRtl ? farm.nameAr : farm.name}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        </div>

        {visibleMembers.length ? (
          <div className="team-table-wrap">
            <table className="team-table">
              <thead>
                <tr>
                  <th>{t('team.member')}</th>
                  <th>{t('team.role')}</th>
                  <th>{t('team.farmAccess')}</th>
                  <th>{t('team.lastActive')}</th>
                  <th><span className="team-visually-hidden">{t('team.actions')}</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleMembers.map((member) => {
                  const role = roles.find((item) => item.id === member.roleId)
                  const farmLabel = member.farmAccess.mode === 'all'
                    ? t('team.allFarms')
                    : member.farmAccess.farmIds.map((id) => {
                      const farm = farms.find((item) => item.id === id)
                      return farm ? (isRtl ? farm.nameAr : farm.name) : ''
                    }).filter(Boolean).join(', ')
                  return (
                    <tr key={member.id}>
                      <td>
                        <div className="team-member">
                          <span className="team-avatar">{member.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
                          <span><b>{member.name}</b><small>{member.email}</small></span>
                        </div>
                      </td>
                      <td><span className={`team-role-chip${role?.isOwner ? ' team-role-chip--owner' : ''}`}>{role && getRoleName(role, isRtl)}</span></td>
                      <td><span className="team-farm-label"><Leaf size={14} aria-hidden="true" />{farmLabel || t('team.chooseFarms')}</span></td>
                      <td>{member.lastActiveAt ? new Intl.DateTimeFormat(isRtl ? 'ar' : 'en', { dateStyle: 'medium' }).format(new Date(member.lastActiveAt)) : t('team.never')}</td>
                      <td>
                        {member.roleId === 'role_owner' ? (
                          <span className="team-locked-label"><LockKeyhole size={14} aria-hidden="true" />{t('team.ownerLocked')}</span>
                        ) : (
                          <button
                            type="button"
                            className="team-row-action"
                            onClick={() => updateMemberStatus(member)}
                          >
                            {member.status === 'pending'
                              ? t('team.resend')
                              : t(member.status === 'active' ? 'team.deactivate' : 'team.activate')}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="team-empty">
            <span className="team-empty__icon"><Users size={23} aria-hidden="true" /></span>
            <h3>{t('team.noMembers')}</h3>
            <p>{t('team.noMembersDescription')}</p>
            <button type="button" className="team-button team-button--primary" onClick={() => setDialog('invite')}>
              <UserPlus size={17} aria-hidden="true" />{t('team.addMember')}
            </button>
          </div>
        )}
      </section>

      <section className="team-roles-section" aria-labelledby="team-roles-title">
        <div className="team-section-heading">
          <div>
            <h2 id="team-roles-title">{t('team.roles')}</h2>
            <p>{t('team.rolesDescription')}</p>
          </div>
          <button type="button" className="team-button team-button--secondary" onClick={() => openRoleDialog(null)}>
            <Plus size={17} aria-hidden="true" />{t('team.addRole')}
          </button>
        </div>
        <div className="team-role-grid">
          {roles.map((role) => {
            const assignedCount = members.filter((member) => member.roleId === role.id).length
            const permissionSummary = permissionModules
              .map((module) => ({
                name: t(`team.${module.key}`),
                count: role.permissions.includes('*')
                  ? module.permissions.length
                  : module.permissions.filter((permission) => role.permissions.includes(permission)).length,
              }))
              .filter((module) => module.count > 0)
            const moreCount = Math.max(0, permissionSummary.length - 4)
            return (
              <article className="team-role-card" key={role.id}>
                <div className="team-role-card__top">
                  <span className={`team-role-card__icon${role.isOwner ? ' team-role-card__icon--owner' : ''}`}>
                    {role.isOwner ? <LockKeyhole size={18} aria-hidden="true" /> : <ShieldCheck size={19} aria-hidden="true" />}
                  </span>
                  <span className={`team-role-type${role.isCustom ? ' is-custom' : ''}`}>
                    {role.isOwner ? t('team.locked') : t(role.isCustom ? 'team.custom' : 'team.defaults')}
                  </span>
                </div>
                <h3>{getRoleName(role, isRtl)}</h3>
                <p className="team-role-card__description">{getRoleDescription(role, isRtl)}</p>
                <div className="team-permission-list">
                  {permissionSummary.slice(0, 4).map((module) => (
                    <span className="team-permission-chip" key={module.name}>{module.name} ({module.count})</span>
                  ))}
                  {moreCount > 0 && <span className="team-permission-chip team-permission-chip--more">+{moreCount} {t('team.more')}</span>}
                </div>
                <div className="team-role-card__footer">
                  <span><Users size={15} aria-hidden="true" />{t('team.membersCount', { count: assignedCount })}</span>
                  {role.isOwner ? (
                    <span className="team-locked-label"><LockKeyhole size={13} aria-hidden="true" />{t('team.ownerLocked')}</span>
                  ) : (
                    <div className="team-role-actions">
                      <button type="button" aria-label={`${t('team.edit')} ${getRoleName(role, isRtl)}`} onClick={() => openRoleDialog(role)}>
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${t('team.clone')} ${getRoleName(role, isRtl)}`}
                        onClick={() => openRoleDialog({ ...role, id: '', name: `${role.name} ${t('team.copySuffix')}`, nameAr: `${role.nameAr} (نسخة)`, isCustom: true })}
                      >
                        <Copy size={15} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`${t('team.delete')} ${getRoleName(role, isRtl)}`} onClick={() => deleteRole(role)}>
                        <X size={16} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {notice && (
        <div className="team-notice" role="status">
          <Check size={17} aria-hidden="true" />{notice}
          <button type="button" aria-label={t('team.dismissNotice')} onClick={() => setNotice('')}><X size={16} /></button>
        </div>
      )}

      {dialog === 'invite' && (
        <InviteDialog
          roles={roles.filter((role) => !role.isOwner)}
          isRtl={isRtl}
          onClose={() => setDialog(null)}
          onCreateRole={() => openRoleDialog(null, true)}
          onSubmit={inviteMember}
        />
      )}
      {dialog === 'role' && (
        <RoleDialog
          roles={roles}
          role={editingRole}
          isRtl={isRtl}
          onClose={() => setDialog(roleFromInvite ? 'invite' : null)}
          onSave={saveRole}
        />
      )}
    </div>
  )
}

type DialogProps = { title: string; subtitle?: string; onClose: () => void; children: ReactNode; className?: string }

function Dialog({ title, subtitle, onClose, children, className = '' }: DialogProps) {
  const { t } = useTranslation()
  return (
    <div className="team-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`team-dialog ${className}`} role="dialog" aria-modal="true" aria-labelledby="team-dialog-title">
        <header className="team-dialog__header">
          <div className="team-dialog__mark"><Leaf size={20} aria-hidden="true" /></div>
          <div><h2 id="team-dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button type="button" className="team-dialog__close" onClick={onClose} aria-label={t('team.close')}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}

type InviteDialogProps = {
  roles: TeamRole[]
  isRtl: boolean
  onClose: () => void
  onCreateRole: () => void
  onSubmit: (member: Omit<TeamMember, 'id' | 'status' | 'lastActiveAt'>) => string
}

function InviteDialog({ roles, isRtl, onClose, onCreateRole, onSubmit }: InviteDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [roleId, setRoleId] = useState(roles[0]?.id ?? '')
  const [farmMode, setFarmMode] = useState<'all' | 'selected'>('all')
  const [farmIds, setFarmIds] = useState<string[]>([])
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = onSubmit({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      roleId,
      farmAccess: { mode: farmMode, farmIds: farmMode === 'all' ? [] : farmIds },
    })
    if (result) setError(result)
  }

  return (
    <Dialog title={t('team.inviteTitle')} subtitle={t('team.inviteSubtitle')} onClose={onClose} className="team-dialog--invite">
      <form className="team-dialog__body" onSubmit={handleSubmit}>
        <label className="team-field">
          <span>{t('team.name')} <b>*</b></span>
          <input required value={name} onChange={(event) => setName(event.target.value)} placeholder={t('team.namePlaceholder')} autoFocus />
        </label>
        <label className="team-field">
          <span>{t('team.email')} <b>*</b></span>
          <span className="team-input-with-icon"><Mail size={17} aria-hidden="true" /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" /></span>
        </label>
        <label className="team-field">
          <span>{t('team.phone')}</span>
          <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+20" />
        </label>
        <div className="team-field">
          <div className="team-field__label-row">
            <label htmlFor="team-invite-role">{t('team.assignRole')} <b>*</b></label>
            <button type="button" className="team-text-button" onClick={onCreateRole}><Plus size={14} />{t('team.createRoleShortcut')}</button>
          </div>
          <span className="team-select team-select--wide">
            <select id="team-invite-role" value={roleId} onChange={(event) => setRoleId(event.target.value)} required>
              <option value="" disabled>{t('team.chooseRole')}</option>
              {roles.map((role) => <option value={role.id} key={role.id}>{getRoleName(role, isRtl)}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </div>
        <fieldset className="team-field team-farm-picker">
          <legend>{t('team.farmScope')}</legend>
          <div className="team-radio-row">
            <label><input type="radio" name="farm-mode" checked={farmMode === 'all'} onChange={() => setFarmMode('all')} />{t('team.allFarms')}</label>
            <label><input type="radio" name="farm-mode" checked={farmMode === 'selected'} onChange={() => setFarmMode('selected')} />{t('team.selectedFarms')}</label>
          </div>
          {farmMode === 'selected' && (
            <div className="team-farm-options">
              {farms.map((farm) => (
                <label key={farm.id}>
                  <input
                    type="checkbox"
                    checked={farmIds.includes(farm.id)}
                    onChange={(event) => setFarmIds((current) => event.target.checked
                      ? [...current, farm.id]
                      : current.filter((id) => id !== farm.id))}
                  />
                  {isRtl ? farm.nameAr : farm.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <div className="team-invite-note">
          <span><CircleHelp size={17} aria-hidden="true" /></span>
          <div><b>{t('team.invitationInfoTitle')}</b><p>{t('team.invitationInfo')}</p></div>
        </div>
        {error && <p className="team-form-error" role="alert">{error}</p>}
        <footer className="team-dialog__footer">
          <button type="button" className="team-button team-button--secondary" onClick={onClose}>{t('team.cancel')}</button>
          <button type="submit" className="team-button team-button--primary"><UserPlus size={17} aria-hidden="true" />{t('team.sendInvite')}</button>
        </footer>
      </form>
    </Dialog>
  )
}

type RoleDialogProps = {
  roles: TeamRole[]
  role: TeamRole | null
  isRtl: boolean
  onClose: () => void
  onSave: (role: TeamRole) => void
}

function RoleDialog({ roles, role, isRtl, onClose, onSave }: RoleDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState(role?.name ?? '')
  const [description, setDescription] = useState(role?.description ?? '')
  const [nameAr, setNameAr] = useState(role?.nameAr ?? '')
  const [descriptionAr, setDescriptionAr] = useState(role?.descriptionAr ?? '')
  const [templates, setTemplates] = useState<string[]>([])
  const [extras, setExtras] = useState<string[]>(role?.permissions.filter((permission) => permission !== '*') ?? [])
  const [excluded, setExcluded] = useState<string[]>([])

  const templatePermissions = useMemo(() => new Set(
    roles.filter((item) => templates.includes(item.id)).flatMap((item) => item.permissions.filter((permission) => permission !== '*')),
  ), [roles, templates])
  const selectedPermissions = useMemo(() => new Set([
    ...extras,
    ...[...templatePermissions].filter((permission) => !excluded.includes(permission)),
  ]), [excluded, extras, templatePermissions])

  const toggleTemplate = (id: string, checked: boolean) => {
    setTemplates((current) => checked ? [...current, id] : current.filter((item) => item !== id))
  }

  const togglePermission = (permission: string) => {
    const isSelected = selectedPermissions.has(permission)
    const inherited = templatePermissions.has(permission)
    if (isSelected) {
      setExtras((current) => current.filter((item) => item !== permission))
      if (inherited) setExcluded((current) => current.includes(permission) ? current : [...current, permission])
    } else if (inherited) {
      setExcluded((current) => current.filter((item) => item !== permission))
    } else {
      setExtras((current) => current.includes(permission) ? current : [...current, permission])
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      id: role?.id || `custom_${Date.now()}`,
      name: name.trim(),
      nameAr: nameAr.trim() || name.trim(),
      description: description.trim(),
      descriptionAr: descriptionAr.trim() || description.trim(),
      isOwner: false,
      isCustom: role?.isCustom ?? true,
      permissions: [...selectedPermissions],
    })
  }

  return (
    <Dialog
      title={role?.id ? t('team.editRoleTitle') : t('team.roleTitle')}
      onClose={onClose}
      className="team-dialog--role"
    >
      <form className="team-dialog__body" onSubmit={handleSubmit}>
        <label className="team-field">
          <span>{t('team.roleName')} <b>*</b></span>
          <input required value={name} onChange={(event) => setName(event.target.value)} autoFocus />
        </label>
        {isRtl && (
          <label className="team-field">
            <span>{t('team.roleNameArabic')}</span>
            <input value={nameAr} onChange={(event) => setNameAr(event.target.value)} dir="rtl" />
          </label>
        )}
        <label className="team-field">
          <span>{t('team.description')}</span>
          <textarea rows={2} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        {isRtl && (
          <label className="team-field">
            <span>{t('team.roleDescriptionArabic')}</span>
            <textarea rows={2} value={descriptionAr} onChange={(event) => setDescriptionAr(event.target.value)} dir="rtl" />
          </label>
        )}
        <label className="team-field">
          <span>{t('team.startFrom')}</span>
          <span className="team-select team-select--wide">
            <select value="" onChange={(event) => {
              if (event.target.value) toggleTemplate(event.target.value, !templates.includes(event.target.value))
            }}>
              <option value="">{t('team.scratch')}</option>
              {roles.filter((item) => !item.isOwner && !templates.includes(item.id)).map((item) => (
                <option key={item.id} value={item.id}>{getRoleName(item, isRtl)}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
          {templates.length > 0 && (
            <div className="team-template-chips">
              {templates.map((id) => {
                const template = roles.find((item) => item.id === id)
                return template ? (
                  <button type="button" key={id} onClick={() => toggleTemplate(id, false)}>
                    {getRoleName(template, isRtl)}<X size={13} />
                  </button>
                ) : null
              })}
            </div>
          )}
        </label>
        <div className="team-permission-heading">
          <div><h3>{t('team.permissions')}</h3><span>{t('team.permissionCount', { count: selectedPermissions.size })}</span></div>
          <p><LockKeyhole size={14} aria-hidden="true" />{t('team.ownerOnly')}</p>
        </div>
        <div className="team-permission-groups">
          {permissionModules.map((module) => (
            <details className="team-permission-group" key={module.key}>
              <summary><span>{t(`team.${module.key}`)}</span><ChevronDown size={16} aria-hidden="true" /></summary>
              <div className="team-permission-group__items">
                {module.permissions.map((permission) => (
                  <label key={permission}>
                    <input type="checkbox" checked={selectedPermissions.has(permission)} onChange={() => togglePermission(permission)} />
                    <span>{t(`team.${permissionLabels[permission]}`)}</span>
                    <small>{permission}</small>
                  </label>
                ))}
              </div>
            </details>
          ))}
        </div>
        <footer className="team-dialog__footer">
          <button type="button" className="team-button team-button--secondary" onClick={onClose}>{t('team.cancel')}</button>
          <button type="submit" className="team-button team-button--primary">{t('team.saveRole')}</button>
        </footer>
      </form>
    </Dialog>
  )
}

export default TeamPage
