import React from 'react';

export const LinearIcons = {
    Priority: ({ priority }: { priority: string }) => {
        switch (priority) {
            case 'Urgent': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2" y="2" width="10" height="10" rx="2" fill="#F87171" /><rect x="6" y="4" width="2" height="6" rx="1" fill="white" /></svg>;
            case 'High': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 11h3v-9h-3v9zM5.5 11h3v-9h-3v9zM9 11h3v-9h-3v9z" fill="#FB923C" /></svg>;
            case 'Medium': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 11h3v-6h-3v6zM5.5 11h3v-6h-3v6zM9 11h3v-6h-3v6z" fill="#FBBF24" opacity="0.8" /></svg>;
            default: return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2" y="6" width="10" height="2" rx="1" fill="#94A3B8" /></svg>;
        }
    },
    Status: ({ status }: { status: string }) => {
        switch (status) {
            case 'Done': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" fill="#5E6AD2" /><path d="M4 7L6 9L10 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
            case 'In Progress': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#F59E0B" strokeWidth="2" strokeDasharray="18 18" strokeDashoffset="9" transform="rotate(-90 7 7)" /></svg>;
            case 'Todo': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#94A3B8" strokeWidth="1.5" /></svg>;
            case 'Backlog': return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="2 2" /></svg>;
            default: return null;
        }
    },
    View: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h4v8H2V4zm6 0h6v3H8V4zm0 5h6v3H8V9z" fill="currentColor" opacity="0.6" /></svg>,
    Filter: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
    Sort: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 5l4-4 4 4M8 1v14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
    Plus: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
};
