import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactFlow, {
  Handle,
  Position,
  useReactFlow,
  addEdge,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import './VisualQueryBuilder.css';

// Custom node for query steps
const QueryStepNode = ({ data }) => {
  return (
    <div className={`query-step-node ${data.type}`}>
      <div className="step-header">
        <div className="step-type">{data.type.toUpperCase()}</div>
        {data.cost && <div className="step-cost">Cost: {data.cost}</div>}
      </div>
      <div className="step-content">
        <div className="step-details">
          {data.details && Object.entries(data.details).map(([key, value], idx) => (
            <div key={idx} className="detail-row">
              <span className="detail-key">{key}:</span>
              <span className="detail-value">{String(value)}</span>
            </div>
          ))}
        </div>
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

// Custom node for tables
const TableNode = ({ data }) => {
  return (
    <div className="table-node">
      <div className="table-header">
        <div className="table-name">{data.label}</div>
      </div>
      <div className="table-columns">
        {data.columns.map((col, idx) => (
          <div key={idx} className="table-column">
            <span className="column-name">{col.name}</span>
            <span className="column-type">{col.type}</span>
            {col.primaryKey && <span className="pk-badge">PK</span>}
            {col.foreignKey && <span className="fk-badge">FK</span>}
          </div>
        ))}
      </div>
      
      {/* Input handle for the table */}
      <Handle type="target" position={Position.Left} />
      
      {/* Output handle for the table */}
      <Handle type="source" position={Position.Right} />
    </div>
  );
};

// Custom node for operations (JOIN, WHERE, etc.)
const OperationNode = ({ data }) => {
  return (
    <div className="operation-node">
      <div className="operation-header">{data.label}</div>
      <div className="operation-content">
        {data.content}
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

const nodeTypes = {
  table: TableNode,
  operation: OperationNode,
  queryStep: QueryStepNode,
};

// Default edge style
const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: true,
  style: { stroke: '#94a3b8', strokeWidth: 2 },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#94a3b8',
  },
};

// Initial nodes and edges for the flow
const initialNodes = [
  {
    id: '1',
    type: 'table',
    position: { x: 100, y: 100 },
    data: {
      label: 'Employees',
      columns: [
        { name: 'id', type: 'INT', primaryKey: true },
        { name: 'name', type: 'VARCHAR(100)' },
        { name: 'department_id', type: 'INT', foreignKey: true },
        { name: 'salary', type: 'DECIMAL(10,2)' },
      ],
    },
  },
  {
    id: '2',
    type: 'table',
    position: { x: 100, y: 300 },
    data: {
      label: 'Departments',
      columns: [
        { name: 'id', type: 'INT', primaryKey: true },
        { name: 'name', type: 'VARCHAR(100)' },
        { name: 'location', type: 'VARCHAR(100)' },
      ],
    },
  },
];

// Simple SQL parser for basic query structure detection
const parseQuery = (sql) => {
  try {
    const upperSQL = sql.toUpperCase();
    return {
      type: 'SELECT',
      hasSubquery: upperSQL.includes('SELECT') && upperSQL.split('SELECT').length > 2,
      hasJoin: upperSQL.includes('JOIN'),
      hasWhere: upperSQL.includes('WHERE'),
      hasGroupBy: upperSQL.includes('GROUP BY'),
      hasOrderBy: upperSQL.includes('ORDER BY'),
      tables: extractTables(sql),
    };
  } catch (error) {
    console.error('Error parsing SQL:', error);
    return null;
  }
};

// Extract table names from SQL query
const extractTables = (sql) => {
  const tables = [];
  const fromMatch = sql.match(/FROM\s+(\w+)/gi);
  const joinMatch = sql.match(/JOIN\s+(\w+)/gi);
  
  if (fromMatch) {
    fromMatch.forEach(match => {
      const tableName = match.replace(/FROM\s+/i, '').trim();
      if (tableName) tables.push(tableName);
    });
  }
  
  if (joinMatch) {
    joinMatch.forEach(match => {
      const tableName = match.replace(/JOIN\s+/i, '').trim();
      if (tableName) tables.push(tableName);
    });
  }
  
  return tables;
};

// Generate execution plan visualization
const generateExecutionPlan = (sql) => {
  // This is a simplified execution plan generator
  // In a real app, this would come from your database's EXPLAIN command
  const plan = {
    id: '1',
    type: 'queryStep',
    position: { x: 250, y: 50 },
    data: {
      type: 'SELECT',
      details: {
        'Operation': 'SELECT',
        'Estimated Rows': '1000',
        'Cost': '1000.00',
        'Actual Rows': '1000',
        'Actual Time': '5.000 ms'
      }
    }
  };
  
  // Add more steps based on query complexity
  if (sql.toLowerCase().includes('where')) {
    plan.children = [{
      id: '2',
      type: 'queryStep',
      position: { x: 50, y: 150 },
      data: {
        type: 'FILTER',
        details: {
          'Operation': 'Filter',
          'Condition': 'id > 100',
          'Estimated Rows': '500',
          'Cost': '500.00',
          'Actual Rows': '500',
          'Actual Time': '2.500 ms'
        }
      }
    }];
  }
  
  if (sql.toLowerCase().includes('join')) {
    plan.children = [
      {
        id: '3',
        type: 'queryStep',
        position: { x: 50, y: 250 },
        data: {
          type: 'NESTED LOOP',
          details: {
            'Operation': 'Nested Loop',
            'Join Type': 'Inner',
            'Estimated Rows': '1000',
            'Cost': '1500.00',
            'Actual Rows': '1000',
            'Actual Time': '3.200 ms'
          }
        },
        children: [
          {
            id: '4',
            type: 'queryStep',
            position: { x: 0, y: 350 },
            data: {
              type: 'SEQ SCAN',
              details: {
                'Operation': 'Seq Scan',
                'Table': 'employees',
                'Estimated Rows': '1000',
                'Cost': '1000.00',
                'Actual Rows': '1000',
                'Actual Time': '1.200 ms'
              }
            }
          },
          {
            id: '5',
            type: 'queryStep',
            position: { x: 300, y: 350 },
            data: {
              type: 'INDEX SCAN',
              details: {
                'Operation': 'Index Scan',
                'Table': 'departments',
                'Index': 'departments_pkey',
                'Estimated Rows': '1',
                'Cost': '0.42',
                'Actual Rows': '1',
                'Actual Time': '0.100 ms'
              }
            }
          }
        ]
      }
    ];
  }
  
  return plan;
};

const VisualQueryBuilder = () => {
  const [activeTab, setActiveTab] = useState('visual'); // 'visual', 'nested', or 'advanced'
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [query, setQuery] = useState('-- Your SQL query will appear here');
  const [nestedQuery, setNestedQuery] = useState(
    'SELECT e.name, d.department_name\n' +
    'FROM employees e\n' +
    'JOIN departments d ON e.department_id = d.id\n' +
    'WHERE e.salary > (\n' +
    '  SELECT AVG(salary) \n' +
    '  FROM employees \n' +
    '  WHERE department_id = e.department_id\n' + 
    ')'
  );
  const [advancedQuery, setAdvancedQuery] = useState(
    'WITH avg_salaries AS (\n' +
    '  SELECT department_id, AVG(salary) as avg_sal\n' +
    '  FROM employees\n' +
    '  GROUP BY department_id\n' +
    ')\n' +
    'SELECT e.name, e.salary, a.avg_sal\n' +
    'FROM employees e\n' +
    'JOIN avg_salaries a ON e.department_id = a.department_id\n' +
    'WHERE e.salary > a.avg_sal\n' +
    'UNION\n' +
    'SELECT name, salary, 0\n' +
    'FROM contractors\n' +
    'WHERE salary > 50000'
  );
  const [executionPlan, setExecutionPlan] = useState(null);
  const [optimizationTips, setOptimizationTips] = useState([]);
  const [tables, setTables] = useState([
    { name: 'Employees', columns: ['id', 'name', 'department_id', 'salary'] },
    { name: 'Departments', columns: ['id', 'name', 'location'] },
    { name: 'Projects', columns: ['id', 'name', 'start_date', 'end_date'] },
  ]);

  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const onDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const onDrop = (event) => {
    event.preventDefault();
    
    if (!reactFlowInstance) return;
    
    const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
    const type = event.dataTransfer.getData('application/reactflow');
    const tableName = event.dataTransfer.getData('tableName');
    
    if (typeof type === 'undefined' || !type || !tableName) return;
    
    const position = reactFlowInstance.project({
      x: event.clientX - reactFlowBounds.left,
      y: event.clientY - reactFlowBounds.top,
    });
    
    const newNode = {
      id: `${type}-${Date.now()}`,
      type,
      position,
      data: { 
        label: tableName,
        columns: tables.find(t => t.name === tableName)?.columns.map(col => ({
          name: col,
          type: 'VARCHAR(100)' // Default type, in a real app this would come from schema
        }))
      },
    };
    
    setNodes((nds) => nds.concat(newNode));
  };

  const onConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: 'smoothstep',
            animated: true,
          },
          eds
        )
      );
    },
    [setEdges]
  );

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onDragStart = (event, nodeType, tableName) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('tableName', tableName);
    event.dataTransfer.effectAllowed = 'move';
  };

  const generateQuery = () => {
    // Simple query generation based on selected tables and joins
    if (nodes.length === 0) {
      setQuery('-- Add tables to start building your query');
      return;
    }

    let query = 'SELECT ';
    const selectedTables = nodes.filter(node => node.type === 'table');
    
    // Add columns
    const columns = [];
    selectedTables.forEach(table => {
      table.data.columns.forEach(col => {
        columns.push(`${table.data.label}.${col.name}`);
      });
    });
    
    query += columns.join(', \n       ');
    
    // Add FROM clause
    query += '\nFROM ' + selectedTables.map(t => t.data.label).join(', ');
    
    // Add WHERE clause if there are joins
    if (edges.length > 0) {
      query += '\nWHERE ';
      const conditions = [];
      
      edges.forEach(edge => {
        const sourceTable = nodes.find(n => n.id === edge.source);
        const targetTable = nodes.find(n => n.id === edge.target);
        
        if (sourceTable && targetTable) {
          // Simple assumption: join on first foreign key found
          const fkColumn = sourceTable.data.columns.find(col => col.foreignKey);
          if (fkColumn) {
            conditions.push(
              `${sourceTable.data.label}.${fkColumn.name} = ${targetTable.data.label}.id`
            );
          }
        }
      });
      
      query += conditions.join(' AND ');
    }
    
    setQuery(query + ';');
  };

  useEffect(() => {
    generateQuery();
  }, [nodes, edges]);

  const analyzeQueryForOptimizations = (sql) => {
    const tips = [];
    const upperSQL = sql.toUpperCase();
    
    // Check for correlated subqueries
    if (upperSQL.includes('WHERE') && upperSQL.split('SELECT').length > 2) {
      const whereIndex = upperSQL.indexOf('WHERE');
      const selectAfterWhere = upperSQL.substring(whereIndex).includes('SELECT');
      if (selectAfterWhere) {
        tips.push({
          type: 'warning',
          title: 'Correlated Subquery Detected',
          description: 'Consider converting the correlated subquery to a JOIN for better performance.',
          impact: 'high'
        });
      }
    }
    
    // Check for missing indexes
    if (upperSQL.includes('WHERE')) {
      const whereMatch = sql.match(/WHERE\s+(\w+\.)?(\w+)/i);
      if (whereMatch) {
        tips.push({
          type: 'info',
          title: 'Index Recommendation',
          description: `Consider adding an index on the column used in WHERE clause for faster filtering.`,
          impact: 'medium'
        });
      }
    }
    
    // Check for SELECT *
    if (upperSQL.includes('SELECT *')) {
      tips.push({
        type: 'info',
        title: 'Avoid SELECT *',
        description: 'Specify only the columns you need instead of using SELECT * to reduce data transfer.',
        impact: 'low'
      });
    }
    
    // Check for unnecessary nested SELECTs
    const selectCount = (upperSQL.match(/SELECT/g) || []).length;
    if (selectCount > 3) {
      tips.push({
        type: 'warning',
        title: 'Complex Nested Query',
        description: 'Consider using CTEs (WITH clause) to make the query more readable and maintainable.',
        impact: 'medium'
      });
    }
    
    // Check for JOINs without indexes
    if (upperSQL.includes('JOIN')) {
      tips.push({
        type: 'info',
        title: 'JOIN Optimization',
        description: 'Ensure indexes exist on JOIN columns for optimal performance.',
        impact: 'high'
      });
    }
    
    return tips;
  };

  const handleNestedQueryChange = (e) => {
    const newQuery = e.target.value;
    setNestedQuery(newQuery);
    
    try {
      // Try to parse the query to check if it's valid
      const ast = parseQuery(newQuery);
      if (ast) {
        // Generate execution plan visualization
        const plan = generateExecutionPlan(newQuery);
        setExecutionPlan(plan);
        
        // Analyze for optimization tips
        const tips = analyzeQueryForOptimizations(newQuery);
        setOptimizationTips(tips);
      }
    } catch (error) {
      console.error('Invalid SQL:', error);
    }
  };

  const renderExecutionPlan = (plan, parentX = 0, parentY = 0, level = 0) => {
    if (!plan) return null;
    
    const x = parentX + (plan.position?.x || 0);
    const y = parentY + (plan.position?.y || 0) + (level * 150);
    
    const node = {
      ...plan,
      position: { x, y },
      data: {
        ...plan.data,
        label: plan.data?.type || 'Step'
      }
    };
    
    const edges = [];
    const nodes = [node];
    
    if (plan.children) {
      plan.children.forEach((child, index) => {
        const childResult = renderExecutionPlan(child, x, y, level + 1);
        if (childResult) {
          nodes.push(...childResult.nodes);
          edges.push(...childResult.edges);
          
          // Add edge from parent to child
          edges.push({
            id: `e${node.id}-${childResult.nodes[0].id}`,
            source: node.id,
            target: childResult.nodes[0].id,
            ...defaultEdgeOptions
          });
        }
      });
    }
    
    return { nodes, edges };
  };

  const executionPlanNodes = [];
  const executionPlanEdges = [];
  
  if (executionPlan) {
    const planResult = renderExecutionPlan(executionPlan);
    if (planResult) {
      executionPlanNodes.push(...planResult.nodes);
      executionPlanEdges.push(...planResult.edges);
    }
  }

  return (
    <div className="visual-query-builder">
      <div className="query-builder-tabs">
        <button 
          className={`tab-btn ${activeTab === 'visual' ? 'active' : ''}`}
          onClick={() => setActiveTab('visual')}
        >
          🖱️ Visual Builder
        </button>
        <button 
          className={`tab-btn ${activeTab === 'nested' ? 'active' : ''}`}
          onClick={() => setActiveTab('nested')}
        >
          🔄 Nested Query Analyzer
        </button>
        <button 
          className={`tab-btn ${activeTab === 'advanced' ? 'active' : ''}`}
          onClick={() => setActiveTab('advanced')}
        >
          🧠 Advanced Visualizer
        </button>
      </div>
    
    {activeTab === 'visual' ? (
      <div className="visual-builder-container">
        <div className="query-builder-sidebar">
          <h3>📋 Tables</h3>
          <div className="tables-list">
            {tables.map((table, index) => (
              <div 
                key={index} 
                className="table-item"
                draggable
                onDragStart={(event) => onDragStart(event, 'table', table.name)}
              >
                {table.name}
                <div className="table-columns-preview">
                  {table.columns.slice(0, 3).map((col, i) => (
                    <span key={i} className="column-preview">{col}</span>
                  ))}
                  {table.columns.length > 3 && <span className="more-columns">+{table.columns.length - 3} more</span>}
                </div>
              </div>
            ))}
          </div>
          
          <h3>🔧 Operations</h3>
          <div className="operations-list">
            <div 
              className="operation-item"
              draggable
              onDragStart={(event) => onDragStart(event, 'operation', 'WHERE')}
            >
              WHERE
            </div>
            <div 
              className="operation-item"
              draggable
              onDragStart={(event) => onDragStart(event, 'operation', 'JOIN')}
            >
              JOIN
            </div>
            <div 
              className="operation-item"
              draggable
              onDragStart={(event) => onDragStart(event, 'operation', 'GROUP BY')}
            >
              GROUP BY
            </div>
          </div>
        </div>
        
        <div className="query-builder-main">
          <div className="query-builder-canvas" ref={reactFlowWrapper}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={setReactFlowInstance}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              fitView
            >
              <Controls />
              <Background />
            </ReactFlow>
          </div>
          
          <div className="query-preview">
            <div className="query-preview-header">
              <h3>Generated SQL Query</h3>
              <button 
                className="btn btn-sm" 
                onClick={() => {
                  navigator.clipboard.writeText(query);
                  const copyBtn = document.querySelector('.copy-btn');
                  if (copyBtn) {
                    copyBtn.textContent = '✅ Copied!';
                    setTimeout(() => {
                      copyBtn.textContent = '📋 Copy';
                    }, 2000);
                  }
                }}
              >
                📋 Copy
              </button>
            </div>
            <pre className="sql-code">
              <code>{query}</code>
            </pre>
          </div>
        </div>
      </div>
    ) : activeTab === 'nested' ? (
      <div className="nested-query-container">
        <div className="query-input-section">
          <h3>📝 Write Your Nested Query</h3>
          <textarea
            className="nested-query-input"
            value={nestedQuery}
            onChange={handleNestedQueryChange}
            placeholder="Enter your nested SQL query here..."
            spellCheck="false"
          />
          <div className="query-actions">
            <button 
              className="btn btn-primary"
              onClick={() => {
                try {
                  const ast = parseQuery(nestedQuery);
                  if (ast) {
                    const plan = generateExecutionPlan(nestedQuery);
                    setExecutionPlan(plan);
                  }
                } catch (error) {
                  alert('Error parsing query: ' + error.message);
                }
              }}
            >
              🔄 Analyze Query
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => {
                navigator.clipboard.writeText(nestedQuery);
                alert('Query copied to clipboard!');
              }}
            >
              📋 Copy Query
            </button>
          </div>
        </div>
        
        <div className="execution-plan-section">
          <h3>🔍 Execution Plan</h3>
          {executionPlan ? (
            <div className="execution-plan-visualization">
              <ReactFlow
                nodes={executionPlanNodes}
                edges={executionPlanEdges}
                nodeTypes={nodeTypes}
                defaultEdgeOptions={defaultEdgeOptions}
                fitView
              >
                <Controls />
                <Background />
                <Panel position="top-right">
                  <div className="plan-legend">
                    <div className="legend-item">
                      <div className="legend-color select"></div>
                      <span>SELECT</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color filter"></div>
                      <span>FILTER</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color join"></div>
                      <span>JOIN</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color scan"></div>
                      <span>SCAN</span>
                    </div>
                  </div>
                </Panel>
              </ReactFlow>
            </div>
          ) : (
            <div className="no-plan-message">
              <p>Write a nested SQL query to see its execution plan visualization.</p>
              <p>Example query:</p>
              <pre className="example-query">
{`SELECT e.name, d.department_name
FROM employees e
JOIN departments d ON e.department_id = d.id
WHERE e.salary > (
  SELECT AVG(salary) 
  FROM employees 
  WHERE department_id = e.department_id
)`}
              </pre>
            </div>
          )}
        </div>
        
        <div className="query-explanation">
          <h3>📊 Query Explanation</h3>
          {executionPlan ? (
            <div className="explanation-content">
              <h4>Query Analysis</h4>
              <ul>
                <li>This query contains a correlated subquery in the WHERE clause.</li>
                <li>The database will execute the subquery for each row in the outer query.</li>
                <li>Consider using a JOIN or window function for better performance with large datasets.</li>
              </ul>
              
              <h4>Performance Tips</h4>
              <ul>
                <li>Add an index on the salary and department_id columns for better performance.</li>
                <li>For large tables, consider materializing the subquery result first.</li>
                <li>Use EXPLAIN ANALYZE to get the actual execution plan from your database.</li>
              </ul>
            </div>
          ) : (
            <p>Analyze a query to see detailed explanation and optimization tips.</p>
          )}
        </div>
        
        {optimizationTips.length > 0 && (
          <div className="optimization-tips">
            <h3>💡 Optimization Tips</h3>
            <div className="tips-list">
              {optimizationTips.map((tip, index) => (
                <div key={index} className={`tip-card ${tip.type} impact-${tip.impact}`}>
                  <div className="tip-header">
                    <span className="tip-icon">
                      {tip.type === 'warning' ? '⚠️' : 'ℹ️'}
                    </span>
                    <span className="tip-title">{tip.title}</span>
                    <span className={`tip-impact ${tip.impact}`}>
                      {tip.impact.toUpperCase()}
                    </span>
                  </div>
                  <p className="tip-description">{tip.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      ) : activeTab === 'advanced' ? (
        <div className="advanced-visualizer-container">
          <div className="advanced-header">
            <h2>🧠 Advanced Query Visualizer</h2>
            <p>Visualize complex queries with CTEs, UNIONs, and nested SELECTs</p>
          </div>
          
          <div className="advanced-query-section">
            <h3>📝 Complex Query Editor</h3>
            <textarea
              className="advanced-query-input"
              value={advancedQuery}
              onChange={(e) => setAdvancedQuery(e.target.value)}
              placeholder="Enter complex SQL with CTEs, UNIONs, or nested queries..."
              spellCheck="false"
            />
            <button 
              className="btn btn-primary analyze-advanced-btn"
              onClick={() => {
                const plan = generateExecutionPlan(advancedQuery);
                setExecutionPlan(plan);
                const tips = analyzeQueryForOptimizations(advancedQuery);
                setOptimizationTips(tips);
              }}
            >
              🔍 Analyze Advanced Query
            </button>
          </div>
          
          <div className="advanced-features">
            <div className="feature-card">
              <h4>🔷 CTE Detection</h4>
              <p>{advancedQuery.toUpperCase().includes('WITH') ? '✅ CTE Found' : '❌ No CTE'}</p>
            </div>
            <div className="feature-card">
              <h4>🔗 UNION Detection</h4>
              <p>{advancedQuery.toUpperCase().includes('UNION') ? '✅ UNION Found' : '❌ No UNION'}</p>
            </div>
            <div className="feature-card">
              <h4>🔄 Subquery Count</h4>
              <p>{(advancedQuery.match(/SELECT/gi) || []).length} SELECT statements</p>
            </div>
            <div className="feature-card">
              <h4>🔗 JOIN Count</h4>
              <p>{(advancedQuery.match(/JOIN/gi) || []).length} JOINs</p>
            </div>
          </div>
          
          <div className="advanced-visualization">
            <h3>🎨 Execution Flow Visualization</h3>
            {executionPlan ? (
              <div className="advanced-flow-diagram">
                <ReactFlow
                  nodes={executionPlanNodes}
                  edges={executionPlanEdges}
                  nodeTypes={nodeTypes}
                  defaultEdgeOptions={defaultEdgeOptions}
                  fitView
                >
                  <Controls />
                  <Background />
                  <Panel position="top-right">
                    <div className="plan-legend">
                      <h4>Node Types</h4>
                      <div className="legend-item">
                        <div className="legend-color cte"></div>
                        <span>CTE</span>
                      </div>
                      <div className="legend-item">
                        <div className="legend-color select"></div>
                        <span>SELECT</span>
                      </div>
                      <div className="legend-item">
                        <div className="legend-color join"></div>
                        <span>JOIN</span>
                      </div>
                      <div className="legend-item">
                        <div className="legend-color filter"></div>
                        <span>FILTER</span>
                      </div>
                      <div className="legend-item">
                        <div className="legend-color union"></div>
                        <span>UNION</span>
                      </div>
                    </div>
                  </Panel>
                </ReactFlow>
              </div>
            ) : (
              <div className="no-plan-message">
                <p>Click "Analyze Advanced Query" to visualize the execution plan</p>
              </div>
            )}
          </div>
          
          {optimizationTips.length > 0 && (
            <div className="optimization-tips">
              <h3>💡 Advanced Optimization Tips</h3>
              <div className="tips-list">
                {optimizationTips.map((tip, index) => (
                  <div key={index} className={`tip-card ${tip.type} impact-${tip.impact}`}>
                    <div className="tip-header">
                      <span className="tip-icon">
                        {tip.type === 'warning' ? '⚠️' : 'ℹ️'}
                      </span>
                      <span className="tip-title">{tip.title}</span>
                      <span className={`tip-impact ${tip.impact}`}>
                        {tip.impact.toUpperCase()}
                      </span>
                    </div>
                    <p className="tip-description">{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default VisualQueryBuilder;
