export interface Farm {
  id: string
  nameKey: string
  locationKey: string
  name: string
  location: string
  size: number
  areaUnit: FarmAreaUnit
  soilType: string
  mainCrops: string[]
  description?: string
  imageUrl?: string
  documents: FarmDocument[]
  insuranceSummary?: FarmInsuranceSummary
}

export type FarmAreaUnit = 'm2' | 'acre'
export type FarmDocumentType = 'ownership_deed' | 'farm_license' | 'soil_analysis'

export interface FarmDocument {
  id: string
  type: FarmDocumentType
  name: string
  uploadedAt: string
  fileUrl: string
}

export interface FarmInsuranceSummary {
  policyNumber: string
  status: 'active' | 'expired'
  expiresAt: string
}

export type DeviceStatus = 'online' | 'offline' | 'unknown'

export interface Device {
  id: string
  farmId: string
  nameKey: string
  zoneKey: string
  controlsKeys: string[]
  status: DeviceStatus
  lastSeen: string | null
}

export type NotificationType = 'devices' | 'irrigation' | 'orders'

export interface AppNotification {
  id: string
  type: NotificationType
  titleKey: string
  messageKey: string
  createdAt: string
  read: boolean
}

export interface UserSummary {
  nameKey: string
  firstName: string
  lastName: string
  email: string
  initials: string
}

export type SystemStatusState = 'online' | 'partial' | 'offline' | 'unknown'

export interface DeviceStatusSummary {
  connected: number
  total: number
  state: SystemStatusState
}
