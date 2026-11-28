/**
 * Mock farm context — three zones, each with a different crop and growth
 * stage, so crop-aware rules and "affected zone" display get exercised
 * even before a real crop/zone API exists. Every value here is sample
 * data (see isSampleData in api/weather.api.ts).
 */

export interface MockZone {
  id: string;
  name: string;
  cropId: string;
  cropName: string;
  stageId: string;
  stageName: string;
  latitude: number;
  longitude: number;
}

export interface MockFarmContext {
  farmId: string;
  location: { latitude: number; longitude: number };
  zones: MockZone[];
}

export const MOCK_FARM_ID = "mock-farm-001";

export const mockFarmContext: MockFarmContext = {
  farmId: MOCK_FARM_ID,
  // Nile Delta coordinates — plausible for an Egypt-based farm
  location: { latitude: 30.8025, longitude: 31.0 },
  zones: [
    {
      id: "zone-1",
      name: "Zone 1",
      cropId: "tomato",
      cropName: "Tomato",
      stageId: "flowering",
      stageName: "Flowering",
      latitude: 30.803,
      longitude: 31.001,
    },
    {
      id: "zone-2",
      name: "Zone 2",
      cropId: "cucumber",
      cropName: "Cucumber",
      stageId: "vegetative",
      stageName: "Vegetative growth",
      latitude: 30.802,
      longitude: 30.999,
    },
    {
      id: "zone-3",
      name: "Zone 3",
      cropId: "wheat",
      cropName: "Wheat",
      stageId: "germination",
      stageName: "Germination",
      latitude: 30.804,
      longitude: 31.0,
    },
  ],
};

export function findZone(zoneId: string): MockZone | undefined {
  return mockFarmContext.zones.find((z) => z.id === zoneId);
}
