import React, { useState, useEffect } from 'react';
import { databaseAPI, queryAPI } from '../services/api';
import './JoinVisualizer.css';

function JoinVisualizer() {
  const [query, setQuery] = useState('SELECT s.name, c.course_name\nFROM students s\nINNER JOIN courses c ON s.course_id = c.id;');
  const [databases, setDatabases] = useState([]);
  const [selectedDb, setSelectedDb] = useState(null);
  const [joinInfo, setJoinInfo] = useState(null);
  const [visualizationType, setVisualizationType] = useState('venn'); // 'venn' or 'table'
  const [simulatedJoinType, setSimulatedJoinType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sampleData, setSampleData] = useState(null);
  const [animationStep, setAnimationStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Sample queries
  const sampleQueries = [
    {
      name: 'INNER JOIN',
      query: 'SELECT s.name, c.course_name\nFROM students s\nINNER JOIN courses c ON s.course_id = c.id;'
    },
    {
      name: 'LEFT JOIN',
      query: 'SELECT s.name, c.course_name\nFROM students s\nLEFT JOIN courses c ON s.course_id = c.id;'
    },
    {
      name: 'RIGHT JOIN',
      query: 'SELECT e.name, d.department_name\nFROM employees e\nRIGHT JOIN departments d ON e.dept_id = d.id;'
    },
    {
      name: 'FULL OUTER JOIN',
      query: 'SELECT p.product_name, o.order_date\nFROM products p\nFULL OUTER JOIN orders o ON p.id = o.product_id;'
    },
    {
      name: 'Multiple JOINs',
      query: 'SELECT s.name, c.course_name, t.teacher_name\nFROM students s\nINNER JOIN courses c ON s.course_id = c.id\nINNER JOIN teachers t ON c.teacher_id = t.id;'
    },
    {
      name: 'CROSS JOIN',
      query: 'SELECT s.name, c.course_name\nFROM students s\nCROSS JOIN courses c;'
    }
  ];

  useEffect(() => {
    fetchDatabases();
  }, []);

  const fetchDatabases = async () => {
    try {
      const response = await databaseAPI.getAll();
      setDatabases(response.data.databases);
      if (response.data.databases.length > 0) {
        setSelectedDb(response.data.databases[0]);
      }
    } catch (error) {
      console.error('Error fetching databases:', error);
    }
  };

  // Parse SQL JOIN query
  const parseJoinQuery = (sqlQuery) => {
    const upperQuery = sqlQuery.toUpperCase();
    const originalQuery = sqlQuery;

    // Detect join type
    let joinType = 'INNER JOIN';
    if (upperQuery.includes('LEFT JOIN') || upperQuery.includes('LEFT OUTER JOIN')) {
      joinType = 'LEFT JOIN';
    } else if (upperQuery.includes('RIGHT JOIN') || upperQuery.includes('RIGHT OUTER JOIN')) {
      joinType = 'RIGHT JOIN';
    } else if (upperQuery.includes('FULL JOIN') || upperQuery.includes('FULL OUTER JOIN')) {
      joinType = 'FULL OUTER JOIN';
    } else if (upperQuery.includes('CROSS JOIN')) {
      joinType = 'CROSS JOIN';
    } else if (upperQuery.includes('INNER JOIN')) {
      joinType = 'INNER JOIN';
    } else if (upperQuery.includes('JOIN')) {
      joinType = 'INNER JOIN'; // Default JOIN is INNER
    }

    // Extract tables and joins
    const joins = [];
    const tablePattern = /FROM\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?/i;
    const joinPattern = /((?:INNER|LEFT|RIGHT|FULL|CROSS)?\s*(?:OUTER\s+)?JOIN)\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?\s*(?:ON\s+([^;]+?)(?=(?:INNER|LEFT|RIGHT|FULL|CROSS)?\s*(?:OUTER\s+)?JOIN|WHERE|GROUP|ORDER|LIMIT|;|$))?/gi;

    // Extract first table
    const tableMatch = originalQuery.match(tablePattern);
    if (tableMatch) {
      const tableName = tableMatch[1];
      const alias = tableMatch[2] || tableName;
      joins.push({
        type: 'BASE',
        leftTable: { name: tableName, alias: alias },
        rightTable: null,
        condition: null
      });
    }

    // Extract all joins
    let match;
    while ((match = joinPattern.exec(originalQuery)) !== null) {
      const type = match[1].trim().toUpperCase();
      const rightTable = match[2];
      const rightAlias = match[3] || rightTable;
      const condition = match[4] ? match[4].trim() : null;

      // Get left table from previous join or base table
      const leftTable = joins.length > 0 ? 
        (joins[joins.length - 1].rightTable || joins[joins.length - 1].leftTable) : 
        null;

      joins.push({
        type: type,
        leftTable: leftTable,
        rightTable: { name: rightTable, alias: rightAlias },
        condition: condition
      });
    }

    return {
      originalQuery: sqlQuery,
      joinType: joinType,
      joins: joins,
      tableCount: joins.length
    };
  };

  // Generate explanation for join type
  const generateExplanation = (joinInfo, simulatedType = null) => {
    const type = simulatedType || joinInfo.joinType;
    const joins = joinInfo.joins;

    if (joins.length === 0) return 'No valid JOIN detected in query.';

    if (joins.length === 1) {
      return 'Query contains only a base table without any JOIN operations.';
    }

    const firstJoin = joins[1]; // First actual join (index 0 is base table)
    const leftTable = firstJoin.leftTable?.name || 'table';
    const rightTable = firstJoin.rightTable?.name || 'table';
    const condition = firstJoin.condition || 'specified condition';

    const explanations = {
      'INNER JOIN': `This query performs an INNER JOIN between ${leftTable} and ${rightTable}. Only rows that have matching values in both tables (based on ${condition}) will appear in the result. Rows without matches in either table are excluded.`,
      'LEFT JOIN': `This query performs a LEFT JOIN between ${leftTable} and ${rightTable}. All rows from ${leftTable} are kept, and matching rows from ${rightTable} are included. If there's no match, ${rightTable} columns will be NULL.`,
      'RIGHT JOIN': `This query performs a RIGHT JOIN between ${leftTable} and ${rightTable}. All rows from ${rightTable} are kept, and matching rows from ${leftTable} are included. If there's no match, ${leftTable} columns will be NULL.`,
      'FULL OUTER JOIN': `This query performs a FULL OUTER JOIN between ${leftTable} and ${rightTable}. All rows from both tables are included. When there's a match, rows are combined; when there's no match, the missing side shows NULL values.`,
      'CROSS JOIN': `This query performs a CROSS JOIN between ${leftTable} and ${rightTable}. Every row from ${leftTable} is combined with every row from ${rightTable}, creating a Cartesian product. No join condition is needed.`,
      'JOIN': `This query performs a JOIN (INNER JOIN) between ${leftTable} and ${rightTable}. Only rows with matching values in both tables will appear in the result.`
    };

    let explanation = explanations[type] || explanations['INNER JOIN'];

    // Add info about multiple joins
    if (joins.length > 2) {
      explanation += `\n\nThis query involves ${joins.length - 1} JOIN operations, combining ${joins.length} tables in total. Each join is processed sequentially, with the result of one join becoming the input for the next.`;
    }

    return explanation;
  };

  // Generate sample data for visualization
  const generateSampleData = (joinInfo) => {
    // Mock data for demonstration
    const leftData = [
      { id: 1, name: 'Alice', course_id: 101 },
      { id: 2, name: 'Bob', course_id: 102 },
      { id: 3, name: 'Charlie', course_id: null },
      { id: 4, name: 'David', course_id: 103 }
    ];

    const rightData = [
      { id: 101, course_name: 'Math' },
      { id: 102, course_name: 'Science' },
      { id: 104, course_name: 'History' }
    ];

    return { leftData, rightData };
  };

  // Handle query analysis
  const handleAnalyzeQuery = () => {
    if (!query.trim()) {
      setError('Please enter a SQL query');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const parsed = parseJoinQuery(query);
      
      if (parsed.joins.length <= 1) {
        setError('No JOIN detected in the query. Please enter a query with at least one JOIN operation.');
        setLoading(false);
        return;
      }

      setJoinInfo(parsed);
      setSimulatedJoinType(null);
      
      // Generate sample data
      const samples = generateSampleData(parsed);
      setSampleData(samples);
      
      setLoading(false);
    } catch (err) {
      setError('Error parsing query: ' + err.message);
      setLoading(false);
    }
  };

  // Simulate different join type
  const handleSimulateJoinType = (newType) => {
    setSimulatedJoinType(newType);
  };

  // Animate join process
  const handleAnimate = async () => {
    setIsAnimating(true);
    setAnimationStep(0);

    const steps = ['scan-left', 'scan-right', 'match', 'combine', 'result'];
    
    for (let i = 0; i < steps.length; i++) {
      setAnimationStep(i);
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    setAnimationStep(0);
    setIsAnimating(false);
  };

  // Render Venn diagram visualization
  const renderVennDiagram = () => {
    if (!joinInfo) return null;

    const currentType = simulatedJoinType || joinInfo.joinType;
    const firstJoin = joinInfo.joins[1];
    const leftTable = firstJoin?.leftTable?.name || 'Table A';
    const rightTable = firstJoin?.rightTable?.name || 'Table B';

    return (
      <div className="venn-container">
        <div className="venn-diagram">
          <div className={`venn-circle left ${getVennHighlight(currentType, 'left')}`}>
            <span className="table-label">{leftTable}</span>
          </div>
          <div className={`venn-circle right ${getVennHighlight(currentType, 'right')}`}>
            <span className="table-label">{rightTable}</span>
          </div>
          <div className={`venn-intersection ${getVennHighlight(currentType, 'intersection')}`}>
            <span className="intersection-label">Match</span>
          </div>
        </div>
        
        <div className="venn-legend">
          <div className="legend-item">
            <div className="legend-color left-only"></div>
            <span>Only in {leftTable}</span>
          </div>
          <div className="legend-item">
            <div className="legend-color intersection"></div>
            <span>Matching rows</span>
          </div>
          <div className="legend-item">
            <div className="legend-color right-only"></div>
            <span>Only in {rightTable}</span>
          </div>
        </div>
      </div>
    );
  };

  // Get Venn diagram highlighting based on join type
  const getVennHighlight = (joinType, section) => {
    const highlights = {
      'INNER JOIN': {
        left: '',
        right: '',
        intersection: 'highlighted'
      },
      'LEFT JOIN': {
        left: 'highlighted',
        right: '',
        intersection: 'highlighted'
      },
      'RIGHT JOIN': {
        left: '',
        right: 'highlighted',
        intersection: 'highlighted'
      },
      'FULL OUTER JOIN': {
        left: 'highlighted',
        right: 'highlighted',
        intersection: 'highlighted'
      },
      'CROSS JOIN': {
        left: 'highlighted',
        right: 'highlighted',
        intersection: ''
      }
    };

    return highlights[joinType]?.[section] || '';
  };

  // Render table connection visualization
  const renderTableConnection = () => {
    if (!joinInfo || !sampleData) return null;

    const firstJoin = joinInfo.joins[1];
    const leftTable = firstJoin?.leftTable?.name || 'Table A';
    const rightTable = firstJoin?.rightTable?.name || 'Table B';
    const condition = firstJoin?.condition || '';

    return (
      <div className="table-connection">
        <div className="connection-table left-table">
          <h4>{leftTable}</h4>
          <div className="table-rows">
            {sampleData.leftData.slice(0, 4).map((row, idx) => (
              <div 
                key={idx} 
                className={`table-row ${animationStep >= 1 ? 'scanned' : ''} ${row.course_id && animationStep >= 3 ? 'matched' : ''}`}
              >
                <span className="row-id">{row.id}</span>
                <span className="row-name">{row.name}</span>
                <span className="row-key">{row.course_id || 'NULL'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="connection-lines">
          <div className="join-condition">
            <span className="condition-text">{condition || 'ON condition'}</span>
          </div>
          {animationStep >= 3 && (
            <>
              <svg className="connection-svg" width="200" height="200">
                <line x1="0" y1="40" x2="200" y2="40" stroke="#007acc" strokeWidth="2" className="connection-line" />
                <line x1="0" y1="80" x2="200" y2="80" stroke="#007acc" strokeWidth="2" className="connection-line" />
              </svg>
            </>
          )}
        </div>

        <div className="connection-table right-table">
          <h4>{rightTable}</h4>
          <div className="table-rows">
            {sampleData.rightData.slice(0, 3).map((row, idx) => (
              <div 
                key={idx} 
                className={`table-row ${animationStep >= 2 ? 'scanned' : ''} ${animationStep >= 3 ? 'matched' : ''}`}
              >
                <span className="row-id">{row.id}</span>
                <span className="row-name">{row.course_name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="join-visualizer-page">
      <div className="page-header">
        <h1>🔗 Dynamic JOIN Visualizer</h1>
        <p className="page-description">
          Visualize how SQL JOINs combine data from multiple tables
        </p>
      </div>

      <div className="content-layout">
        {/* Left Panel - Query Input */}
        <div className="input-panel">
          <div className="panel-section">
            <h3>📝 SQL JOIN Query</h3>
            <textarea
              className="query-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your SQL JOIN query here..."
              rows={10}
            />
            
            <button 
              className="btn btn-primary analyze-btn"
              onClick={handleAnalyzeQuery}
              disabled={loading}
            >
              {loading ? '⏳ Analyzing...' : '🔍 Analyze JOIN'}
            </button>

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}
          </div>

          <div className="panel-section">
            <h3>📚 Sample Queries</h3>
            <div className="sample-queries">
              {sampleQueries.map((sample, idx) => (
                <button
                  key={idx}
                  className="sample-query-btn"
                  onClick={() => setQuery(sample.query)}
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>

          {joinInfo && (
            <div className="panel-section info-panel">
              <h3>💡 JOIN Information</h3>
              <div className="join-details">
                <div className="detail-item">
                  <strong>Join Type:</strong>
                  <span className="join-type-badge">{simulatedJoinType || joinInfo.joinType}</span>
                </div>
                <div className="detail-item">
                  <strong>Tables Involved:</strong>
                  <span>{joinInfo.tableCount}</span>
                </div>
                {joinInfo.joins[1]?.condition && (
                  <div className="detail-item">
                    <strong>Condition:</strong>
                    <code>{joinInfo.joins[1].condition}</code>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Visualization */}
        <div className="visualization-panel">
          {!joinInfo ? (
            <div className="empty-state">
              <div className="empty-icon">🔗</div>
              <h3>No JOIN Analyzed Yet</h3>
              <p>Enter a SQL JOIN query and click "Analyze JOIN" to see the visualization.</p>
            </div>
          ) : (
            <>
              <div className="viz-controls">
                <div className="viz-type-selector">
                  <button
                    className={`viz-type-btn ${visualizationType === 'venn' ? 'active' : ''}`}
                    onClick={() => setVisualizationType('venn')}
                  >
                    📊 Venn Diagram
                  </button>
                  <button
                    className={`viz-type-btn ${visualizationType === 'table' ? 'active' : ''}`}
                    onClick={() => setVisualizationType('table')}
                  >
                    📋 Table View
                  </button>
                </div>

                <button
                  className="btn btn-secondary animate-btn"
                  onClick={handleAnimate}
                  disabled={isAnimating || visualizationType !== 'table'}
                >
                  {isAnimating ? '⏸️ Animating...' : '▶️ Animate Process'}
                </button>
              </div>

              <div className="visualization-area">
                {visualizationType === 'venn' ? renderVennDiagram() : renderTableConnection()}
              </div>

              {/* Join Type Explorer */}
              <div className="join-type-explorer">
                <h4>🔄 Explore Different JOIN Types</h4>
                <p className="explorer-hint">Click to see how different JOIN types would affect the result</p>
                <div className="join-type-buttons">
                  {['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN', 'CROSS JOIN'].map(type => (
                    <button
                      key={type}
                      className={`join-type-btn ${(simulatedJoinType || joinInfo.joinType) === type ? 'active' : ''}`}
                      onClick={() => handleSimulateJoinType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Explanation Panel */}
              <div className="explanation-panel">
                <h4>📖 What This JOIN Does</h4>
                <p className="explanation-text">
                  {generateExplanation(joinInfo, simulatedJoinType)}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default JoinVisualizer;
