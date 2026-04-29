'use client';

import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { Button } from '@/components/ui/Button';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSave?: () => void;
  defaultPreview?: boolean;
}

export function RichTextEditor({ value, onChange, placeholder = 'Enter description...', onSave, defaultPreview = false }: RichTextEditorProps) {
  const [isPreview, setIsPreview] = useState(defaultPreview);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingSelection = useRef<{ start: number; end: number } | null>(null);

  const lines = value.split('\n');

  // Apply pending selection after DOM update
  useLayoutEffect(() => {
    if (pendingSelection.current && textareaRef.current) {
      textareaRef.current.setSelectionRange(
        pendingSelection.current.start,
        pendingSelection.current.end
      );
      textareaRef.current.focus();
      pendingSelection.current = null;
    }
  }, [value]);

  const formatText = (before: string, after: string = '', placeholder: string = 'text') => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const hasSelection = selectedText.length > 0;
    
    // If no text selected, insert with placeholder
    const textToWrap = hasSelection ? selectedText : placeholder;
    const newValue = value.substring(0, start) + before + textToWrap + after + value.substring(end);

    // Store pending selection
    if (hasSelection) {
      pendingSelection.current = {
        start: start + before.length,
        end: start + before.length + selectedText.length
      };
    } else {
      pendingSelection.current = {
        start: start + before.length,
        end: start + before.length + placeholder.length
      };
    }

    onChange(newValue);
  };

  const copyToClipboard = () => {
    if (!value) return; // Don't copy if empty
    
    // Try modern Clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(value).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => {
        // Fallback to older method if modern API fails
        fallbackCopy();
      });
    } else {
      // Fallback for non-secure contexts or older browsers
      fallbackCopy();
    }
  };

  const fallbackCopy = () => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const parseMarkdown = (text: string) => {
    let html = text;

    // Escape HTML first
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // IMPORTANT: Process in correct order to avoid conflicts

    // 1. Code blocks (highest priority - don't process inside)
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      return `<pre class="bg-[#0D0D0F] border border-[#2A2A30] rounded p-3 my-2 overflow-x-auto"><code class="text-[#A1A1AA] text-xs font-mono">${code.trim()}</code></pre>`;
    });

    // 2. Headers (must be at line start) - process ### before ## before #
    html = html.replace(/^### (.*?)$/gm, '<h3 class="text-lg font-bold text-[#7C3AED] mt-3 mb-2">$1</h3>');
    html = html.replace(/^## (.*?)$/gm, '<h2 class="text-xl font-bold text-[#7C3AED] mt-4 mb-2">$1</h2>');
    html = html.replace(/^# (.*?)$/gm, '<h1 class="text-2xl font-bold text-[#F4F4F5] mt-4 mb-3">$1</h1>');

    // 3. Lists (must be at line start)
    html = html.replace(/^- (.*?)$/gm, '<li class="ml-4 text-[#A1A1AA]">$1</li>');
    html = html.replace(/(<li.*?<\/li>)/s, '<ul class="space-y-1 my-2">$1</ul>');

    // 4. Bold (** before * to avoid conflict with italic)
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#F4F4F5] font-bold">$1</strong>');

    // 5. Italic (after bold)
    html = html.replace(/\*([^\*]+)\*/g, '<em class="text-[#A1A1AA] italic">$1</em>');

    // 6. Underline
    html = html.replace(/__(.+?)__/g, '<u class="underline text-[#7C3AED]">$1</u>');

    // 7. Inline code
    html = html.replace(/`([^`]+)`/g, '<code class="bg-[#2A2A30] text-[#22C55E] px-1 py-0.5 rounded text-xs font-mono">$1</code>');

    // 8. Line breaks
    html = html.replace(/\n/g, '<br />');

    return html;
  };

  return (
    <div className="w-full space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-3 bg-[#2A2A30] rounded border border-[#3A3A40] flex-wrap">
        <div className="flex gap-1 border-r border-[#3A3A40] pr-3">
          <button
            onClick={() => formatText('**', '**', 'bold text')}
            title="Bold"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs font-bold text-[#7C3AED] transition-colors"
          >
            B
          </button>
          <button
            onClick={() => formatText('*', '*', 'italic text')}
            title="Italic"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs italic text-[#7C3AED] transition-colors"
          >
            I
          </button>
          <button
            onClick={() => formatText('__', '__', 'underlined')}
            title="Underline"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs underline text-[#7C3AED] transition-colors"
          >
            U
          </button>
        </div>

        <div className="flex gap-1 border-r border-[#3A3A40] pr-3">
          <button
            onClick={() => formatText('# ', '', 'Heading 1')}
            title="Heading 1"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs font-bold text-[#F4F4F5] transition-colors"
          >
            H1
          </button>
          <button
            onClick={() => formatText('## ', '', 'Heading 2')}
            title="Heading 2"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs font-bold text-[#A1A1AA] transition-colors"
          >
            H2
          </button>
          <button
            onClick={() => formatText('### ', '', 'Heading 3')}
            title="Heading 3"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs font-bold text-[#52525B] transition-colors"
          >
            H3
          </button>
        </div>

        <div className="flex gap-1 border-r border-[#3A3A40] pr-3">
          <button
            onClick={() => formatText('`', '`', 'code')}
            title="Code"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs font-mono text-[#22C55E] transition-colors"
          >
            {'<>'}
          </button>
          <button
            onClick={() => formatText('```\n', '\n```', 'code here')}
            title="Code Block"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs font-mono text-[#22C55E] transition-colors"
          >
            CB
          </button>
        </div>

        <div className="flex gap-1 border-r border-[#3A3A40] pr-3">
          <button
            onClick={() => formatText('- ', '', 'list item')}
            title="List"
            className="px-2 py-1 bg-[#1A1A1F] hover:bg-[#3A3A40] rounded text-xs text-[#A1A1AA] transition-colors"
          >
            •
          </button>
        </div>

        <div className="flex gap-1 ml-auto">
          <button
            onClick={() => setLineNumbers(!lineNumbers)}
            title="Toggle Line Numbers"
            className={`px-2 py-1 rounded text-xs transition-colors ${
              lineNumbers ? 'bg-[#7C3AED]/20 text-[#7C3AED]' : 'bg-[#1A1A1F] hover:bg-[#3A3A40] text-[#A1A1AA]'
            }`}
          >
            #
          </button>
          <button
            onClick={() => setIsPreview(!isPreview)}
            title="Toggle Preview"
            className={`px-2 py-1 rounded text-xs transition-colors ${
              isPreview ? 'bg-[#7C3AED]/20 text-[#7C3AED]' : 'bg-[#1A1A1F] hover:bg-[#3A3A40] text-[#A1A1AA]'
            }`}
          >
            👁 Preview
          </button>
          <button
            onClick={copyToClipboard}
            title="Copy all text"
            className={`px-2 py-1 rounded text-xs transition-colors ${
              copied ? 'bg-[#22C55E]/20 text-[#22C55E]' : 'bg-[#1A1A1F] hover:bg-[#3A3A40] text-[#A1A1AA]'
            }`}
          >
            {copied ? '✓ Copied' : '📋 Copy'}
          </button>
        </div>
      </div>

      {/* Editor/Preview */}
      {!isPreview ? (
        <div className="flex border border-[#2A2A30] rounded overflow-hidden bg-[#1A1A1F]">
          {/* Line Numbers */}
          {lineNumbers && (
            <div className="bg-[#0D0D0F] border-r border-[#2A2A30] px-3 py-4 text-right">
              {lines.map((_, i) => (
                <div key={i} className="text-xs font-mono text-[#52525B] h-6 leading-6">
                  {i + 1}
                </div>
              ))}
            </div>
          )}

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-[#1A1A1F] text-[#F4F4F5] p-4 font-mono text-sm resize-none focus:outline-none placeholder-[#52525B]"
            rows={12}
          />
        </div>
      ) : (
        /* Preview */
        <div
          className="border border-[#2A2A30] rounded p-4 bg-[#1A1A1F] min-h-96 text-sm leading-relaxed overflow-auto prose prose-invert"
          dangerouslySetInnerHTML={{ __html: parseMarkdown(value) }}
        />
      )}

      {/* Info */}
      <div className="text-xs text-[#52525B] space-y-1">
        <p>Markdown supported: **bold**, *italic*, __underline__, `code`, ```code block```, # Headers, - Lists</p>
        <p>{value.length} characters</p>
      </div>
    </div>
  );
}
