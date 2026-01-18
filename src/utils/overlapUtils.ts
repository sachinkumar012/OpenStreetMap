import * as turf from "@turf/turf";
import type { Feature, Polygon } from "geojson";

export type OverlapResult =
    | { status: "allowed"; geometry: Feature<Polygon> }
    | { status: "trimmed"; geometry: Feature<Polygon> }
    | { status: "blocked"; reason: string };

/**
 * Quick check if it's a polygon. multi-polys are allowed too.
 */
export function isPolygonal(feature: Feature): boolean {
    return (
        feature.geometry.type === "Polygon" ||
        feature.geometry.type === "MultiPolygon"
    );
}

/**
 * Core Logic:
 * We want to prevent shapes from overlapping, but allow "cutting" into them.
 * 
 * Strategy:
 * 1. If it fully strictly contains another shape -> Block (simpler than dealing with holes)
 * 2. If it overlaps -> Subtract the overlap (Trim)
 * 
 * Note: Performance is O(N) which is fine for < 100 shapes. 
 * If we scale, we should use an RBush index here.
 */
export function handlePolygonOverlap(
    newFeature: Feature<Polygon>,
    existingFeatures: Feature<Polygon>[]
): OverlapResult {

    let currentPoly = newFeature;
    let wasTrimmed = false;

    for (const existing of existingFeatures) {
        try {
            // 1. BLOCK: Don't allow swallowing existing shapes
            // We cast to 'any' because strict GeoJSON types fight with Turf sometimes
            if (turf.booleanContains(currentPoly as any, existing as any)) {
                return {
                    status: "blocked",
                    reason: "Cannot fully enclose an existing shape."
                };
            }

            // 2. TRIM: If we hit something, cut it out
            if (turf.booleanIntersects(currentPoly as any, existing as any)) {

                // Use difference to subtract 'existing' from 'currentPoly'
                const diff = turf.difference(
                    turf.featureCollection([currentPoly as any, existing as any])
                );

                // Sanity check: if diff failed or result isn't a polygon anymore (e.g. completely disappears)
                if (!diff || (diff.geometry.type !== "Polygon" && diff.geometry.type !== "MultiPolygon")) {
                    return {
                        status: "blocked",
                        reason: "Overlap would result in invalid geometry."
                    };
                }

                // It worked, update our current shape and keep checking against others
                currentPoly = diff as Feature<Polygon>;
                wasTrimmed = true;
            }

        } catch (err) {
            console.warn("Turf check failed on shape:", existing.properties?.id, err);
            // Fail safe: if math breaks, better to block than save corrupt data
            return {
                status: "blocked",
                reason: "Complex geometry error. Try drawing simpler shapes."
            };
        }
    }

    return {
        status: wasTrimmed ? "trimmed" : "allowed",
        geometry: currentPoly
    };
}
