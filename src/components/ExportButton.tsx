import React from 'react';
import { useShapeStore } from '../store/shapeStore';

export const ExportButton: React.FC = () => {
    const shapes = useShapeStore((state) => state.shapes);

    const handleExport = () => {
        if (shapes.length === 0) {
            alert("No shapes to export!");
            return;
        }

        const featureCollection = {
            type: "FeatureCollection",
            features: shapes,
        };

        const blob = new Blob([JSON.stringify(featureCollection, null, 2)], {
            type: "application/json",
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `osm-shapes-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="absolute top-4 right-4 z-[1000]">
            <button
                onClick={handleExport}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded shadow-lg transition-colors"
            >
                Export GeoJSON
            </button>
        </div>
    );
};
