'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseMarkdownResult {
  content: string;
  setContent: (content: string) => void;
  isSaving: boolean;
  isLoading: boolean;
}

export function useMarkdown(itemId: string | null, type: 'items' | 'contexts' = 'items'): UseMarkdownResult {
  const [content, setContentState] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestContentRef = useRef('');

  // Load markdown content
  useEffect(() => {
    if (!itemId) {
      setContentState('');
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    fetch(`/api/markdown?id=${itemId}&type=${type}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (cancelled) return;
        const loaded = data?.data?.content ?? data?.content ?? '';
        setContentState(loaded);
        latestContentRef.current = loaded;
      })
      .catch(() => {
        if (!cancelled) setContentState('');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [itemId, type]);

  // Debounced save
  const setContent = useCallback((newContent: string) => {
    setContentState(newContent);
    latestContentRef.current = newContent;

    if (!itemId) return;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await fetch('/api/markdown', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: itemId, type, content: latestContentRef.current }),
        });
      } catch {
        // silent fail — will retry on next edit
      } finally {
        setIsSaving(false);
      }
    }, 800);
  }, [itemId, type]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  return { content, setContent, isSaving, isLoading };
}
