import type { Farm } from '../../features/header/types'

const mockDocumentUrl = (contents: string) => (
  `data:text/plain;charset=utf-8,${encodeURIComponent(contents)}`
)

export const MOCK_FARMS: Farm[] = [
  {
    id: 'farm-north',
    nameKey: 'header.farms.north',
    locationKey: 'header.locations.north',
    name: 'North Valley Farm',
    location: 'Fayoum, Egypt',
    size: 48,
    areaUnit: 'acre',
    soilType: 'clay-loam',
    mainCrops: ['Wheat', 'Corn', 'Tomatoes'],
    description: 'Open-field crop production with a small protected growing area.',
    documents: [
      {
        id: 'north-deed',
        type: 'ownership_deed',
        name: 'North Valley ownership deed (mock).txt',
        uploadedAt: '2025-01-15',
        fileUrl: mockDocumentUrl('Mock ownership deed for North Valley Farm'),
      },
      {
        id: 'north-license',
        type: 'farm_license',
        name: 'North Valley farm license (mock).txt',
        uploadedAt: '2025-02-02',
        fileUrl: mockDocumentUrl('Mock farm license for North Valley Farm'),
      },
      {
        id: 'north-soil',
        type: 'soil_analysis',
        name: 'North Valley soil analysis (mock).txt',
        uploadedAt: '2025-03-08',
        fileUrl: mockDocumentUrl('Mock soil analysis for North Valley Farm'),
      },
    ],
    insuranceSummary: {
      policyNumber: 'PG-AG-10482',
      status: 'active',
      expiresAt: '2027-06-30',
    },
  },
  {
    id: 'farm-greenhouse',
    nameKey: 'header.farms.greenhouse',
    locationKey: 'header.locations.greenhouse',
    name: 'Greenhouse Farm',
    location: 'Cairo Governorate, Egypt',
    size: 3200,
    areaUnit: 'm2',
    soilType: 'sandy-loam',
    mainCrops: ['Cucumbers', 'Sweet peppers'],
    description: 'Climate-controlled greenhouse focused on fresh vegetables.',
    documents: [
      {
        id: 'greenhouse-license',
        type: 'farm_license',
        name: 'Greenhouse farm license (mock).txt',
        uploadedAt: '2025-04-12',
        fileUrl: mockDocumentUrl('Mock farm license for Greenhouse Farm'),
      },
      {
        id: 'greenhouse-soil',
        type: 'soil_analysis',
        name: 'Greenhouse soil analysis (mock).txt',
        uploadedAt: '2025-04-18',
        fileUrl: mockDocumentUrl('Mock soil analysis for Greenhouse Farm'),
      },
    ],
    insuranceSummary: {
      policyNumber: 'PG-AG-20931',
      status: 'active',
      expiresAt: '2027-11-12',
    },
  },
  {
    id: 'farm-west',
    nameKey: 'header.farms.west',
    locationKey: 'header.locations.west',
    name: 'West Plains Farm',
    location: 'Giza, Egypt',
    size: 72,
    areaUnit: 'acre',
    soilType: 'loam',
    mainCrops: ['Olives', 'Grapes'],
    description: 'Mixed orchard and open fields on the western plain.',
    documents: [
      {
        id: 'west-deed',
        type: 'ownership_deed',
        name: 'West Plains ownership deed (mock).txt',
        uploadedAt: '2024-10-20',
        fileUrl: mockDocumentUrl('Mock ownership deed for West Plains Farm'),
      },
      {
        id: 'west-license',
        type: 'farm_license',
        name: 'West Plains farm license (mock).txt',
        uploadedAt: '2024-11-04',
        fileUrl: mockDocumentUrl('Mock farm license for West Plains Farm'),
      },
    ],
    insuranceSummary: {
      policyNumber: 'PG-AG-07731',
      status: 'expired',
      expiresAt: '2025-12-01',
    },
  },
]
