import { useShapeStore } from '../store/shapeStore';
import { createShapeFromLayer } from '../utils/geoUtils';
import { handlePolygonOverlap, isPolygonal } from '../utils/overlapUtils';
import type { ShapeType } from '../types/shapes';
import * as turf from '@turf/turf';
import type { Feature, Polygon } from 'geojson';

export const useMapDraw = () => {
    const { shapes, addShape } = useShapeStore();

    const onCreated = (e: any) => {
        const { layerType, layer } = e;

        // 1. Convert Leaflet layer to our internal Shape format
        const newShape = createShapeFromLayer(layer, layerType as ShapeType);
        if (!newShape) return;

        // 2. Prepare for Overlap Check
        console.log('New Shape Created:', newShape.geometry.type, newShape.properties.shapeType);

        // We strictly work with Polygons for overlap logic.
        // LineStrings are ignored (always allowed).
        let polygonCandidate: Feature<Polygon> | null = null;

        if (newShape.geometry.type === 'LineString') {
            // Pass through - no overlap check needed for lines
            const result = addShape(newShape);
            if (!result.success) alert(result.message);
            return;
        }

        if (newShape.geometry.type === 'Point' && newShape.properties.shapeType === 'circle') {
            const center = newShape.geometry.coordinates;
            const radiusInMeters = newShape.properties.radius || 0;
            const radiusInKm = radiusInMeters / 1000;

            polygonCandidate = turf.circle(center, radiusInKm, {
                steps: 64,
                properties: newShape.properties
            });
        } else if (isPolygonal(newShape)) {
            // Already a polygon (Rectangle or custom Polygon)
            polygonCandidate = newShape as Feature<Polygon>;
        } else {
            console.warn('Shape rejected: Not recognized as Polygon or Circle', newShape);
        }

        if (!polygonCandidate) {
            console.error('Failed to prepare polygon match candidate');
            return;
        }

        // 3. Filter existing shapes to only check against other Polygons
        // (Circles are stored as Points but conceptually take up space... 
        // Wait, if we store Circles as Points, we can't check overlap against them easily 
        // unless we convert ALL existing circles to polygons too!
        // "Human" logic: simpler to store the POLYGON representation of the circle?
        // OR: We iterate and convert on the fly. Let's do on-the-fly for now to keep store clean.)

        const existingPolygons = shapes.map(s => {
            if (s.geometry.type === 'Point' && s.properties.shapeType === 'circle') {
                const r = s.properties.radius || 0;
                return turf.circle(s.geometry.coordinates, r / 1000, { steps: 64, properties: s.properties });
            }
            return s;
        }).filter(s => isPolygonal(s)) as Feature<Polygon>[];

        // 4. Run the "Hand-Written" Overlap Logic
        const result = handlePolygonOverlap(polygonCandidate, existingPolygons);

        if (result.status === 'blocked') {
            alert(`❌ Blocked: ${result.reason}`);
            // Remove the drawn layer immediately
            // (Caller handles generic layer removal if we don't return success? 
            // Actually DrawControl listens to creating... we might need to manually remove if we don't persist it.
            // But typically Leaflet Draw adds it to the map. We need to rely on the parent/useEffect to clear it?
            // See DrawControl.tsx: it listens to created but doesn't add to drawnItems. 
            // It relies on us adding to store. So we just DON'T add to store.)
            return;
        }

        let finalShape = newShape;

        // 5. Handle Trim
        if (result.status === 'trimmed') {
            console.log('✂️ Shape was trimmed to fit.');
            // The result.geometry is the TRIMMED POLYGON.
            // If original was a Circle, it is now a weird polygon shape (cut circle).
            // We must update the geometry of our shape to match.
            finalShape = {
                ...newShape,
                geometry: result.geometry.geometry
            };
            // If it was a circle, it is no longer a "true" circle (Point+Radius), 
            // strict types might complain if we said circles MUST be points.
            // But DrawnShape allows Polygon. We just update shapeType? 
            // Maybe keep it as 'circle' but geometry is polygon? 
            // "Human" decision: It's a "trimmed circle", effectively a polygon now.
            finalShape.properties.shapeType = 'polygon';
            // (Optional: keep original metadata if needed)
        }

        // 6. Commit to Store
        const addResult = addShape(finalShape);
        if (!addResult.success) {
            alert(addResult.message);
        }
    };

    return { onCreated };
};
