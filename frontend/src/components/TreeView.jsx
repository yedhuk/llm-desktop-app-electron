import React from 'react';
import { TreeNode } from './TreeNode.jsx';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 20px',
    borderBottom: '1px solid #1e293b',
    backgroundColor: '#0f1117',
    flexShrink: 0,
    flexWrap: 'wrap',
    gap: '8px',
  },
  toolbarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  filename: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#e2e8f0',
  },
  stat: {
    fontSize: '12px',
    color: '#64748b',
    backgroundColor: '#1e293b',
    padding: '3px 8px',
    borderRadius: '4px',
  },
  resetBtn: {
    padding: '6px 14px',
    borderRadius: '6px',
    border: '1px solid #334155',
    backgroundColor: 'transparent',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '13px',
    transition: 'all 0.15s',
  },
  scrollArea: {
    flex: 1,
    overflow: 'auto',
    padding: '16px 20px',
  },
};

export function TreeView({ result, onReset }) {
  const { filename, totalPages, processingTimeMs, nodes } = result;

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.toolbarLeft}>
          <span style={styles.filename}>{filename}</span>
          <span style={styles.stat}>{totalPages} pages</span>
          <span style={styles.stat}>{(processingTimeMs / 1000).toFixed(1)}s</span>
          <span style={styles.stat}>{countNodes(nodes)} sections</span>
        </div>
        <button
          style={styles.resetBtn}
          onClick={onReset}
          onMouseEnter={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.color = '#a5b4fc'; }}
          onMouseLeave={(e) => { e.target.style.borderColor = '#334155'; e.target.style.color = '#94a3b8'; }}
        >
          ← New PDF
        </button>
      </div>
      <div style={styles.scrollArea}>
        {nodes.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#64748b', marginTop: '40px' }}>
            No outline structure detected in this PDF.
          </div>
        ) : (
          nodes.map((node) => <TreeNode key={node.id} node={node} depth={0} />)
        )}
      </div>
    </div>
  );
}

function countNodes(nodes) {
  let count = 0;
  function walk(arr) {
    for (const n of arr) {
      count++;
      if (n.children) walk(n.children);
    }
  }
  walk(nodes);
  return count;
}
