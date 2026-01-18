import type { DrawnShape, ShapeType } from '../types/shapes';
import { v4 as uuidv4 } from 'uuid';

/**
 * Converts a Leaflet layer to our custom DrawnShape feature.
 * @param layer The Leaflet layer (Polygon, Rectangle, Circle, Polyline)
 * @param type The shape type
 */
export const createShapeFromLayer = (layer: any, type: ShapeType): DrawnShape | null => {
    // Leaflet draw adds a 'layerType' but we pass it explicitly for safety

    let geoJson = layer.toGeoJSON();

    // For circles, Leaflet exports a Point. We need to preserve radius.
    if (type === 'circle') {
        // GeoJSON Point doesn't have radius. We add it to properties.
        const radius = layer.getRadius();
        geoJson.properties = { ...geoJson.properties, radius };
    }

    const id = uuidv4();
    const timestamp = Date.now();

    const shape: DrawnShape = {
        ...geoJson,
        id, // Root level ID for some geojson specs, but usually feature.id
        properties: {
            ...geoJson.properties,
            id,
            shapeType: type,
            createdAt: timestamp,
        },
    };

    return shape;
};
