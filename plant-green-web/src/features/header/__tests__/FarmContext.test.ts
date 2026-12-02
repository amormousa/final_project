import { describe, expect, it } from 'vitest'
import type { Farm } from '../types'
import { persistDefaultFarmId, persistFarmId, readPersistedFarmId, resolveSelectedFarmId } from '../context/farmStorage'

describe('FarmContext persistence helpers', () => {
  const createFarm = (id: string, nameKey: string, locationKey: string): Farm => ({
    id,
    nameKey,
    locationKey,
    name: id,
    location: 'Test location',
    size: 1,
    areaUnit: 'acre',
    soilType: 'loam',
    mainCrops: [],
    documents: [],
  })

  const farms: Farm[] = [
    createFarm('farm-one', 'farm.one', 'location.one'),
    createFarm('farm-two', 'farm.two', 'location.two'),
  ]

  it('falls back to the first farm when storage has no selection', () => {
    const storedId = null
    const selectedId = resolveSelectedFarmId(farms, storedId)
    expect(selectedId).toBe('farm-one')
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    }
    const updatedStoredId = persistDefaultFarmId(storage, selectedId!)
    expect(updatedStoredId).toBe('farm-one')
    expect(readPersistedFarmId(storage)).toBe(updatedStoredId)
  })

  it('keeps a valid persisted selection and replaces stale ids', () => {
    expect(resolveSelectedFarmId(farms, 'farm-two')).toBe('farm-two')
    expect(resolveSelectedFarmId(farms, 'removed-farm')).toBe('farm-one')
  })

  it('persists and reads the selected farm id', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    }
    persistFarmId(storage, 'farm-two')
    expect(readPersistedFarmId(storage)).toBe('farm-two')
    persistFarmId(storage, null)
    expect(readPersistedFarmId(storage)).toBeNull()
  })
})
