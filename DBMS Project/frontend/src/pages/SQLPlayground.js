import React, { useState, useEffect } from 'react';
import { queryAPI } from '../services/api';
import './SQLPlayground.css';

function SQLPlayground() {
  const [query, setQuery] = useState('SELECT * FROM students LIMIT 5;');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDatabase, setSelectedDatabase] = useState('university');
  const [databases, setDatabases] = useState([]);
  const [showSchema, setShowSchema] = useState(true);
  const [queryHistory, setQueryHistory] = useState([]);

  useEffect(() => {
    fetchDatabases();
    loadQueryHistory();
  }, []);

  const fetchDatabases = async () => {
    try {
      const response = await queryAPI.getDatabases();
      setDatabases(response.data.databases);
    } catch (error) {
      console.error('Error fetching databases:', error);
    }
  };

  const loadQueryHistory = () => {
    const history = JSON.parse(localStorage.getItem('queryHistory') || '[]');
    setQueryHistory(history.slice(0, 10)); // Keep last 10 queries
  };

  const saveQueryToHistory = (query) => {
    const history = JSON.parse(localStorage.getItem('queryHistory') || '[]');
    const newHistory = [query, ...history.filter(q => q !== query)].slice(0, 10);
    localStorage.setItem('queryHistory', JSON.stringify(newHistory));
    setQueryHistory(newHistory);
  };

  const executeQuery = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await queryAPI.executeQuery({
        query: query.trim(),
        database: selectedDatabase
      });

      setResults(response.data);
      saveQueryToHistory(query.trim());
    } catch (error) {
      setError(error.response?.data?.error || 'An error occurred while executing the query');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      executeQuery();
    }
  };

  const insertSampleQuery = (sampleQuery) => {
    setQuery(sampleQuery);
  };

  const clearQuery = () => {
    setQuery('');
    setResults(null);
    setError(null);
  };

  const formatQuery = () => {
    // Simple query formatting
    const formatted = query
      .replace(/\bSELECT\b/gi, '\nSELECT')
      .replace(/\bFROM\b/gi, '\nFROM')
      .replace(/\bWHERE\b/gi, '\nWHERE')
      .replace(/\bJOIN\b/gi, '\nJOIN')
      .replace(/\bORDER BY\b/gi, '\nORDER BY')
      .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
      .replace(/\bHAVING\b/gi, '\nHAVING')
      .trim();
    setQuery(formatted);
  };

  const currentDatabase = databases.find(db => db.name === selectedDatabase);

  const sampleQueries = {
    university: [
      "SELECT * FROM students LIMIT 5;",
      "SELECT first_name, last_name, major FROM students WHERE major = 'Computer Science';",
      "SELECT s.first_name, s.last_name, c.course_name FROM students s JOIN enrollments e ON s.student_id = e.student_id JOIN courses c ON e.course_id = c.course_id;",
      "SELECT major, COUNT(*) as student_count FROM students GROUP BY major ORDER BY student_count DESC;"
    ],
    library: [
      "SELECT * FROM books LIMIT 5;",
      "SELECT title, author FROM books WHERE category = 'Fiction';",
      "SELECT m.name, COUNT(l.loan_id) as books_borrowed FROM members m LEFT JOIN loans l ON m.member_id = l.member_id GROUP BY m.member_id, m.name;",
      "SELECT b.title, m.name FROM books b JOIN loans l ON b.book_id = l.book_id JOIN members m ON l.member_id = m.member_id WHERE l.return_date IS NULL;"
    ],
    ecommerce: [
      "SELECT * FROM products LIMIT 5;",
      "SELECT product_name, price FROM products WHERE price > 50 ORDER BY price DESC;",
      "SELECT c.name, SUM(o.total_amount) as total_spent FROM customers c JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name ORDER BY total_spent DESC;",
      "SELECT p.product_name, SUM(oi.quantity) as total_sold FROM products p JOIN order_items oi ON p.product_id = oi.product_id GROUP BY p.product_id, p.product_name ORDER BY total_sold DESC LIMIT 5;"
    ]
  };

  return (
    <div className="playground-container">
      <div className="playground-header">
        <h1 className="playground-title">🚀 SQL Playground</h1>
        <p className="playground-subtitle">Write, execute, and learn SQL with real databases</p>
      </div>

      <div className="playground-layout">
        {/* Left Sidebar - Schema & Tools */}
        <div className="playground-sidebar">
          <div className="database-selector">
            <h3>📊 Database</h3>
            <select 
              value={selectedDatabase} 
              onChange={(e) => setSelectedDatabase(e.target.value)}
              className="database-select"
            >
              {databases.map(db => (
                <option key={db.name} value={db.name}>
                  {db.display_name}
                </option>
              ))}
            </select>
          </div>

          {showSchema && currentDatabase && (
            <div className="schema-viewer">
              <div className="schema-header">
                <h3>🗂️ Schema</h3>
                <button 
                  className="toggle-schema"
                  onClick={() => setShowSchema(!showSchema)}
                >
                  ▼
                </button>
              </div>
              <div className="schema-content">
                {Object.entries(currentDatabase.schema_info || {}).map(([table, columns]) => (
                  <div key={table} className="table-schema">
                    <h4 className="table-name">{table}</h4>
                    <ul className="columns-list">
                      {columns.map(column => (
                        <li key={column} className="column-item">{column}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="sample-queries">
            <h3>💡 Sample Queries</h3>
            <div className="queries-list">
              {(sampleQueries[selectedDatabase] || []).map((sampleQuery, index) => (
                <button
                  key={index}
                  className="sample-query-btn"
                  onClick={() => insertSampleQuery(sampleQuery)}
                  title={sampleQuery}
                >
                  {sampleQuery.substring(0, 40)}...
                </button>
              ))}
            </div>
          </div>

          {queryHistory.length > 0 && (
            <div className="query-history">
              <h3>📝 Recent Queries</h3>
              <div className="history-list">
                {queryHistory.map((historyQuery, index) => (
                  <button
                    key={index}
                    className="history-query-btn"
                    onClick={() => setQuery(historyQuery)}
                    title={historyQuery}
                  >
                    {historyQuery.substring(0, 30)}...
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Content - Editor & Results */}
        <div className="playground-main">
          <div className="query-editor-section">
            <div className="editor-header">
              <h3>✍️ SQL Editor</h3>
              <div className="editor-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={formatQuery}
                  title="Format Query"
                >
                  🎨 Format
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={clearQuery}
                  title="Clear Query"
                >
                  🗑️ Clear
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={executeQuery}
                  disabled={loading || !query.trim()}
                  title="Execute Query (Ctrl+Enter)"
                >
                  {loading ? '⏳ Running...' : '▶️ Execute'}
                </button>
              </div>
            </div>

            <div className="query-editor">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Write your SQL query here..."
                className="sql-textarea"
                rows={8}
              />
              <div className="editor-hint">
                💡 Press <kbd>Ctrl + Enter</kbd> to execute query
              </div>
            </div>
          </div>

          <div className="results-section">
            <div className="results-header">
              <h3>📋 Results</h3>
              {results && (
                <div className="results-info">
                  {results.rows?.length || 0} rows • {results.execution_time || 0}ms
                </div>
              )}
            </div>

            <div className="results-content">
              {loading && (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Executing query...</p>
                </div>
              )}

              {error && (
                <div className="error-state">
                  <div className="error-icon">❌</div>
                  <h4>Query Error</h4>
                  <p>{error}</p>
                </div>
              )}

              {results && !loading && !error && (
                <div className="results-table-container">
                  {results.rows && results.rows.length > 0 ? (
                    <table className="results-table">
                      <thead>
                        <tr>
                          {results.columns.map(column => (
                            <th key={column}>{column}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.rows.map((row, index) => (
                          <tr key={index}>
                            {results.columns.map(column => (
                              <td key={column}>
                                {row[column] !== null ? String(row[column]) : <span className="null-value">NULL</span>}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="empty-results">
                      <div className="empty-icon">📭</div>
                      <h4>No Results</h4>
                      <p>Your query executed successfully but returned no rows.</p>
                    </div>
                  )}
                </div>
              )}

              {!results && !loading && !error && (
                <div className="welcome-state">
                  <div className="welcome-icon">🎯</div>
                  <h4>Ready to Query!</h4>
                  <p>Write your SQL query above and click Execute to see results.</p>
                  <div className="quick-tips">
                    <h5>Quick Tips:</h5>
                    <ul>
                      <li>Use sample queries from the sidebar to get started</li>
                      <li>Check the schema to see available tables and columns</li>
                      <li>Press Ctrl+Enter to execute queries quickly</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SQLPlayground;
