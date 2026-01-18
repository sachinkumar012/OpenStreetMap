import type { Feature, Polygon, LineString, Point } from 'geojson';

export type ShapeType = 'polygon' | 'rectangle' | 'circle' | 'line';

export interface ShapeProperties {
    id: string;
    shapeType: ShapeType;
    createdAt: number;
    radius?: number; // Only for circles
}

// Circles are stored as Points with radius in properties, or their polygon representation.
// For valid GeoJSON export, we usually store the polygon approximation or a Point with meta-data.
// Leaflet-draw outputs a Polygon structure for Circles usually (if configured) or we handle it.
// To keep it simple and "human": store as Point for "Circle" type or Polygon?
// Leaflet Draw event layer for Circle is a Circle object. To GeoJSON it becomes a Point.
// We will use Feature<Geometry, ShapeProperties>.
// But mostly we deal with Polygons (Area) and LineStrings.
// Let's allow Geometry.

export type DrawnShape = Feature<Polygon | LineString | Point, ShapeProperties>;
