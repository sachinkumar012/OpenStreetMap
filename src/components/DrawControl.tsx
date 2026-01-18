import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';
import { useMapDraw } from '../hooks/useMapDraw';

export const DrawControl = () => {
    const map = useMap();
    const { onCreated } = useMapDraw();

    // We use a ref to store the FeatureGroup so we can clean it up
    // even though we don't strictly add result layers to it (we add to Store).
    // But Leaflet Draw needs a FeatureGroup for the 'edit' toolbar generally,
    // even if we disable edit. It's good practice.
    const drawnItemsRef = useRef<L.FeatureGroup | null>(null);

    useEffect(() => {
        if (!map) return;

        // Initialize the FeatureGroup to hold potential drawn items
        // (Even if we don't keep them there)
        const drawnItems = new L.FeatureGroup();
        map.addLayer(drawnItems);
        drawnItemsRef.current = drawnItems;

        // Initialize the Draw Control
        const drawControl = new L.Control.Draw({
            edit: {
                featureGroup: drawnItems,
                edit: false,   // Disable native editing
                remove: false  // Disable native deletion (we use click-to-delete)
            },
            draw: {
                polygon: {},
                rectangle: {},
                circle: {},
                polyline: {},
                circlemarker: false,
                marker: false,
            },
        });

        map.addControl(drawControl);

        // Attach Event Listeners
        // We use a wrapper to match the signature expected
        const handleCreated = (e: any) => {
            onCreated(e);
            // Note: We DO NOT add the layer to drawnItems.
            // We rely on the Store -> GeoJSON render cycle.
        };

        map.on(L.Draw.Event.CREATED, handleCreated);

        return () => {
            map.removeControl(drawControl);
            map.off(L.Draw.Event.CREATED, handleCreated);

            if (drawnItemsRef.current) {
                map.removeLayer(drawnItemsRef.current);
            }
        };
    }, [map, onCreated]);

    return null;
};
