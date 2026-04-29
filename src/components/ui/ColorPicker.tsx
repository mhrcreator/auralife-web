'use client';

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

const COLORS = [
  '#6750A4', '#7C3AED', '#0277BD', '#2E7D32', '#7B1FA2', '#D32F2F',
  '#F57C00', '#0288D1', '#388E3C', '#5D4037', '#455A64', '#00838F',
];

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {COLORS.map((color) => (
        <button
          key={color}
          onClick={() => onChange(color)}
          className={`w-8 h-8 rounded transition-all ${
            value === color ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
          }`}
          style={{ backgroundColor: color }}
          title={color}
        />
      ))}
    </div>
  );
}
