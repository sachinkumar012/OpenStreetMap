import React from 'react';
import { useShapeStore } from '../store/shapeStore';
import { SHAPE_LIMITS } from '../config/limits';
import type { ShapeType } from '../types/shapes';

export const Toolbar: React.FC = () => {
    const shapes = useShapeStore((state) => state.shapes);

    const getCount = (type: ShapeType) => shapes.filter(s => s.properties.shapeType === type).length;

    const types: ShapeType[] = ['polygon', 'rectangle', 'circle', 'line'];

    return (
        <div className="absolute top-4 left-16 z-[1000] bg-white p-4 rounded shadow-lg opacity-90 backdrop-blur-sm">
            <h3 className="font-bold mb-2 text-gray-800">Limits</h3>
            <div className="space-y-1 text-sm">
                {types.map((type) => {
                    const count = getCount(type);
                    const limit = SHAPE_LIMITS[type];
                    return (
                        <div key={type} className="flex justify-between gap-4">
                            <span className="capitalize text-gray-600">{type}</span>
                            <span className={`font-mono ${count >= limit ? 'text-red-500 font-bold' : 'text-gray-900'}`}>
                                {count} / {limit}
                            </span>
                        </div>
                    );
                })}
            </div>
            <div className="mt-2 text-xs text-gray-500 max-w-[150px]">
                Overlaps are auto-trimmed. Containment is blocked.
            </div>
        </div>
    );
};
