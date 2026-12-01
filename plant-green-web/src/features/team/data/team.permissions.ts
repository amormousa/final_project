import type { PermissionDefinition, PermissionKey, PermissionModule, TeamRole } from '../types/team.types'

const permission = (key: PermissionKey, labelKey: string, ownerOnly = false): PermissionDefinition => ({
  key,
  labelKey,
  ownerOnly,
})

export const TEAM_PERMISSION_MODULES: PermissionModule[] = [
  { key: 'farmsModule', permissions: [
    permission('farms.view', 'view'),
    permission('farms.edit', 'editAccess'),
    permission('farms.profile.edit', 'editAccess'),
    permission('farms.delete', 'delete', true),
  ] },
  { key: 'zonesModule', permissions: [
    permission('zones.view', 'view'),
    permission('zones.edit', 'editAccess'),
  ] },
  { key: 'soilModule', permissions: [
    permission('soil.view', 'view'),
    permission('soil.export', 'export'),
    permission('soil.thresholds.edit', 'thresholds'),
  ] },
  { key: 'irrigationModule', permissions: [
    permission('devices.view', 'view'),
    permission('irrigation.manual', 'manualIrrigation'),
    permission('irrigation.schedule.edit', 'scheduleIrrigation'),
    permission('irrigation.ai.approve', 'approveAi'),
  ] },
  { key: 'aiModule', permissions: [
    permission('ai.assistant', 'view'),
    permission('ai.diagnosis', 'view'),
    permission('planner.edit', 'editAccess'),
    permission('reports.view', 'view'),
    permission('reports.export', 'export'),
  ] },
  { key: 'financeModule', permissions: [
    permission('subs.view', 'view'),
    permission('subs.manage', 'manage'),
    permission('payment.methods', 'manage', true),
    permission('insurance.view', 'view'),
    permission('insurance.apply', 'manage'),
  ] },
  { key: 'marketplaceModule', permissions: [
    permission('store.browse', 'browse'),
    permission('store.checkout', 'checkout'),
    permission('orders.view', 'view'),
    permission('orders.cancel', 'manage'),
    permission('returns.request', 'manage'),
  ] },
  { key: 'academyModule', permissions: [permission('academy.view', 'view')] },
  { key: 'teamModule', permissions: [
    permission('team.view', 'view'),
    permission('team.invite', 'manage'),
    permission('team.member.edit', 'editAccess', true),
    permission('team.member.deactivate', 'manage', true),
    permission('roles.manage', 'manage', true),
  ] },
  { key: 'settingsModule', permissions: [
    permission('settings.view', 'view'),
    permission('settings.edit', 'editAccess'),
  ] },
]

export const OWNER_ONLY_PERMISSIONS = TEAM_PERMISSION_MODULES.flatMap((module) =>
  module.permissions.filter((item) => item.ownerOnly).map((item) => item.key),
)

export const ASSIGNABLE_PERMISSION_KEYS = TEAM_PERMISSION_MODULES.flatMap((module) =>
  module.permissions.filter((item) => !item.ownerOnly).map((item) => item.key),
)

const role = (
  id: string,
  name: string,
  nameAr: string,
  description: string,
  descriptionAr: string,
  permissions: PermissionKey[],
  isOwner = false,
): TeamRole => ({
  id,
  name,
  nameAr,
  description,
  descriptionAr,
  isOwner,
  isCustom: false,
  permissions,
})

export const DEFAULT_TEAM_ROLES: TeamRole[] = [
  role('role_owner', 'Farm Owner', 'مالك المزرعة', 'Full access to the farm and team.', 'وصول كامل إلى المزرعة والفريق.',
    TEAM_PERMISSION_MODULES.flatMap((module) => module.permissions.map((item) => item.key)), true),
  role('role_manager', 'Farm Manager', 'مدير المزرعة', 'Runs daily farm operations and team invitations.', 'يدير العمليات اليومية للمزرعة ودعوات الفريق.', [
    'farms.view', 'farms.edit', 'farms.profile.edit', 'zones.view', 'zones.edit', 'soil.view', 'soil.export',
    'soil.thresholds.edit', 'devices.view', 'irrigation.manual', 'irrigation.schedule.edit', 'irrigation.ai.approve',
    'ai.assistant', 'ai.diagnosis', 'planner.edit', 'reports.view', 'reports.export', 'subs.view', 'insurance.view',
    'store.browse', 'store.checkout', 'orders.view', 'orders.cancel', 'returns.request', 'academy.view', 'team.view',
    'team.invite', 'settings.view', 'settings.edit',
  ]),
  role('role_agronomist', 'Agronomist', 'مهندس زراعي', 'Monitors soil, irrigation plans and crop health.', 'يتابع التربة وخطط الري وصحة المحاصيل.', [
    'farms.view', 'zones.view', 'zones.edit', 'soil.view', 'soil.export', 'soil.thresholds.edit', 'devices.view',
    'irrigation.manual', 'irrigation.schedule.edit', 'irrigation.ai.approve', 'ai.assistant', 'ai.diagnosis',
    'planner.edit', 'reports.view', 'reports.export', 'store.browse', 'academy.view',
  ]),
  role('role_operator', 'Irrigation Operator', 'مشغّل الري', 'Works with field devices and manual irrigation.', 'يتعامل مع أجهزة الحقل والري اليدوي.', [
    'farms.view', 'zones.view', 'soil.view', 'soil.thresholds.edit', 'devices.view', 'irrigation.manual',
    'ai.assistant', 'academy.view',
  ]),
  role('role_finance', 'Finance & Purchasing', 'المالية والمشتريات', 'Handles subscriptions, insurance and purchases.', 'يتابع الاشتراكات والتأمين والمشتريات.', [
    'farms.view', 'reports.view', 'reports.export', 'subs.view', 'subs.manage', 'insurance.view', 'insurance.apply',
    'store.browse', 'store.checkout', 'orders.view', 'orders.cancel', 'returns.request', 'academy.view',
  ]),
]
