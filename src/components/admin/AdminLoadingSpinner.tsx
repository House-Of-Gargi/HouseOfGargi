'use client';

import React from 'react';

interface AdminLoadingSpinnerProps {
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}

export function AdminLoadingSpinner({
  size = 26,
  color = 'var(--maharani-maroon)',
  style,
}: AdminLoadingSpinnerProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
        ...style,
      }}
      role="status"
      aria-label="Loading..."
    >
      <style>{`
        @keyframes gargiSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <svg
        style={{
          width: `${size}px`,
          height: `${size}px`,
          animation: 'gargiSpin 0.82s linear infinite',
          flexShrink: 0,
        }}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="rgba(122, 35, 49, 0.16)"
          strokeWidth="2.8"
        />
        <path
          d="M12 2a10 10 0 0 1 10 10"
          stroke={color}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function AdminPageLoadingBlock({
  message,
  minHeight = '180px',
  rows = 4,
}: {
  message?: string;
  minHeight?: string;
  rows?: number;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        padding: '1.25rem',
        minHeight,
        width: '100%',
        boxSizing: 'border-box',
      }}
      role="status"
      aria-label={message || 'Loading...'}
    >
      <style>{`
        @keyframes gargiSkeletonShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .gargi-skel-bar {
          background: linear-gradient(90deg, #F3EDE2 25%, #FAF6EE 50%, #F3EDE2 75%);
          background-size: 200% 100%;
          animation: gargiSkeletonShimmer 1.45s ease-in-out infinite;
          border-radius: 6px;
        }
      `}</style>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '1rem 1.25rem',
            background: '#FFFFFF',
            border: '1px solid rgba(228, 211, 174, 0.55)',
            borderRadius: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flex: 1 }}>
            <div className="gargi-skel-bar" style={{ width: 46, height: 46, borderRadius: '8px', flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1, maxWidth: '420px' }}>
              <div className="gargi-skel-bar" style={{ height: 15, width: i % 2 === 0 ? '68%' : '54%' }} />
              <div className="gargi-skel-bar" style={{ height: 11, width: '42%' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div className="gargi-skel-bar" style={{ width: 88, height: 32, borderRadius: '6px' }} />
            <div className="gargi-skel-bar" style={{ width: 76, height: 32, borderRadius: '6px' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeletonRows({ cols = 6, rows = 5 }: { cols?: number; rows?: number }) {
  return (
    <>
      <style>{`
        @keyframes gargiSkeletonShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .gargi-skel-bar {
          background: linear-gradient(90deg, #F3EDE2 25%, #FAF6EE 50%, #F3EDE2 75%);
          background-size: 200% 100%;
          animation: gargiSkeletonShimmer 1.45s ease-in-out infinite;
          border-radius: 6px;
        }
      `}</style>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} style={{ borderBottom: '1px solid var(--soft-gold-line)', height: '56px' }}>
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} style={{ padding: '0.75rem 1rem' }}>
              <div
                className="gargi-skel-bar"
                style={{
                  height: 14,
                  width: c === 1 ? '75%' : c === cols - 1 ? '60px' : '65%',
                  marginLeft: c === cols - 1 ? 'auto' : undefined,
                }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function ProfileSkeletonBlock() {
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '4rem' }} role="status" aria-label="Loading profile...">
      <style>{`
        @keyframes gargiSkeletonShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .gargi-skel-bar {
          background: linear-gradient(90deg, #F3EDE2 25%, #FAF6EE 50%, #F3EDE2 75%);
          background-size: 200% 100%;
          animation: gargiSkeletonShimmer 1.45s ease-in-out infinite;
          border-radius: 6px;
        }
      `}</style>
      <div style={{ background: '#FFFFFF', border: '1px solid var(--soft-gold-line)', borderRadius: '10px', padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="gargi-skel-bar" style={{ width: 52, height: 52, borderRadius: '10px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div className="gargi-skel-bar" style={{ width: 220, height: 20 }} />
            <div className="gargi-skel-bar" style={{ width: 300, height: 13 }} />
          </div>
        </div>
        <div className="gargi-skel-bar" style={{ width: 160, height: 38, borderRadius: '6px' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div style={{ background: '#FFFFFF', border: '1px solid var(--soft-gold-line)', borderRadius: '10px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="gargi-skel-bar" style={{ width: '55%', height: 18 }} />
          <div className="gargi-skel-bar" style={{ width: '100%', height: 42 }} />
          <div className="gargi-skel-bar" style={{ width: '100%', height: 42 }} />
          <div className="gargi-skel-bar" style={{ width: '100%', height: 110 }} />
        </div>
        <div style={{ background: '#FFFFFF', border: '1px solid var(--soft-gold-line)', borderRadius: '10px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="gargi-skel-bar" style={{ width: '45%', height: 18 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="gargi-skel-bar" style={{ width: 72, height: 72, borderRadius: '50%' }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div className="gargi-skel-bar" style={{ width: '60%', height: 16 }} />
              <div className="gargi-skel-bar" style={{ width: '40%', height: 12 }} />
            </div>
          </div>
          <div className="gargi-skel-bar" style={{ width: '100%', height: 140 }} />
        </div>
      </div>
    </div>
  );
}
