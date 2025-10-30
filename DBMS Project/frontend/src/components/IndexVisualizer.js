import React, { useState, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  MarkerType,
} from 'reactflow';
import { Link } from 'react-router-dom';
import 'reactflow/dist/style.css';
import './IndexVisualizer.css';

const IndexVisualizer = () => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const [selectedQuery, setSelectedQuery] = useState('simple');

  const queries = {
    simple: {
      sql: "SELECT * FROM employees WHERE salary > 50000",
      description: "Simple WHERE clause query"
    },
    join: {
      sql: "SELECT e.name, d.name FROM employees e JOIN departments d ON e.dept_id = d.id WHERE e.salary > 50000",
      description: "JOIN with WHERE clause"
    },
    complex: {
      sql: "SELECT * FROM employees WHERE salary > 50000 AND department_id IN (SELECT id FROM departments WHERE location = 'NY')",
      description: "Nested query with multiple conditions"
    }
  };

  // Non-indexed execution plan
  const nonIndexedNodes = [
    {
      id: '1',
      type: 'default',
      position: { x: 250, y: 50 },
      data: { 
        label: (
          <div className="plan-node scan">
            <div className="node-title">🔴 TABLE SCAN</div>
            <div className="node-detail">employees</div>
            <div className="node-stats">Rows: 10,000</div>
          </div>
        )
      },
      style: { 
        background: '#ffebee', 
        border: '2px solid #f44336',
        borderRadius: '8px',
        padding: '10px',
        width: 180
      }
    },
    {
      id: '2',
      type: 'default',
      position: { x: 250, y: 180 },
      data: { 
        label: (
          <div className="plan-node filter">
            <div className="node-title">🟨 FILTER</div>
            <div className="node-detail">salary {'>'} 50000</div>
            <div className="node-stats">Rows: 3,500</div>
          </div>
        )
      },
      style: { 
        background: '#fff9c4', 
        border: '2px solid #fbc02d',
        borderRadius: '8px',
        padding: '10px',
        width: 180
      }
    },
    {
      id: '3',
      type: 'default',
      position: { x: 250, y: 310 },
      data: { 
        label: (
          <div className="plan-node output">
            <div className="node-title">📤 OUTPUT</div>
            <div className="node-detail">Result Set</div>
            <div className="node-stats">Rows: 3,500</div>
          </div>
        )
      },
      style: { 
        background: '#e8f5e9', 
        border: '2px solid #4caf50',
        borderRadius: '8px',
        padding: '10px',
        width: 180
      }
    }
  ];

  const nonIndexedEdges = [
    {
      id: 'e1-2',
      source: '1',
      target: '2',
      animated: isAnimating && animationStep >= 1,
      style: { stroke: '#f44336', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#f44336' }
    },
    {
      id: 'e2-3',
      source: '2',
      target: '3',
      animated: isAnimating && animationStep >= 2,
      style: { stroke: '#4caf50', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#4caf50' }
    }
  ];

  // Indexed execution plan
  const indexedNodes = [
    {
      id: '1',
      type: 'default',
      position: { x: 250, y: 50 },
      data: { 
        label: (
          <div className="plan-node index-seek">
            <div className="node-title">🟧 INDEX SEEK</div>
            <div className="node-detail">idx_salary</div>
            <div className="node-stats">Rows: 500</div>
          </div>
        )
      },
      style: { 
        background: '#fff3e0', 
        border: '2px solid #ff9800',
        borderRadius: '8px',
        padding: '10px',
        width: 180
      }
    },
    {
      id: '2',
      type: 'default',
      position: { x: 250, y: 180 },
      data: { 
        label: (
          <div className="plan-node lookup">
            <div className="node-title">🔍 KEY LOOKUP</div>
            <div className="node-detail">employees</div>
            <div className="node-stats">Rows: 500</div>
          </div>
        )
      },
      style: { 
        background: '#e3f2fd', 
        border: '2px solid #2196f3',
        borderRadius: '8px',
        padding: '10px',
        width: 180
      }
    },
    {
      id: '3',
      type: 'default',
      position: { x: 250, y: 310 },
      data: { 
        label: (
          <div className="plan-node output">
            <div className="node-title">📤 OUTPUT</div>
            <div className="node-detail">Result Set</div>
            <div className="node-stats">Rows: 500</div>
          </div>
        )
      },
      style: { 
        background: '#e8f5e9', 
        border: '2px solid #4caf50',
        borderRadius: '8px',
        padding: '10px',
        width: 180
      }
    }
  ];

  const indexedEdges = [
    {
      id: 'e1-2',
      source: '1',
      target: '2',
      animated: isAnimating && animationStep >= 1,
      style: { stroke: '#ff9800', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#ff9800' }
    },
    {
      id: 'e2-3',
      source: '2',
      target: '3',
      animated: isAnimating && animationStep >= 2,
      style: { stroke: '#4caf50', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#4caf50' }
    }
  ];

  const startAnimation = () => {
    setIsAnimating(true);
    setAnimationStep(0);
    
    const interval = setInterval(() => {
      setAnimationStep(prev => {
        if (prev >= 2) {
          clearInterval(interval);
          setTimeout(() => setIsAnimating(false), 1000);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  return (
    <div className="index-visualizer">
      <div className="visualizer-header">
        <Link to="/learning" className="back-link">← Back to Learning</Link>
        <h1>⚡ Index vs Non-Indexed Performance</h1>
        <p className="subtitle">See how database indexes dramatically improve query performance</p>
      </div>

      <div className="query-selector">
        <h3>Select Query Type:</h3>
        <div className="query-buttons">
          {Object.keys(queries).map(key => (
            <button
              key={key}
              className={`query-btn ${selectedQuery === key ? 'active' : ''}`}
              onClick={() => setSelectedQuery(key)}
            >
              {queries[key].description}
            </button>
          ))}
        </div>
        <div className="selected-query">
          <code>{queries[selectedQuery].sql}</code>
        </div>
      </div>

      <div className="comparison-container">
        <div className="plan-column non-indexed">
          <div className="column-header">
            <h2>🔴 Without Index</h2>
            <div className="performance-badge slow">SLOW</div>
          </div>
          <div className="reactflow-wrapper">
            <ReactFlow
              nodes={nonIndexedNodes}
              edges={nonIndexedEdges}
              fitView
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
            >
              <Background />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
          <div className="stats-panel">
            <div className="stat-item">
              <span className="stat-label">Execution Time:</span>
              <span className="stat-value slow">120ms</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Rows Scanned:</span>
              <span className="stat-value">10,000</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Cost:</span>
              <span className="stat-value">100</span>
            </div>
          </div>
        </div>

        <div className="plan-column indexed">
          <div className="column-header">
            <h2>🟢 With Index</h2>
            <div className="performance-badge fast">FAST</div>
          </div>
          <div className="reactflow-wrapper">
            <ReactFlow
              nodes={indexedNodes}
              edges={indexedEdges}
              fitView
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
            >
              <Background />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
          <div className="stats-panel">
            <div className="stat-item">
              <span className="stat-label">Execution Time:</span>
              <span className="stat-value fast">15ms</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Rows Scanned:</span>
              <span className="stat-value">500</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Cost:</span>
              <span className="stat-value">10</span>
            </div>
          </div>
        </div>
      </div>

      <div className="comparison-table">
        <h3>📊 Performance Comparison</h3>
        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Without Index</th>
              <th>With Index</th>
              <th>Improvement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Execution Time</td>
              <td className="slow-value">120ms</td>
              <td className="fast-value">15ms</td>
              <td className="improvement">8x faster ⚡</td>
            </tr>
            <tr>
              <td>Rows Scanned</td>
              <td className="slow-value">10,000</td>
              <td className="fast-value">500</td>
              <td className="improvement">95% reduction 📉</td>
            </tr>
            <tr>
              <td>Query Cost</td>
              <td className="slow-value">100</td>
              <td className="fast-value">10</td>
              <td className="improvement">90% lower cost 💰</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="animation-control">
        <button 
          className="animate-btn"
          onClick={startAnimation}
          disabled={isAnimating}
        >
          {isAnimating ? '⏳ Animating...' : '▶️ Animate Execution Flow'}
        </button>
      </div>

      <div className="educational-panel">
        <h3>💡 Understanding the Difference</h3>
        <div className="explanation-grid">
          <div className="explanation-card">
            <h4>🔴 Without Index (Table Scan)</h4>
            <p>
              The database must scan <strong>every single row</strong> in the table to find matching records.
              This is like reading every page of a book to find a specific word.
            </p>
            <ul>
              <li>Reads all 10,000 rows sequentially</li>
              <li>Applies filter condition to each row</li>
              <li>Very slow for large tables</li>
              <li>High I/O operations</li>
            </ul>
          </div>

          <div className="explanation-card">
            <h4>🟢 With Index (Index Seek)</h4>
            <p>
              The database uses a B-tree index to <strong>directly locate</strong> matching rows.
              This is like using a book's index to jump to the right page.
            </p>
            <ul>
              <li>Uses B-tree structure for fast lookup</li>
              <li>Only reads matching rows (500 rows)</li>
              <li>Dramatically faster for large datasets</li>
              <li>Minimal I/O operations</li>
            </ul>
          </div>
        </div>

        <div className="best-practices">
          <h4>🎯 When to Create Indexes</h4>
          <div className="practice-list">
            <div className="practice-item">
              <span className="practice-icon">✅</span>
              <span>Columns frequently used in WHERE clauses</span>
            </div>
            <div className="practice-item">
              <span className="practice-icon">✅</span>
              <span>Columns used in JOIN conditions</span>
            </div>
            <div className="practice-item">
              <span className="practice-icon">✅</span>
              <span>Columns used in ORDER BY or GROUP BY</span>
            </div>
            <div className="practice-item">
              <span className="practice-icon">❌</span>
              <span>Small tables (overhead not worth it)</span>
            </div>
            <div className="practice-item">
              <span className="practice-icon">❌</span>
              <span>Columns with frequent INSERT/UPDATE operations</span>
            </div>
          </div>
        </div>

        <div className="sql-example">
          <h4>📝 Creating an Index</h4>
          <pre className="code-block">
{`-- Create an index on the salary column
CREATE INDEX idx_salary ON employees(salary);

-- Create a composite index
CREATE INDEX idx_dept_salary ON employees(department_id, salary);

-- Create a unique index
CREATE UNIQUE INDEX idx_email ON employees(email);`}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default IndexVisualizer;
