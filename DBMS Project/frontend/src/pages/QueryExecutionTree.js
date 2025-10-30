import React, { useState } from 'react';
import './QueryExecutionTree.css';

function QueryExecutionTree() {
  const [query, setQuery] = useState('SELECT name, age FROM students WHERE age > 20 ORDER BY name LIMIT 10;');
  const [executionTree, setExecutionTree] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(null);
  const [expandedNodes, setExpandedNodes] = useState(new Set(['root', 'parsing', 'optimization', 'execution']));

  // Sample queries for demonstration
  const sampleQueries = [
    {
      name: 'Simple SELECT',
      query: 'SELECT name FROM students;'
    },
    {
      name: 'SELECT with WHERE',
      query: 'SELECT name, age FROM students WHERE age > 20;'
    },
    {
      name: 'SELECT with JOIN',
      query: 'SELECT s.name, c.course_name FROM students s JOIN courses c ON s.id = c.student_id;'
    },
    {
      name: 'Aggregate Query',
      query: 'SELECT department, COUNT(*) as count FROM employees GROUP BY department HAVING count > 5;'
    },
    {
      name: 'Complex Query',
      query: 'SELECT name, age FROM students WHERE age > 20 ORDER BY name DESC LIMIT 10;'
    }
  ];

  // Parse SQL query and generate execution tree
  const parseQuery = (sqlQuery) => {
    const upperQuery = sqlQuery.toUpperCase();
    const tree = {
      id: 'root',
      label: 'SQL Query',
      query: sqlQuery,
      children: [
        {
          id: 'parsing',
          label: 'Parsing Stage',
          description: 'The DBMS checks SQL syntax and converts the query into an internal representation',
          children: [
            {
              id: 'tokenization',
              label: 'Tokenization',
              description: 'Breaking the query into tokens (keywords, identifiers, operators)',
              details: extractTokens(sqlQuery)
            },
            {
              id: 'syntax',
              label: 'Syntax Validation',
              description: 'Verifying that the query follows SQL grammar rules',
              details: 'Query structure validated ✓'
            },
            {
              id: 'parse-tree',
              label: 'Parse Tree Generation',
              description: 'Creating an abstract syntax tree (AST) representation',
              details: 'AST created successfully'
            }
          ]
        },
        {
          id: 'optimization',
          label: 'Optimization Stage',
          description: 'The query optimizer determines the most efficient execution plan',
          children: [
            {
              id: 'logical-plan',
              label: 'Logical Plan',
              description: 'Converting the query into relational algebra operations',
              details: generateLogicalPlan(sqlQuery)
            },
            {
              id: 'physical-plan',
              label: 'Physical Plan Selection',
              description: 'Choosing specific algorithms and access methods',
              details: generatePhysicalPlan(sqlQuery)
            },
            {
              id: 'cost-estimation',
              label: 'Cost Estimation',
              description: 'Estimating the cost of different execution strategies',
              details: 'Selected plan with lowest estimated cost'
            }
          ]
        },
        {
          id: 'execution',
          label: 'Execution Stage',
          description: 'The DBMS executes the optimized plan to retrieve data',
          children: generateExecutionSteps(sqlQuery)
        },
        {
          id: 'result',
          label: 'Result Generation',
          description: 'Final results are formatted and returned to the user',
          children: [
            {
              id: 'result-format',
              label: 'Format Results',
              description: 'Converting internal data structures to result set',
              details: 'Results formatted as table'
            },
            {
              id: 'result-return',
              label: 'Return to Client',
              description: 'Sending the final result set to the application',
              details: 'Query execution complete'
            }
          ]
        }
      ]
    };

    return tree;
  };

  // Extract tokens from SQL query
  const extractTokens = (query) => {
    const keywords = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'INSERT', 'UPDATE', 'DELETE'];
    const tokens = [];
    const upperQuery = query.toUpperCase();
    
    keywords.forEach(keyword => {
      if (upperQuery.includes(keyword)) {
        tokens.push(keyword);
      }
    });

    return `Tokens: ${tokens.join(', ')}`;
  };

  // Generate logical plan
  const generateLogicalPlan = (query) => {
    const operations = [];
    const upperQuery = query.toUpperCase();

    if (upperQuery.includes('SELECT')) {
      operations.push('π (Projection)');
    }
    if (upperQuery.includes('WHERE')) {
      operations.push('σ (Selection/Filter)');
    }
    if (upperQuery.includes('JOIN')) {
      operations.push('⋈ (Join)');
    }
    if (upperQuery.includes('GROUP BY')) {
      operations.push('γ (Grouping)');
    }
    if (upperQuery.includes('ORDER BY')) {
      operations.push('τ (Sorting)');
    }

    return operations.length > 0 ? operations.join(' → ') : 'Simple table scan';
  };

  // Generate physical plan
  const generatePhysicalPlan = (query) => {
    const upperQuery = query.toUpperCase();
    const plans = [];

    if (upperQuery.includes('WHERE')) {
      plans.push('Index scan (if available) or Sequential scan');
    }
    if (upperQuery.includes('JOIN')) {
      plans.push('Hash join or Nested loop join');
    }
    if (upperQuery.includes('ORDER BY')) {
      plans.push('External sort or In-memory sort');
    }

    return plans.length > 0 ? plans.join(', ') : 'Direct table access';
  };

  // Generate execution steps
  const generateExecutionSteps = (query) => {
    const steps = [];
    const upperQuery = query.toUpperCase();

    // Extract table name
    const fromMatch = query.match(/FROM\s+(\w+)/i);
    const tableName = fromMatch ? fromMatch[1] : 'table';

    // Table scan
    steps.push({
      id: 'scan',
      label: `Scan Table (${tableName})`,
      description: 'Reading data from the table',
      details: upperQuery.includes('WHERE') ? 'Sequential scan with filter' : 'Full table scan'
    });

    // JOIN operation
    if (upperQuery.includes('JOIN')) {
      const joinMatch = query.match(/JOIN\s+(\w+)/i);
      const joinTable = joinMatch ? joinMatch[1] : 'joined_table';
      steps.push({
        id: 'join',
        label: `Join with ${joinTable}`,
        description: 'Combining rows from multiple tables',
        details: 'Using hash join algorithm'
      });
    }

    // WHERE filter
    if (upperQuery.includes('WHERE')) {
      const whereMatch = query.match(/WHERE\s+([^;]+)/i);
      const condition = whereMatch ? whereMatch[1].split(/ORDER BY|GROUP BY|LIMIT/i)[0].trim() : 'condition';
      steps.push({
        id: 'filter',
        label: 'Apply Filter',
        description: 'Filtering rows based on WHERE condition',
        details: `Condition: ${condition}`
      });
    }

    // GROUP BY
    if (upperQuery.includes('GROUP BY')) {
      const groupMatch = query.match(/GROUP BY\s+(\w+)/i);
      const groupCol = groupMatch ? groupMatch[1] : 'column';
      steps.push({
        id: 'group',
        label: `Group By ${groupCol}`,
        description: 'Grouping rows with same values',
        details: 'Creating groups for aggregation'
      });
    }

    // HAVING
    if (upperQuery.includes('HAVING')) {
      steps.push({
        id: 'having',
        label: 'Apply HAVING Filter',
        description: 'Filtering groups after aggregation',
        details: 'Post-aggregation filter'
      });
    }

    // ORDER BY
    if (upperQuery.includes('ORDER BY')) {
      const orderMatch = query.match(/ORDER BY\s+(\w+)(\s+(ASC|DESC))?/i);
      const orderCol = orderMatch ? orderMatch[1] : 'column';
      const direction = orderMatch && orderMatch[3] ? orderMatch[3] : 'ASC';
      steps.push({
        id: 'sort',
        label: `Sort By ${orderCol}`,
        description: 'Ordering the result set',
        details: `Direction: ${direction}`
      });
    }

    // Projection (SELECT columns)
    const selectMatch = query.match(/SELECT\s+(.+?)\s+FROM/i);
    const columns = selectMatch ? selectMatch[1].trim() : '*';
    steps.push({
      id: 'project',
      label: 'Project Columns',
      description: 'Selecting specific columns for output',
      details: `Columns: ${columns}`
    });

    // LIMIT
    if (upperQuery.includes('LIMIT')) {
      const limitMatch = query.match(/LIMIT\s+(\d+)/i);
      const limitValue = limitMatch ? limitMatch[1] : 'N';
      steps.push({
        id: 'limit',
        label: `Limit Results`,
        description: 'Restricting number of returned rows',
        details: `Maximum rows: ${limitValue}`
      });
    }

    return steps;
  };

  // Generate tree visualization
  const handleGenerateTree = () => {
    if (!query.trim()) return;
    const tree = parseQuery(query);
    setExecutionTree(tree);
    setCurrentPhase(null);
    setIsAnimating(false);
  };

  // Animate through phases
  const handleAnimate = async () => {
    if (!executionTree) return;
    
    setIsAnimating(true);
    const phases = ['parsing', 'optimization', 'execution', 'result'];
    
    for (const phase of phases) {
      setCurrentPhase(phase);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    setCurrentPhase(null);
    setIsAnimating(false);
  };

  // Toggle node expansion
  const toggleNode = (nodeId) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  // Render tree node
  const renderNode = (node, level = 0) => {
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;
    const isHighlighted = currentPhase === node.id;

    return (
      <div key={node.id} className={`tree-node level-${level}`}>
        <div 
          className={`node-content ${isHighlighted ? 'highlighted' : ''} ${hasChildren ? 'has-children' : ''}`}
          onClick={() => hasChildren && toggleNode(node.id)}
        >
          {hasChildren && (
            <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
          )}
          <span className="node-label">{node.label}</span>
          {node.description && (
            <span className="node-tooltip">ℹ️
              <span className="tooltip-text">{node.description}</span>
            </span>
          )}
        </div>
        
        {node.details && (
          <div className="node-details">{node.details}</div>
        )}

        {hasChildren && isExpanded && (
          <div className="node-children">
            {node.children.map(child => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="query-execution-tree-page">
      <div className="page-header">
        <h1>🌲 Query Execution Tree Visualizer</h1>
        <p className="page-description">
          Explore how SQL queries are parsed, optimized, and executed internally by the DBMS
        </p>
      </div>

      <div className="content-wrapper">
        {/* Left Panel - Query Input */}
        <div className="input-panel">
          <div className="panel-section">
            <h3>📝 SQL Query Input</h3>
            <textarea
              className="query-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your SQL query here..."
              rows={8}
            />
            
            <div className="action-buttons">
              <button 
                className="btn btn-primary"
                onClick={handleGenerateTree}
                disabled={!query.trim()}
              >
                🔍 Generate Execution Tree
              </button>
              
              {executionTree && (
                <button 
                  className="btn btn-secondary"
                  onClick={handleAnimate}
                  disabled={isAnimating}
                >
                  {isAnimating ? '⏸️ Animating...' : '▶️ Play Animation'}
                </button>
              )}
            </div>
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

          {/* Educational Info */}
          <div className="panel-section info-section">
            <h3>💡 Understanding Query Processing</h3>
            <div className="info-content">
              <div className="info-item">
                <strong>Parsing:</strong> The DBMS checks SQL syntax and builds a parse tree.
              </div>
              <div className="info-item">
                <strong>Optimization:</strong> It selects the most efficient way to execute the query.
              </div>
              <div className="info-item">
                <strong>Execution:</strong> The DBMS scans tables, applies filters, and performs operations.
              </div>
              <div className="info-item">
                <strong>Result:</strong> Final data is formatted and returned to the user.
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Tree Visualization */}
        <div className="visualization-panel">
          {!executionTree ? (
            <div className="empty-state">
              <div className="empty-icon">🌲</div>
              <h3>No Execution Tree Generated</h3>
              <p>Enter a SQL query and click "Generate Execution Tree" to visualize how the DBMS processes it.</p>
            </div>
          ) : (
            <div className="tree-container">
              <div className="tree-header">
                <h3>Execution Tree</h3>
                <div className="tree-legend">
                  <span className="legend-item">
                    <span className="legend-icon highlighted-demo"></span>
                    Current Phase
                  </span>
                  <span className="legend-item">
                    <span className="legend-icon">ℹ️</span>
                    Hover for details
                  </span>
                </div>
              </div>
              
              <div className="tree-visualization">
                {renderNode(executionTree)}
              </div>

              {executionTree.query && (
                <div className="query-display">
                  <strong>Query:</strong> <code>{executionTree.query}</code>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default QueryExecutionTree;
