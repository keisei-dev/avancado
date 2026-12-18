import "server-only";

// OpenStreetMap address search (Nominatim)
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

// Vancouver area
const VANCOUVER_BOX = "-123.30,49.35,-122.90,49.15";

export async function geocodeAddress(
  address: string,
): Promise<{ latitude: number; longitude: number } | null> {
  const params = new URLSearchParams({
    q: address,
    format: "jsonv2",
    limit: "1",
    countrycodes: "ca",
    viewbox: VANCOUVER_BOX,
  });

  const response = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: {
      "User-Agent": "Avancado class project",
      "Accept-Language": "en",
    },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Nominatim returned ${response.status}`);

  const results = (await response.json()) as { lat: string; lon: string }[];
  if (!results.length) return null;

  const latitude = Number(Number(results[0].lat).toFixed(6));
  const longitude = Number(Number(results[0].lon).toFixed(6));
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}
