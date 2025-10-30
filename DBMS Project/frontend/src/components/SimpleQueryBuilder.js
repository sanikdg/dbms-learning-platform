import React, { useState, useEffect } from 'react';
import { queryAPI, databaseAPI } from '../services/api';
import QueryResults from './QueryResults';
import './SimpleQueryBuilder.css';

const SimpleQueryBuilder = ({ schema, selectedDb, editorMode }) => {
  const [selectedTable, setSelectedTable] = useState('');
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [whereColumn, setWhereColumn] = useState('');
  const [whereOperator, setWhereOperator] = useState('=');
  const [whereValue, setWhereValue] = useState('');
  const [orderByColumn, setOrderByColumn] = useState('');
  const [orderByDirection, setOrderByDirection] = useState('ASC');
  const [limitValue, setLimitValue] = useState('');
  const [generatedSQL, setGeneratedSQL] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Get available tables from schema
  const tables = schema ? Object.keys(schema) : [];

  // Get columns for selected table
  const availableColumns = selectedTable && schema ? schema[selectedTable] : [];

  // Generate SQL query whenever selections change
  useEffect(() => {
    if (!selectedTable || selectedColumns.length === 0) {
      setGeneratedSQL('-- Select a table and columns to build your query');
      return;
    }

    let sql = `SELECT ${selectedColumns.join(', ')}\nFROM ${selectedTable}`;

    // Add WHERE clause if specified
    if (whereColumn && whereValue) {
      const isNumeric = !isNaN(whereValue);
      const formattedValue = isNumeric ? whereValue : `'${whereValue}'`;
      sql += `\nWHERE ${whereColumn} ${whereOperator} ${formattedValue}`;
    }

    // Add ORDER BY clause if specified
    if (orderByColumn) {
      sql += `\nORDER BY ${orderByColumn} ${orderByDirection}`;
    }

    // Add LIMIT clause if specified
    if (limitValue && !isNaN(limitValue) && parseInt(limitValue) > 0) {
      sql += `\nLIMIT ${limitValue}`;
    }

    sql += ';';
    setGeneratedSQL(sql);
  }, [selectedTable, selectedColumns, whereColumn, whereOperator, whereValue, orderByColumn, orderByDirection, limitValue]);

  // Handle table selection
  const handleTableChange = (e) => {
    const table = e.target.value;
    setSelectedTable(table);
    setSelectedColumns([]); // Reset columns when table changes
    setWhereColumn('');
    setWhereValue('');
    setOrderByColumn('');
    setLimitValue('');
  };

  // Handle column selection (multi-select)
  const handleColumnToggle = (columnName) => {
    setSelectedColumns(prev => {
      if (prev.includes(columnName)) {
        return prev.filter(col => col !== columnName);
      } else {
        return [...prev, columnName];
      }
    });
  };

  // Select all columns
  const handleSelectAll = () => {
    if (availableColumns.length === 0) return;
    const allColumnNames = availableColumns.map(col => col.name);
    setSelectedColumns(allColumnNames);
  };

  // Clear all selections
  const handleClearAll = () => {
    setSelectedColumns([]);
  };

  // Execute the generated query
  const handleRunQuery = async () => {
    if (!generatedSQL || generatedSQL.startsWith('--')) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let response;
      
      if (editorMode === 'sandbox') {
        response = await queryAPI.executeSandbox({
          query: generatedSQL,
          user_id: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : null
        });
      } else {
        if (!selectedDb) {
          setResult({
            success: false,
            error: 'Please select a database first',
          });
          setLoading(false);
          return;
        }
        
        response = await queryAPI.execute({
          query: generatedSQL,
          database_type: selectedDb.database_type,
          database_name: selectedDb.name,
        });
      }

      setResult(response.data.result);
    } catch (error) {
      setResult({
        success: false,
        error: error.response?.data?.error || 'Query execution failed',
      });
    } finally {
      setLoading(false);
    }
  };

  // Copy SQL to clipboard
  const handleCopySQL = () => {
    navigator.clipboard.writeText(generatedSQL);
    alert('SQL copied to clipboard!');
  };

  return (
    <div className="simple-query-builder">
      <div className="builder-header">
        <h3>🔧 Visual Query Builder</h3>
        <p className="builder-description">Build SQL queries visually without writing code</p>
      </div>

      {/* Help Section */}
      {!selectedTable && (
        <div className="builder-help">
          <div className="help-icon">💡</div>
          <div className="help-content">
            <h4>Getting Started</h4>
            <p>The Visual Query Builder helps you create SQL queries step-by-step:</p>
            <ol>
              <li><strong>Select a Table</strong> - Choose which table to query</li>
              <li><strong>Pick Columns</strong> - Select the data you want to see</li>
              <li><strong>Add Filters</strong> - Optionally filter results with conditions</li>
              <li><strong>Sort & Limit</strong> - Organize and limit your results</li>
              <li><strong>Run Query</strong> - Execute and see the results!</li>
            </ol>
            <p className="help-note">Watch the SQL preview update in real-time as you make selections!</p>
          </div>
        </div>
      )}

      <div className="builder-content">
        {/* Table Selection */}
        <div className="builder-section">
          <label className="builder-label">
            <span className="label-icon">📊</span>
            Select Table
          </label>
          <select 
            className="builder-select"
            value={selectedTable}
            onChange={handleTableChange}
          >
            <option value="">-- Choose a table --</option>
            {tables.map(table => (
              <option key={table} value={table}>{table}</option>
            ))}
          </select>
        </div>

        {/* Column Selection */}
        {selectedTable && (
          <div className="builder-section">
            <div className="section-header">
              <label className="builder-label">
                <span className="label-icon">📋</span>
                Select Columns
              </label>
              <div className="column-actions">
                <button 
                  className="btn-small btn-secondary"
                  onClick={handleSelectAll}
                >
                  Select All
                </button>
                <button 
                  className="btn-small btn-secondary"
                  onClick={handleClearAll}
                >
                  Clear
                </button>
              </div>
            </div>
            
            <div className="columns-grid">
              {availableColumns.map((col, idx) => (
                <div 
                  key={idx} 
                  className={`column-checkbox ${selectedColumns.includes(col.name) ? 'selected' : ''}`}
                  onClick={() => handleColumnToggle(col.name)}
                >
                  <input 
                    type="checkbox"
                    checked={selectedColumns.includes(col.name)}
                    onChange={() => {}}
                  />
                  <div className="column-info">
                    <span className="column-name">{col.name}</span>
                    <span className="column-type">{col.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WHERE Condition (Optional) */}
        {selectedTable && selectedColumns.length > 0 && (
          <div className="builder-section">
            <label className="builder-label">
              <span className="label-icon">🔍</span>
              Filter Condition (WHERE)
            </label>
            
            <div className="where-clause">
              <select 
                className="builder-select where-column"
                value={whereColumn}
                onChange={(e) => setWhereColumn(e.target.value)}
              >
                <option value="">-- No filter --</option>
                {availableColumns.map((col, idx) => (
                  <option key={idx} value={col.name}>{col.name}</option>
                ))}
              </select>

              {whereColumn && (
                <>
                  <select 
                    className="builder-select where-operator"
                    value={whereOperator}
                    onChange={(e) => setWhereOperator(e.target.value)}
                  >
                    <option value="=">=</option>
                    <option value="!=">!=</option>
                    <option value=">">{'>'}</option>
                    <option value="<">{'<'}</option>
                    <option value=">=">{'>='}</option>
                    <option value="<=">{'<='}</option>
                    <option value="LIKE">LIKE</option>
                  </select>

                  <input 
                    type="text"
                    className="builder-input where-value"
                    placeholder="Enter value..."
                    value={whereValue}
                    onChange={(e) => setWhereValue(e.target.value)}
                  />
                </>
              )}
            </div>
          </div>
        )}

        {/* ORDER BY (Optional) */}
        {selectedTable && selectedColumns.length > 0 && (
          <div className="builder-section">
            <label className="builder-label">
              <span className="label-icon">🔢</span>
              Sort Results (ORDER BY)
            </label>
            
            <div className="order-by-clause">
              <select 
                className="builder-select order-column"
                value={orderByColumn}
                onChange={(e) => setOrderByColumn(e.target.value)}
              >
                <option value="">-- No sorting --</option>
                {availableColumns.map((col, idx) => (
                  <option key={idx} value={col.name}>{col.name}</option>
                ))}
              </select>

              {orderByColumn && (
                <select 
                  className="builder-select order-direction"
                  value={orderByDirection}
                  onChange={(e) => setOrderByDirection(e.target.value)}
                >
                  <option value="ASC">Ascending (A-Z, 0-9)</option>
                  <option value="DESC">Descending (Z-A, 9-0)</option>
                </select>
              )}
            </div>
          </div>
        )}

        {/* LIMIT (Optional) */}
        {selectedTable && selectedColumns.length > 0 && (
          <div className="builder-section">
            <label className="builder-label">
              <span className="label-icon">🔢</span>
              Limit Results
            </label>
            
            <input 
              type="number"
              className="builder-input limit-input"
              placeholder="e.g., 10 (leave empty for all results)"
              value={limitValue}
              onChange={(e) => setLimitValue(e.target.value)}
              min="1"
            />
          </div>
        )}

        {/* Generated SQL Preview */}
        <div className="builder-section sql-preview-section">
          <div className="section-header">
            <label className="builder-label">
              <span className="label-icon">💻</span>
              Generated SQL
            </label>
            <button 
              className="btn-small btn-secondary"
              onClick={handleCopySQL}
              disabled={generatedSQL.startsWith('--')}
            >
              📋 Copy
            </button>
          </div>
          
          <pre className="sql-preview">
            <code>{generatedSQL}</code>
          </pre>
        </div>

        {/* Run Query Button */}
        <div className="builder-actions">
          <button 
            className="btn btn-primary run-query-btn"
            onClick={handleRunQuery}
            disabled={loading || !selectedTable || selectedColumns.length === 0}
          >
            {loading ? '⏳ Executing...' : '▶ Run Query'}
          </button>
        </div>

        {/* Results Display */}
        {result && (
          <div className="builder-results">
            <h4>Query Results</h4>
            <QueryResults result={result} />
          </div>
        )}

        {loading && (
          <div className="builder-loading">
            <div className="spinner"></div>
            <p>Executing query...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleQueryBuilder;
