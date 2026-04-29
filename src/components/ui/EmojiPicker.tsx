'use client';

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
}

const EMOJIS = [
  '⚡', '🎯', '🔥', '💡', '🛠️', '🌱', '🎬', '💻', '🎓', '📊',
  '🚀', '🎮', '🌾', '🎨', '🔬', '📚', '🧠', '💰', '🏆', '🎵',
  '🌍', '⚙️', '🔑', '📱', '🎤', '🎧', '🌟', '💎', '🔮', '🧩',
];

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => onChange(emoji)}
          className={`p-2 rounded text-lg transition-all ${
            value === emoji
              ? 'ring-2 ring-[#7C3AED] scale-110 bg-[#7C3AED]/20'
              : 'hover:bg-[#1A1A1F]'
          }`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
