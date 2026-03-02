import React, { useState } from 'react';
import { PageBadge } from './PageBadge.jsx';

const levelColors = {
  chapter: { border: '#6366f1', bg: '#1e1b4b' },
  section: { border: '#0ea5e9', bg: '#0c1a2e' },
  subsection: { border: '#10b981', bg: '#022c22' },
};

const levelIndent = {
  chapter: 0,
  section: 20,
  subsection: 40,
};

export function TreeNode({ node, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;
  const colors = levelColors[node.level] || levelColors.section;
  const indent = levelIndent[node.level] || depth * 16;

  return (
    <div style={{ marginLeft: indent, marginBottom: '6px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
          padding: '10px 12px',
          borderRadius: '8px',
          backgroundColor: colors.bg,
          borderLeft: `3px solid ${colors.border}`,
          cursor: hasChildren ? 'pointer' : 'default',
          transition: 'opacity 0.15s',
        }}
        onClick={() => hasChildren && setExpanded((e) => !e)}
      >
        {/* Toggle arrow */}
        <span
          style={{
            fontSize: '12px',
            color: '#64748b',
            minWidth: '16px',
            marginTop: '2px',
            transition: 'transform 0.2s',
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            display: 'inline-block',
          }}
        >
          {hasChildren ? '▶' : '·'}
        </span>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: node.level === 'chapter' ? '15px' : node.level === 'section' ? '13px' : '12px',
                fontWeight: node.level === 'chapter' ? '700' : node.level === 'section' ? '600' : '500',
                color: node.level === 'chapter' ? '#e2e8f0' : node.level === 'section' ? '#cbd5e1' : '#94a3b8',
                wordBreak: 'break-word',
              }}
            >
              {node.title}
            </span>
            <PageBadge pageStart={node.pageStart} pageEnd={node.pageEnd} />
            {hasChildren && (
              <span style={{ fontSize: '11px', color: '#475569' }}>
                {node.children.length} {node.children.length === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>
          {node.summary && (
            <p
              style={{
                fontSize: '12px',
                color: '#64748b',
                marginTop: '4px',
                lineHeight: '1.4',
              }}
            >
              {node.summary}
            </p>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div style={{ marginTop: '4px' }}>
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
