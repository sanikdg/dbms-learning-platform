import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './SchemaBuilder.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function SchemaBuilder() {
  const [databases, setDatabases] = useState([]);
  const [selectedDb, setSelectedDb] = useState(null);
  const [tables, setTables] = useState([]);
  const [showCreateDb, setShowCreateDb] = useState(false);
  const [showCreateTable, setShowCreateTable] = useState(false);
  const [newDbName, setNewDbName] = useState('');
  const [newDbDesc, setNewDbDesc] = useState('');
  const [query, setQuery] = useState('');
  const [queryResult, setQueryResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDatabases();
  }, []);

  const fetchDatabases = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/schema/databases`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDatabases(response.data.databases);
    } catch (error) {
      console.error('Error fetching databases:', error);
    } finally {
      setLoading(false);
    }
  };

  const createDatabase = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/schema/databases`, {
        name: newDbName,
        description: newDbDesc
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setNewDbName('');
      setNewDbDesc('');
      setShowCreateDb(false);
      fetchDatabases();
    } catch (error) {
      console.error('Error creating database:', error);
      alert('Error creating database: ' + (error.response?.data?.error || error.message));
    }
  };

  const selectDatabase = async (db) => {
    setSelectedDb(db);
    setTables(db.tables || []);
  };

  const createTable = async (tableData) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/schema/databases/${selectedDb.id}/tables`, tableData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh database data
      const response = await axios.get(`${API_URL}/schema/databases/${selectedDb.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedDb(response.data.database);
      setTables(response.data.database.tables);
      setShowCreateTable(false);
    } catch (error) {
      console.error('Error creating table:', error);
      alert('Error creating table: ' + (error.response?.data?.error || error.message));
    }
  };

  const executeQuery = async () => {
    if (!selectedDb || !query.trim()) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/schema/databases/${selectedDb.id}/execute`, {
        query: query
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setQueryResult(response.data);
    } catch (error) {
      console.error('Error executing query:', error);
      setQueryResult({
        success: false,
        error: error.response?.data?.error || error.message
      });
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="schema-builder-page">
      {/* Header */}
      <div className="schema-header">
        <h1>🏗️ Database Schema Builder</h1>
        <p>Design your own databases with visual ER diagrams</p>
      </div>

      <div className="schema-content">
        {/* Sidebar */}
        <div className="schema-sidebar">
          <div className="sidebar-section">
            <div className="sidebar-header">
              <h3>My Databases</h3>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setShowCreateDb(true)}
              >
                + New DB
              </button>
            </div>
            
            <div className="database-list">
              {databases.map(db => (
                <div 
                  key={db.id}
                  className={`database-item ${selectedDb?.id === db.id ? 'active' : ''}`}
                  onClick={() => selectDatabase(db)}
                >
                  <div className="db-icon">🗄️</div>
                  <div className="db-info">
                    <div className="db-name">{db.name}</div>
                    <div className="db-tables">{db.tables?.length || 0} tables</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedDb && (
            <div className="sidebar-section">
              <div className="sidebar-header">
                <h3>Tables</h3>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowCreateTable(true)}
                >
                  + Add Table
                </button>
              </div>
              
              <div className="table-list">
                {tables.map(table => (
                  <div key={table.id} className="table-item">
                    <div className="table-icon">📋</div>
                    <div className="table-info">
                      <div className="table-name">{table.name}</div>
                      <div className="table-columns">{table.columns?.length || 0} columns</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="schema-main">
          {!selectedDb ? (
            <div className="empty-state">
              <div className="empty-icon">🏗️</div>
              <h3>Select or Create a Database</h3>
              <p>Choose a database from the sidebar to start designing your schema</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowCreateDb(true)}
              >
                Create Your First Database
              </button>
            </div>
          ) : (
            <div className="schema-workspace">
              {/* ER Diagram Area */}
              <div className="er-diagram-section">
                <h3>📊 ER Diagram: {selectedDb.name}</h3>
                <div className="er-canvas">
                  {tables.length === 0 ? (
                    <div className="empty-canvas">
                      <p>No tables yet. Add your first table to see the ER diagram!</p>
                      <button 
                        className="btn btn-primary"
                        onClick={() => setShowCreateTable(true)}
                      >
                        Add First Table
                      </button>
                    </div>
                  ) : (
                    <div className="tables-grid">
                      {tables.map(table => (
                        <div key={table.id} className="table-box">
                          <div className="table-header">
                            <strong>{table.name}</strong>
                          </div>
                          <div className="table-columns">
                            {table.columns?.map(col => (
                              <div key={col.id} className="column-row">
                                <span className={`column-name ${col.is_primary_key ? 'primary-key' : ''}`}>
                                  {col.is_primary_key && '🔑 '}
                                  {col.is_foreign_key && '🔗 '}
                                  {col.name}
                                </span>
                                <span className="column-type">{col.data_type}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Query Section */}
              <div className="query-section">
                <h3>💻 Query Executor</h3>
                <div className="query-editor">
                  <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Write your SQL query here..."
                    rows={6}
                  />
                  <button 
                    className="btn btn-primary"
                    onClick={executeQuery}
                    disabled={!query.trim()}
                  >
                    Execute Query
                  </button>
                </div>

                {queryResult && (
                  <div className={`query-result ${queryResult.success ? 'success' : 'error'}`}>
                    {queryResult.success ? (
                      <div>
                        <div className="result-info">
                          ✅ Query executed successfully! 
                          ({queryResult.row_count} rows, {queryResult.execution_time?.toFixed(3)}s)
                        </div>
                        {queryResult.data?.length > 0 && (
                          <div className="result-table">
                            <table>
                              <thead>
                                <tr>
                                  {queryResult.columns?.map(col => (
                                    <th key={col}>{col}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {queryResult.data.slice(0, 10).map((row, idx) => (
                                  <tr key={idx}>
                                    {queryResult.columns?.map(col => (
                                      <td key={col}>{row[col]}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {queryResult.data.length > 10 && (
                              <div className="result-note">
                                Showing first 10 rows of {queryResult.row_count} total
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="error-message">
                        ❌ Error: {queryResult.error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Database Modal */}
      {showCreateDb && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New Database</h3>
            <div className="form-group">
              <label>Database Name</label>
              <input
                type="text"
                value={newDbName}
                onChange={(e) => setNewDbName(e.target.value)}
                placeholder="Enter database name"
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newDbDesc}
                onChange={(e) => setNewDbDesc(e.target.value)}
                placeholder="Enter description (optional)"
                rows={3}
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreateDb(false)}>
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
      )}

      {/* Create Table Modal */}
      {showCreateTable && (
        <TableCreator 
          onClose={() => setShowCreateTable(false)}
          onCreate={createTable}
        />
      )}
    </div>
  );
}

// Table Creator Component
function TableCreator({ onClose, onCreate }) {
  const [tableName, setTableName] = useState('');
  const [columns, setColumns] = useState([
    { name: 'id', data_type: 'INTEGER', is_primary_key: true, is_nullable: false }
  ]);

  const addColumn = () => {
    setColumns([...columns, {
      name: '',
      data_type: 'TEXT',
      is_primary_key: false,
      is_foreign_key: false,
      is_nullable: true,
      is_unique: false
    }]);
  };

  const updateColumn = (index, field, value) => {
    const newColumns = [...columns];
    newColumns[index][field] = value;
    setColumns(newColumns);
  };

  const removeColumn = (index) => {
    if (columns.length > 1) {
      setColumns(columns.filter((_, i) => i !== index));
    }
  };

  const handleCreate = () => {
    if (!tableName.trim()) {
      alert('Table name is required');
      return;
    }

    const validColumns = columns.filter(col => col.name.trim());
    if (validColumns.length === 0) {
      alert('At least one column is required');
      return;
    }

    onCreate({
      name: tableName,
      columns: validColumns
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal large">
        <h3>Create New Table</h3>
        
        <div className="form-group">
          <label>Table Name</label>
          <input
            type="text"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="Enter table name"
          />
        </div>

        <div className="columns-section">
          <div className="section-header">
            <h4>Columns</h4>
            <button className="btn btn-sm btn-secondary" onClick={addColumn}>
              + Add Column
            </button>
          </div>

          <div className="columns-list">
            {columns.map((column, index) => (
              <div key={index} className="column-editor">
                <input
                  type="text"
                  placeholder="Column name"
                  value={column.name}
                  onChange={(e) => updateColumn(index, 'name', e.target.value)}
                />
                <select
                  value={column.data_type}
                  onChange={(e) => updateColumn(index, 'data_type', e.target.value)}
                >
                  <option value="TEXT">TEXT</option>
                  <option value="INTEGER">INTEGER</option>
                  <option value="REAL">REAL</option>
                  <option value="BLOB">BLOB</option>
                  <option value="DATE">DATE</option>
                  <option value="DATETIME">DATETIME</option>
                </select>
                <label>
                  <input
                    type="checkbox"
                    checked={column.is_primary_key}
                    onChange={(e) => updateColumn(index, 'is_primary_key', e.target.checked)}
                  />
                  PK
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={!column.is_nullable}
                    onChange={(e) => updateColumn(index, 'is_nullable', !e.target.checked)}
                  />
                  NOT NULL
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={column.is_unique}
                    onChange={(e) => updateColumn(index, 'is_unique', e.target.checked)}
                  />
                  UNIQUE
                </label>
                {columns.length > 1 && (
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => removeColumn(index)}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleCreate}>
            Create Table
          </button>
        </div>
      </div>
    </div>
  );
}

export default SchemaBuilder;
