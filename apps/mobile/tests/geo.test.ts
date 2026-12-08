import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  MIN_SEGMENT_METERS,
  accuracyQuality,
  boundsOf,
  chainDistanceMeters,
  haversineMeters,
  toKm,
} from '../src/lib/geo.ts';

test('haversine returns zero for identical points', () => {
  const point = { lat: 22.2426, lng: 76.1509 };
  assert.equal(haversineMeters(point, point), 0);
});

test('haversine matches a known distance', () => {
  // Omkareshwar to Maheshwar, roughly 50 km straight line.
  const omkareshwar = { lat: 22.2426, lng: 76.1509 };
  const maheshwar = { lat: 22.1766, lng: 75.5878 };

  const meters = haversineMeters(omkareshwar, maheshwar);
  assert.ok(meters > 57_000 && meters < 59_000, `got ${meters}`);
});

test('haversine is symmetric', () => {
  const a = { lat: 22.0, lng: 76.0 };
  const b = { lat: 23.0, lng: 77.0 };
  assert.equal(haversineMeters(a, b), haversineMeters(b, a));
});

test('chain distance sums consecutive legs', () => {
  const points = [
    { lat: 22.0, lng: 76.0 },
    { lat: 22.1, lng: 76.0 },
    { lat: 22.2, lng: 76.0 },
  ];
  const total = chainDistanceMeters(points);
  const expected =
    haversineMeters(points[0], points[1]) + haversineMeters(points[1], points[2]);

  assert.ok(Math.abs(total - expected) < 0.001);
});

test('chain distance ignores GPS scatter below the threshold', () => {
  // Two pins a few metres apart: standing still, not walking.
  const points = [
    { lat: 22.0, lng: 76.0 },
    { lat: 22.00005, lng: 76.00005 },
  ];
  assert.ok(haversineMeters(points[0], points[1]) < MIN_SEGMENT_METERS);
  assert.equal(chainDistanceMeters(points), 0);
});

test('chain distance of fewer than two points is zero', () => {
  assert.equal(chainDistanceMeters([]), 0);
  assert.equal(chainDistanceMeters([{ lat: 22, lng: 76 }]), 0);
});

test('toKm formats without inventing precision', () => {
  assert.equal(toKm(0), '0');
  assert.equal(toKm(1500), '1.5');
  assert.equal(toKm(150_000), '150');
});

test('bounds cover every point', () => {
  const points = [
    { lat: 22.0, lng: 76.0 },
    { lat: 23.5, lng: 77.5 },
    { lat: 21.0, lng: 75.0 },
  ];
  const bounds = boundsOf(points, 0);
  assert.ok(bounds);

  const [west, south, east, north] = bounds.bbox;
  for (const point of points) {
    assert.ok(point.lng >= west && point.lng <= east);
    assert.ok(point.lat >= south && point.lat <= north);
  }
});

test('bounds of no points is null', () => {
  assert.equal(boundsOf([]), null);
});

test('accuracy buckets', () => {
  assert.equal(accuracyQuality(10), 'good');
  assert.equal(accuracyQuality(30), 'good');
  assert.equal(accuracyQuality(75), 'fair');
  assert.equal(accuracyQuality(500), 'poor');
  assert.equal(accuracyQuality(null), 'poor');
});
