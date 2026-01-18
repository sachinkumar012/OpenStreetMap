import React from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import { DrawControl } from './DrawControl';
import { useShapeStore } from '../store/shapeStore';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';

// Fix for default marker icons in Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

export const MapView: React.FC = () => {
    const shapes = useShapeStore((state) => state.shapes);
    const removeShape = useShapeStore((state) => state.removeShape);

    return (
        <MapContainer
            center={[51.505, -0.09]}
            zoom={13}
            className="h-full w-full z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <DrawControl />

            {/* Render stored shapes */}
            {shapes.map((shape) => (
                <GeoJSON
                    key={shape.properties.id}
                    data={shape}
                    style={() => ({
                        color: '#3388ff',
                        weight: 2,
                        fillOpacity: 0.2
                    })}
                    pointToLayer={(feature, latlng) => {
                        if (feature.properties?.shapeType === 'circle' && feature.properties?.radius) {
                            return L.circle(latlng, { radius: feature.properties.radius });
                        }
                        return L.marker(latlng);
                    }}
                    onEachFeature={(feature, layer) => {
                        // Add click listener to delete
                        layer.bindTooltip("Click to delete", { sticky: true });
                        layer.on({
                            click: () => {
                                if (confirm('Delete this shape?')) {
                                    removeShape(feature.properties.id);
                                }
                            }
                        });
                    }}
                />
            ))}

        </MapContainer>
    );
};
