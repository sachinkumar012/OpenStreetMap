import { create } from 'zustand';
import type { DrawnShape, ShapeType } from '../types/shapes';
import { SHAPE_LIMITS } from '../config/limits';

interface ShapeStore {
    shapes: DrawnShape[];
    addShape: (shape: DrawnShape) => { success: boolean; message?: string };
    removeShape: (id: string) => void;
    getShapeCount: (type: ShapeType) => number;
    setShapes: (shapes: DrawnShape[]) => void;
}

export const useShapeStore = create<ShapeStore>((set, get) => ({
    shapes: [],

    getShapeCount: (type) => {
        return get().shapes.filter((s) => s.properties.shapeType === type).length;
    },

    addShape: (shape) => {
        const { shapeType } = shape.properties;
        const currentCount = get().getShapeCount(shapeType);

        // Safety check for unknown types, though TS should prevent this
        const limit = SHAPE_LIMITS[shapeType as keyof typeof SHAPE_LIMITS] ?? 99;

        if (currentCount >= limit) {
            return {
                success: false,
                message: `Limit reached for ${shapeType} (${limit} max).`
            };
        }

        set((state) => ({ shapes: [...state.shapes, shape] }));
        return { success: true };
    },

    removeShape: (id) => {
        set((state) => ({ shapes: state.shapes.filter((s) => s.properties.id !== id) }));
    },

    setShapes: (shapes) => set({ shapes }),
}));
