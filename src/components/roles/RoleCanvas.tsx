'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { useRoleCanvasStore, CanvasNote } from '@/store/useRoleCanvasStore';

interface Props {
  roleId: string;
  roleColor: string;
}

type Tool = 'draw' | 'note' | 'erase';

const NOTE_COLORS = ['#FFD166', '#06D6A0', '#EF476F', '#118AB2', '#8338EC'];

export function RoleCanvas({ roleId, roleColor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);

  const [tool, setTool] = useState<Tool>('draw');
  const [drawColor, setDrawColor] = useState(roleColor || '#7C3AED');
  const [noteColor, setNoteColor] = useState('#FFD166');
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const { addStroke, clearStrokes, addNote, updateNote, deleteNote, getStrokesByRoleId, getNotesByRoleId } = useRoleCanvasStore();

  // Drawing state refs
  const isDrawing = useRef(false);
  const currentStroke = useRef<{ x: number; y: number }[]>([]);
  const toolRef = useRef(tool);
  const drawColorRef = useRef(drawColor);
  toolRef.current = tool;
  drawColorRef.current = drawColor;

  const getPos = (e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const src = 'touches' in e ? e.touches[0] : e;
    return {
      x: src.clientX - rect.left,
      y: src.clientY - rect.top,
    };
  };

  // Render loop
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(0, 0, W, H);

    // Dot grid
    const step = 24;
    for (let x = 0; x < W; x += step) {
      for (let y = 0; y < H; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 0.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fill();
      }
    }

    // Saved strokes
    const strokes = getStrokesByRoleId(roleId);
    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        const mid = {
          x: (stroke.points[i - 1].x + stroke.points[i].x) / 2,
          y: (stroke.points[i - 1].y + stroke.points[i].y) / 2,
        };
        ctx.quadraticCurveTo(stroke.points[i - 1].x, stroke.points[i - 1].y, mid.x, mid.y);
      }
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Active stroke
    if (isDrawing.current && currentStroke.current.length > 1) {
      const pts = currentStroke.current;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const mid = {
          x: (pts[i - 1].x + pts[i].x) / 2,
          y: (pts[i - 1].y + pts[i].y) / 2,
        };
        ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, mid.x, mid.y);
      }
      ctx.strokeStyle = drawColorRef.current;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Notes
    const notes = getNotesByRoleId(roleId);
    for (const note of notes) {
      if (editingNote === note.id) continue;
      const padding = 10;
      const lineHeight = 16;
      const lines = note.text.split('\n');
      const noteW = 160;
      const noteH = Math.max(60, lines.length * lineHeight + padding * 2 + 20);

      // Shadow
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;

      // Body
      ctx.fillStyle = note.color;
      ctx.beginPath();
      ctx.roundRect(note.x, note.y, noteW, noteH, 4);
      ctx.fill();

      // Fold corner
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      const fold = 14;
      ctx.fillStyle = `rgba(0,0,0,0.15)`;
      ctx.beginPath();
      ctx.moveTo(note.x + noteW - fold, note.y);
      ctx.lineTo(note.x + noteW, note.y + fold);
      ctx.lineTo(note.x + noteW - fold, note.y + fold);
      ctx.closePath();
      ctx.fill();

      // Text
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';
      lines.forEach((line, i) => {
        ctx.fillText(line, note.x + padding, note.y + padding + 18 + i * lineHeight, noteW - padding * 2);
      });

      // Delete X
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('✕', note.x + noteW - 6, note.y + 5);
      ctx.textAlign = 'left';
    }
  }, [roleId, editingNote, getStrokesByRoleId, getNotesByRoleId]);

  // Animation loop
  useEffect(() => {
    const loop = () => {
      render();
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [render]);

  // Resize observer
  useEffect(() => {
    const cont = containerRef.current;
    const canvas = canvasRef.current;
    if (!cont || !canvas) return;
    const ro = new ResizeObserver(() => {
      canvas.width = cont.clientWidth;
      canvas.height = cont.clientHeight;
    });
    ro.observe(cont);
    canvas.width = cont.clientWidth;
    canvas.height = cont.clientHeight;
    return () => ro.disconnect();
  }, []);

  // Mouse events
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onDown = (e: MouseEvent) => {
      if (toolRef.current === 'note') {
        const pos = getPos(e, canvas);
        addNote({ roleId, x: pos.x, y: pos.y, text: 'New note...', color: noteColor });
        return;
      }
      isDrawing.current = true;
      currentStroke.current = [getPos(e, canvas)];
    };

    const onMove = (e: MouseEvent) => {
      if (!isDrawing.current) return;
      currentStroke.current.push(getPos(e, canvas));

      if (toolRef.current === 'erase') {
        const pos = getPos(e, canvas);
        // Erase strokes near cursor
        const strokes = getStrokesByRoleId(roleId);
        for (const stroke of strokes) {
          for (const pt of stroke.points) {
            if (Math.hypot(pt.x - pos.x, pt.y - pos.y) < 20) {
              useRoleCanvasStore.getState().strokes
                .filter((s) => s.id === stroke.id)
                .forEach(() => {
                  useRoleCanvasStore.setState((state) => ({
                    strokes: state.strokes.filter((s) => s.id !== stroke.id),
                  }));
                });
              break;
            }
          }
        }
      }
    };

    const onUp = (e: MouseEvent) => {
      if (!isDrawing.current) return;
      isDrawing.current = false;
      if (toolRef.current === 'draw' && currentStroke.current.length > 1) {
        addStroke({ roleId, points: [...currentStroke.current], color: drawColorRef.current, width: 2.5 });
      }
      currentStroke.current = [];
    };

    const onClick = (e: MouseEvent) => {
      if (toolRef.current !== 'draw' && toolRef.current !== 'erase') return;
      // Check note delete X hit
      const pos = getPos(e, canvas);
      const notes = getNotesByRoleId(roleId);
      for (const note of notes) {
        const noteW = 160;
        // X button area: top-right corner
        if (pos.x >= note.x + noteW - 20 && pos.x <= note.x + noteW &&
            pos.y >= note.y && pos.y <= note.y + 20) {
          deleteNote(note.id);
          return;
        }
        // Double-click to edit note body
      }
    };

    const onDblClick = (e: MouseEvent) => {
      const pos = getPos(e, canvas);
      const notes = getNotesByRoleId(roleId);
      for (const note of notes) {
        const noteW = 160;
        const lineHeight = 16;
        const padding = 10;
        const noteH = Math.max(60, note.text.split('\n').length * lineHeight + padding * 2 + 20);
        if (pos.x >= note.x && pos.x <= note.x + noteW &&
            pos.y >= note.y && pos.y <= note.y + noteH) {
          setEditingNote(note.id);
          setEditText(note.text);
          return;
        }
      }
    };

    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', onUp);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('dblclick', onDblClick);
    return () => {
      canvas.removeEventListener('mousedown', onDown);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('dblclick', onDblClick);
    };
  }, [roleId, noteColor, addStroke, addNote, deleteNote, getStrokesByRoleId, getNotesByRoleId]);

  // Editing note position
  const editingNoteData = editingNote
    ? getNotesByRoleId(roleId).find((n) => n.id === editingNote)
    : null;

  const saveNote = () => {
    if (editingNote) {
      updateNote(editingNote, { text: editText });
      setEditingNote(null);
    }
  };

  const TOOLS: { id: Tool; label: string; icon: string }[] = [
    { id: 'draw', label: 'DRAW', icon: '✏️' },
    { id: 'note', label: 'NOTE', icon: '📝' },
    { id: 'erase', label: 'ERASE', icon: '⌫' },
  ];

  const COLORS = ['#7C3AED', '#06B6D4', '#22C55E', '#EF4444', '#F59E0B', '#F4F4F5'];

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-[#0D0D0F] border-b border-[#2A2A30] flex-wrap">
        {/* Tools */}
        <div className="flex gap-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              className={`px-2 py-1 text-xs font-mono rounded transition-all ${
                tool === t.id
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#1A1A1F] text-[#A1A1AA] hover:bg-[#2A2A30]'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="w-px h-4 bg-[#2A2A30]" />

        {/* Draw colors */}
        {tool === 'draw' && (
          <div className="flex gap-1 items-center">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setDrawColor(c)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  drawColor === c ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}

        {/* Note colors */}
        {tool === 'note' && (
          <div className="flex gap-1 items-center">
            {NOTE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setNoteColor(c)}
                className={`w-5 h-5 rounded border-2 transition-all ${
                  noteColor === c ? 'border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}

        <div className="ml-auto">
          <button
            onClick={() => clearStrokes(roleId)}
            className="px-2 py-1 text-xs font-mono text-[#52525B] hover:text-[#EF4444] transition-colors"
          >
            CLEAR
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden" style={{ cursor: tool === 'draw' ? 'crosshair' : tool === 'erase' ? 'cell' : 'copy' }}>
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* Inline note editor */}
        {editingNote && editingNoteData && (
          <textarea
            autoFocus
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={saveNote}
            onKeyDown={(e) => { if (e.key === 'Escape') saveNote(); }}
            className="absolute text-xs font-mono text-black resize-none outline-none border-2 border-white/50 rounded p-2"
            style={{
              left: editingNoteData.x,
              top: editingNoteData.y + 18,
              width: 140,
              minHeight: 60,
              backgroundColor: editingNoteData.color,
            }}
          />
        )}

        {/* Empty hint */}
        {getStrokesByRoleId(roleId).length === 0 && getNotesByRoleId(roleId).length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-xs font-mono text-[#2A2A30]">
              ✏️ draw · 📝 add notes · ⌫ erase
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
