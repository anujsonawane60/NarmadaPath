import { StyleSheet, View } from 'react-native';

import { boundsOf, type LatLng } from '../lib/geo';
import { colors, radius } from '../theme';

/**
 * MapLibre is loaded through `require` rather than a static import so that a
 * device where the native module is missing or incompatible throws here, where
 * the caller's error boundary can catch it — not at module-evaluation time,
 * which would take the whole bundle down.
 */
type MapLibreModule = typeof import('@maplibre/maplibre-react-native');

let maplibre: MapLibreModule | null = null;
let loadFailed = false;

function loadMapLibre(): MapLibreModule | null {
  if (maplibre || loadFailed) return maplibre;
  try {
    maplibre = require('@maplibre/maplibre-react-native') as MapLibreModule;
  } catch {
    loadFailed = true;
  }
  return maplibre;
}

export function isMapAvailable(): boolean {
  return loadMapLibre() != null;
}

/** A raster style built from whatever tile URL is configured in Settings. */
function rasterStyle(tileUrl: string) {
  return {
    version: 8 as const,
    sources: {
      basemap: {
        type: 'raster' as const,
        tiles: [tileUrl],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors',
      },
    },
    layers: [
      { id: 'basemap', type: 'raster' as const, source: 'basemap' },
    ],
  };
}

export function RouteMap({
  points,
  tileUrl,
}: {
  points: LatLng[];
  tileUrl: string;
}) {
  const module = loadMapLibre();
  if (!module) throw new Error('MapLibre native module unavailable');

  const { Camera, GeoJSONSource, Layer, Map, Marker } = module;
  const bounds = boundsOf(points);

  const lineFeature = {
    type: 'FeatureCollection' as const,
    features:
      points.length >= 2
        ? [
            {
              type: 'Feature' as const,
              properties: {},
              geometry: {
                type: 'LineString' as const,
                coordinates: points.map((p) => [p.lng, p.lat]),
              },
            },
          ]
        : [],
  };

  return (
    <View style={styles.container}>
      <Map style={styles.map} mapStyle={rasterStyle(tileUrl)} logo={false} attribution>
        <Camera
          initialViewState={
            bounds && points.length >= 2
              ? { bounds: bounds.bbox }
              : {
                  center: bounds?.center ?? [76.15, 22.24], // Omkareshwar
                  zoom: points.length === 1 ? 12 : 7,
                }
          }
        />

        {points.length >= 2 ? (
          <GeoJSONSource id="route" data={lineFeature}>
            <Layer
              id="route-line"
              type="line"
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              paint={{
                'line-color': colors.primary,
                'line-width': 4,
                'line-opacity': 0.9,
              }}
            />
          </GeoJSONSource>
        ) : null}

        {points.map((point, index) => (
          <Marker key={`${point.lat},${point.lng},${index}`} lngLat={[point.lng, point.lat]}>
            <View
              style={[
                styles.marker,
                index === 0 && styles.markerStart,
                index === points.length - 1 && styles.markerLatest,
              ]}
            />
          </Marker>
        ))}
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  map: {
    flex: 1,
  },
  marker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.river,
    borderWidth: 2,
    borderColor: colors.white,
  },
  markerStart: {
    backgroundColor: colors.success,
  },
  /** The newest pin is the one family members look for first. */
  markerLatest: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    borderWidth: 3,
  },
});
