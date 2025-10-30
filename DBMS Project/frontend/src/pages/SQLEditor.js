import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { queryAPI, databaseAPI } from '../services/api';
import QueryResults from '../components/QueryResults';
import ChartVisualization from '../components/ChartVisualization';
import DatabaseAnimationPanel from '../components/DatabaseAnimationPanel';
import TableVisualization from '../components/TableVisualization';
import SimpleQueryBuilder from '../components/SimpleQueryBuilder';
import './SQLEditor.css';

function SQLEditor() {
  const [query, setQuery] = useState('-- Welcome to the Free SQL Editor!\n-- Create your own databases and tables\n-- Example:\n-- CREATE DATABASE my_database;\n-- USE my_database;\n-- CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(100));\n\nSELECT "Hello World!" as message;');
  const [databases, setDatabases] = useState([]);
  const [selectedDb, setSelectedDb] = useState(null);
  const [schema, setSchema] = useState(null);
  const [result, setResult] = useState(null);
  const [visualization, setVisualization] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('results');
  const [visualizationTab, setVisualizationTab] = useState('animation');
  const [editorMode, setEditorMode] = useState('sandbox'); // 'predefined' or 'sandbox'
  const [userDatabases, setUserDatabases] = useState([]);
  const [showCreateDbModal, setShowCreateDbModal] = useState(false);
  const [newDbName, setNewDbName] = useState('');
  const [queryHistory, setQueryHistory] = useState([]);
  const [currentSchema, setCurrentSchema] = useState(null);
  const [vizOpen, setVizOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [useVisualBuilder, setUseVisualBuilder] = useState(false);

  useEffect(() => {
    fetchDatabases();
    loadQueryHistory();
    if (editorMode === 'sandbox') {
      fetchUserDatabases();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedDb && editorMode === 'predefined') {
      fetchSchema();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDb, editorMode]);

  useEffect(() => {
    if (editorMode === 'sandbox') {
      fetchUserDatabases();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorMode]);

  useEffect(() => {
    if (editorMode === 'sandbox' && userDatabases.length > 0) {
      fetchCurrentSchema();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userDatabases]);

  const loadQueryHistory = () => {
    const history = JSON.parse(localStorage.getItem('queryHistory') || '[]');
    setQueryHistory(history.slice(0, 10));
  };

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

  const fetchSchema = async () => {
    try {
      const response = await databaseAPI.getSchema(selectedDb.id);
      setSchema(response.data.schema);
    } catch (error) {
      console.error('Error fetching schema:', error);
    }
  };

  const handleExecuteQuery = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);
    setVisualization(null);

    try {
      let response;
      
      if (editorMode === 'sandbox') {
        // Execute in sandbox mode - allows any SQL including DDL
        response = await queryAPI.executeSandbox({
          query: query.trim(),
          user_id: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : null
        });
      } else {
        // Execute in predefined database mode
        if (!selectedDb) {
          setResult({
            success: false,
            error: 'Please select a database first',
          });
          setLoading(false);
          return;
        }
        
        response = await queryAPI.execute({
          query: query,
          database_type: selectedDb.database_type,
          database_name: selectedDb.name,
        });
      }

      setResult(response.data.result);
      setVisualization(response.data.visualization);
      setActiveTab('results');
      
      // Save to query history
      saveToHistory(query.trim());
      
      // Refresh user databases and schema if in sandbox mode
      if (editorMode === 'sandbox') {
        fetchUserDatabases();
        // If it's a CREATE TABLE operation, update the schema
        if (response.data.result.query_type === 'CREATE_TABLE') {
          setTimeout(() => {
            fetchCurrentSchema();
          }, 500);
        }
      }
      
    } catch (error) {
      setResult({
        success: false,
        error: error.response?.data?.error || 'Query execution failed',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDatabases = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        const response = await databaseAPI.getUserDatabases(user.id);
        setUserDatabases(response.data.databases || []);
      }
    } catch (error) {
      console.error('Error fetching user databases:', error);
    }
  };

  const fetchCurrentSchema = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && userDatabases.length > 0) {
        // For now, get schema from the first database or current database
        // This is a simplified approach - in a real app you'd track the current database
        const currentDb = userDatabases[0];
        if (currentDb) {
          const response = await queryAPI.executeSandbox({
            query: `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';`,
            user_id: user.id
          });
          
          if (response.data.result.success && response.data.result.data) {
            const tables = {};
            for (const row of response.data.result.data) {
              const tableName = row.name;
              // Get table schema
              const schemaResponse = await queryAPI.executeSandbox({
                query: `PRAGMA table_info(${tableName});`,
                user_id: user.id
              });
              
              if (schemaResponse.data.result.success) {
                tables[tableName] = schemaResponse.data.result.data.map(col => ({
                  name: col.name,
                  type: col.type,
                  not_null: Boolean(col.notnull),
                  primary_key: Boolean(col.pk)
                }));
              }
            }
            setCurrentSchema(tables);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching current schema:', error);
    }
  };

  const createDatabase = async () => {
    if (!newDbName.trim()) return;
    
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      
      // Create database using the sandbox executor
      const response = await queryAPI.executeSandbox({
        query: `CREATE DATABASE ${newDbName};`,
        user_id: user.id
      });
      
      if (response.data.result.success) {
        setNewDbName('');
        setShowCreateDbModal(false);
        
        // Refresh the user databases list
        await fetchUserDatabases();
        
        // Auto-insert USE statement
        setQuery(`USE ${newDbName};\n\n-- Start creating your tables here\n`);
        
        // Show success message
        setResult({
          success: true,
          message: `Database "${newDbName}" created successfully!`,
          query_type: 'CREATE_DATABASE'
        });
      } else {
        setResult({
          success: false,
          error: response.data.result.error || 'Failed to create database'
        });
      }
      
    } catch (error) {
      console.error('Error creating database:', error);
      setResult({
        success: false,
        error: error.response?.data?.error || 'Error creating database'
      });
    }
  };

  const saveToHistory = (executedQuery) => {
    const history = JSON.parse(localStorage.getItem('queryHistory') || '[]');
    const newHistory = [
      {
        query: executedQuery,
        timestamp: new Date().toISOString(),
        mode: editorMode
      },
      ...history.filter(h => h.query !== executedQuery)
    ].slice(0, 20); // Keep last 20 queries
    
    localStorage.setItem('queryHistory', JSON.stringify(newHistory));
    setQueryHistory(newHistory);
  };

  const loadFromHistory = (historicalQuery) => {
    setQuery(historicalQuery);
  };

  const handleFormatQuery = async () => {
    try {
      const response = await queryAPI.format({ query });
      setQuery(response.data.formatted_query);
    } catch (error) {
      console.error('Error formatting query:', error);
    }
  };

  const loadSampleQuery = (sampleQuery) => {
    setQuery(sampleQuery);
  };

  return (
    <div className="sql-editor-page">
      <div className={`editor-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {!sidebarCollapsed && (
          <div className="sidebar">
          {/* Mode Selector */}
          <div className="sidebar-section">
            <h3>🎯 Editor Mode</h3>
            <div className="mode-selector">
              <button 
                className={`mode-btn ${editorMode === 'sandbox' ? 'active' : ''}`}
                onClick={() => setEditorMode('sandbox')}
              >
                🆓 Free Sandbox
              </button>
              <button 
                className={`mode-btn ${editorMode === 'predefined' ? 'active' : ''}`}
                onClick={() => setEditorMode('predefined')}
              >
                📚 Learning Mode
              </button>
            </div>
            <p className="mode-description">
              {editorMode === 'sandbox' 
                ? 'Create your own databases, tables, and execute any SQL commands!' 
                : 'Practice with predefined educational databases.'}
            </p>
          </div>

          {/* Sandbox Mode - User Databases */}
          {editorMode === 'sandbox' && (
            <div className="sidebar-section">
              <div className="section-header">
                <h3>🗄️ Your Databases</h3>
                <button 
                  className="create-db-btn"
                  onClick={() => setShowCreateDbModal(true)}
                >
                  + New DB
                </button>
              </div>
              
              {userDatabases.length > 0 ? (
                <div className="user-databases">
                  {userDatabases.map((db, idx) => (
                    <div key={idx} className="user-db-item">
                      <span className="db-name">📊 {db.name}</span>
                      <button 
                        className="use-db-btn"
                        onClick={() => setQuery(prev => `USE ${db.name};\n\n${prev}`)}
                      >
                        USE
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-databases">
                  <p>No databases yet. Create your first database!</p>
                  <div className="quick-start">
                    <h4>Quick Start:</h4>
                    <code>CREATE DATABASE my_db;</code>
                    <code>USE my_db;</code>
                    <code>CREATE TABLE users (id INT, name VARCHAR(100));</code>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Learning Mode - Predefined Databases */}
          {editorMode === 'predefined' && (
            <div className="sidebar-section">
              <h3>📚 Learning Databases</h3>
              <select 
                className="db-select"
                value={selectedDb?.id || ''}
                onChange={(e) => {
                  const db = databases.find(d => d.id === parseInt(e.target.value));
                  setSelectedDb(db);
                }}
              >
                <option value="">Select a database...</option>
                {databases.map((db) => (
                  <option key={db.id} value={db.id}>
                    {db.display_name}
                  </option>
                ))}
              </select>
              {selectedDb && (
                <div className="db-info">
                  <p className="db-description">{selectedDb.description}</p>
                  <span className="db-type">{selectedDb.database_type}</span>
                </div>
              )}
            </div>
          )}

          {schema && (
            <div className="sidebar-section">
              <h3>Schema</h3>
              <div className="schema-list">
                {Object.entries(schema).map(([tableName, columns]) => (
                  <div key={tableName} className="schema-table">
                    <div className="table-name">📊 {tableName}</div>
                    <div className="columns-list">
                      {columns.map((col, idx) => (
                        <div key={idx} className="column-item">
                          <span className="column-name">{col.name}</span>
                          <span className="column-type">{col.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sample Queries for Learning Mode */}
          {editorMode === 'predefined' && selectedDb?.sample_queries && selectedDb.sample_queries.length > 0 && (
            <div className="sidebar-section">
              <h3>📝 Sample Queries</h3>
              <div className="sample-queries">
                {selectedDb.sample_queries.map((sq, idx) => (
                  <button
                    key={idx}
                    className="sample-query-btn"
                    onClick={() => loadSampleQuery(sq)}
                  >
                    Query {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SQL Templates for Sandbox Mode */}
          {editorMode === 'sandbox' && (
            <div className="sidebar-section">
              <h3>🛠️ SQL Templates</h3>
              <div className="sql-templates">
                <button 
                  className="template-btn"
                  onClick={() => setQuery('CREATE DATABASE my_database;\nUSE my_database;\n\n-- Create your tables here\nCREATE TABLE users (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(100) UNIQUE,\n  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);')}
                >
                  🗄️ Create Database
                </button>
                <button 
                  className="template-btn"
                  onClick={() => setQuery('CREATE TABLE products (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name VARCHAR(100) NOT NULL,\n  price DECIMAL(10,2),\n  category VARCHAR(50),\n  stock_quantity INTEGER DEFAULT 0,\n  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);')}
                >
                  📊 Create Table
                </button>
                <button 
                  className="template-btn"
                  onClick={() => setQuery('INSERT INTO users (name, email) VALUES \n  (\'John Doe\', \'john@example.com\'),\n  (\'Jane Smith\', \'jane@example.com\'),\n  (\'Bob Johnson\', \'bob@example.com\');')}
                >
                  ➕ Insert Data
                </button>
                <button 
                  className="template-btn"
                  onClick={() => setQuery('SELECT u.name, u.email, p.name as product_name, p.price\nFROM users u\nJOIN orders o ON u.id = o.user_id\nJOIN products p ON o.product_id = p.id\nWHERE p.price > 50\nORDER BY p.price DESC;')}
                >
                  🔗 Complex Query
                </button>
              </div>
            </div>
          )}

          {/* Query History */}
          {queryHistory.length > 0 && (
            <div className="sidebar-section">
              <h3>📜 Query History</h3>
              <div className="query-history">
                {queryHistory.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="history-item">
                    <button 
                      className="history-query-btn"
                      onClick={() => loadFromHistory(item.query)}
                      title={item.query}
                    >
                      <span className="history-mode">{item.mode === 'sandbox' ? '🆓' : '📚'}</span>
                      <span className="history-preview">
                        {item.query.substring(0, 30)}...
                      </span>
                    </button>
                    <span className="history-time">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        )}

        <button 
          className="sidebar-toggle"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? 'Show Sidebar' : 'Hide Sidebar'}
        >
          {sidebarCollapsed ? '▶' : '◀'}
        </button>

        <div className="editor-content-wrapper">
          <div className="editor-header">
            <h2>SQL Query Editor</h2>
            <div className="editor-actions">
              <button 
                className={`btn btn-secondary ${useVisualBuilder ? 'active' : ''}`}
                onClick={() => setUseVisualBuilder(v => !v)}
                title={useVisualBuilder ? 'Switch to Code Editor' : 'Switch to Visual Builder'}
              >
                {useVisualBuilder ? '💻 Code Editor' : '🔧 Visual Builder'}
              </button>
              {!useVisualBuilder && (
                <>
                  <button className="btn btn-secondary" onClick={handleFormatQuery}>
                    ✨ Format
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleExecuteQuery}
                    disabled={loading}
                  >
                    {loading ? '⏳ Executing...' : '▶ Run Query'}
                  </button>
                </>
              )}
              <button 
                className={`btn btn-secondary ${vizOpen ? 'active' : ''}`}
                onClick={() => setVizOpen(v => !v)}
                title={vizOpen ? 'Hide visualization panel' : 'Show visualization panel'}
              >
                {vizOpen ? '✕ Hide Viz' : '📊 Show Viz'}
              </button>
            </div>
          </div>

          <div className={`main-editor ${vizOpen ? 'with-viz' : ''}`}>
            {vizOpen && (
            <div className="visualization-panel">
              <div className="visualization-tabs">
                <button
                  className={`viz-tab ${visualizationTab === 'animation' ? 'active' : ''}`}
                  onClick={() => setVisualizationTab('animation')}
                >
                  🎬 Live Animation
                </button>
                <button
                  className={`viz-tab ${visualizationTab === 'table' ? 'active' : ''}`}
                  onClick={() => setVisualizationTab('table')}
                >
                  📊 Table View
                </button>
              </div>
              <div className="visualization-content">
                {visualizationTab === 'animation' && (
                  <DatabaseAnimationPanel 
                    result={result}
                    userDatabases={userDatabases}
                    currentSchema={currentSchema || schema}
                  />
                )}
                {visualizationTab === 'table' && (
                  <TableVisualization 
                    result={result}
                    schema={currentSchema || schema}
                  />
                )}
              </div>
            </div>
            )}

            <div className="editor-section">
          {useVisualBuilder ? (
            <SimpleQueryBuilder 
              schema={currentSchema || schema}
              selectedDb={selectedDb}
              editorMode={editorMode}
            />
          ) : (
            <>
              <div className="editor-wrapper">
                <Editor
                  height="100%"
                  defaultLanguage="sql"
                  value={query}
                  onChange={(value) => setQuery(value || '')}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 15,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    wordWrap: 'on',
                    scrollbar: {
                      vertical: 'visible',
                      horizontal: 'visible',
                      useShadows: false,
                      verticalScrollbarSize: 12,
                      horizontalScrollbarSize: 12,
                    },
                    renderLineHighlight: 'all',
                    cursorBlinking: 'smooth',
                    smoothScrolling: true,
                    padding: { top: 15, bottom: 15 },
                    lineHeight: 24,
                  }}
                />
              </div>

              <div className="results-container">
            <div className="results-tabs">
              <button
                className={`tab ${activeTab === 'results' ? 'active' : ''}`}
                onClick={() => setActiveTab('results')}
              >
                Results
              </button>
              {visualization && visualization.recommended_charts.length > 0 && (
                <button
                  className={`tab ${activeTab === 'visualization' ? 'active' : ''}`}
                  onClick={() => setActiveTab('visualization')}
                >
                  Visualization
                </button>
              )}
            </div>

            <div className="results-content">
              {loading && <div className="spinner"></div>}
              
              {!loading && result && activeTab === 'results' && (
                <QueryResults result={result} />
              )}

              {!loading && visualization && activeTab === 'visualization' && (
                <ChartVisualization 
                  data={result.data}
                  visualization={visualization}
                />
              )}

              {!loading && !result && (
                <div className="empty-state">
                  <p>Execute a query to see results</p>
                </div>
              )}
            </div>
          </div>
            </>
          )}
          </div>
          </div>
          </div>
        </div>

        {/* Create Database Modal */}
        {showCreateDbModal && (
        <div className="modal-overlay">
          <div className="create-db-modal">
            <div className="modal-header">
              <h3>🗄️ Create New Database</h3>
              <button 
                className="close-modal"
                onClick={() => setShowCreateDbModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="input-group">
                <label>Database Name:</label>
                <input
                  type="text"
                  value={newDbName}
                  onChange={(e) => setNewDbName(e.target.value)}
                  placeholder="Enter database name..."
                  onKeyPress={(e) => e.key === 'Enter' && createDatabase()}
                />
              </div>
              <div className="modal-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowCreateDbModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={createDatabase}
                  disabled={!newDbName.trim()}
                >
                  Create Database
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
    </div>
  );
}

export default SQLEditor;
