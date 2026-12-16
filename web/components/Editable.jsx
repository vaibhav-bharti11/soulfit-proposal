'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEditable } from './EditProvider';

/**
 * Text on a public page that an admin can change in place.
 * Visitors get plain text; a signed-in admin gets the same text, editable,
 * saved to the database on blur.
 */
export default function Editable({ page, blockKey, value, as: Tag = 'span', className, style, multiline = false }) {
  const { editable } = useEditable();
  const router = useRouter();
  const [text, setText] = useState(value);
  const [state, setState] = useState('idle');
  const ref = useRef(null);

  useEffect(() => {
    setText(value);
  }, [value]);

  if (!editable) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  async function save(next) {
    const clean = String(next || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean === text) {
      if (ref.current) ref.current.textContent = text;
      setState('idle');
      return;
    }
    setState('saving');
    try {
      const response = await fetch('/api/content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page, blockKey, value: clean })
      });
      if (!response.ok) throw new Error('save failed');
      setText(clean);
      setState('saved');
      router.refresh();
      setTimeout(() => setState('idle'), 1600);
    } catch (error) {
      setState('error');
      if (ref.current) ref.current.textContent = text;
    }
  }

  return (
    <Tag
      ref={ref}
      className={className}
      style={style}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-editable="true"
      data-state={state}
      title="Click to edit"
      onBlur={(event) => save(event.currentTarget.textContent)}
      onKeyDown={(event) => {
        if (!multiline && event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
        if (event.key === 'Escape') {
          event.currentTarget.textContent = text;
          event.currentTarget.blur();
        }
      }}
    >
      {text}
    </Tag>
  );
}
