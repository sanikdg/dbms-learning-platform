import React, { useState, useEffect } from 'react';
import './TableVisualization.css';

const TableVisualization = ({ result, schema }) => {
  const [displayData, setDisplayData] = useState([]);
  const [animatedRows, setAnimatedRows] = useState(new Set());
  const [tableStructure, setTableStructure] = useState(null);

  useEffect(() => {
    if (result && result.success) {
      handleQueryResult(result);
    }
  }, [result]);

  useEffect(() => {
    if (schema) {
      setTableStructure(schema);
    }
  }, [schema]);

  const handleQueryResult = (queryResult) => {
    const queryType = queryResult.query_type;

    switch (queryType) {
      case 'SELECT':
        handleSelectResult(queryResult);
        break;
      case 'INSERT':
        handleInsertResult(queryResult);
        break;
      case 'UPDATE':
        handleUpdateResult(queryResult);
        break;
      case 'DELETE':
        handleDeleteResult(queryResult);
        break;
      case 'CREATE_TABLE':
        handleCreateTableResult(queryResult);
        break;
      default:
        break;
    }
  };

  const handleSelectResult = (queryResult) => {
    if (queryResult.data && queryResult.data.length > 0) {
      setDisplayData(queryResult.data);
      
      // Animate all rows as they appear
      const newAnimatedRows = new Set();
      queryResult.data.forEach((_, index) => {
        newAnimatedRows.add(index);
      });
      setAnimatedRows(newAnimatedRows);

      // Clear animation after delay
      setTimeout(() => {
        setAnimatedRows(new Set());
      }, 1500);
    }
  };

  const handleInsertResult = (queryResult) => {
    // For INSERT, we'll show a visual indication
    // In a real app, you'd refresh the table data
    animateDataChange('insert', queryResult.rows_affected);
  };

  const handleUpdateResult = (queryResult) => {
    animateDataChange('update', queryResult.rows_affected);
  };

  const handleDeleteResult = (queryResult) => {
    animateDataChange('delete', queryResult.rows_affected);
  };

  const handleCreateTableResult = (queryResult) => {
    // Show table structure creation animation
    setTableStructure({
      tableName: extractTableName(queryResult),
      columns: extractColumns(queryResult),
      isNew: true
    });

    setTimeout(() => {
      setTableStructure(prev => prev ? { ...prev, isNew: false } : null);
    }, 2000);
  };

  const animateDataChange = (operation, rowsAffected) => {
    // Create temporary visual feedback for data changes
    const changeIndicator = document.createElement('div');
    changeIndicator.className = `data-change-indicator ${operation}`;
    changeIndicator.textContent = `${getOperationIcon(operation)} ${rowsAffected} rows ${operation}d`;
    
    const container = document.querySelector('.table-visualization-container');
    if (container) {
      container.appendChild(changeIndicator);
      
      setTimeout(() => {
        if (container.contains(changeIndicator)) {
          container.removeChild(changeIndicator);
        }
      }, 3000);
    }
  };

  const getOperationIcon = (operation) => {
    switch (operation) {
      case 'insert': return '➕';
      case 'update': return '✏️';
      case 'delete': return '🗑️';
      default: return '⚡';
    }
  };

  const extractTableName = (queryResult) => {
    // This would need to parse the actual SQL query
    return queryResult.table_name || 'New Table';
  };

  const extractColumns = (queryResult) => {
    // This would need to parse the CREATE TABLE statement
    return queryResult.columns || [];
  };

  const renderTableStructure = () => {
    if (!tableStructure) return null;

    return (
      <div className={`table-structure ${tableStructure.isNew ? 'structure-new' : ''}`}>
        <div className="structure-header">
          <h4>📊 {tableStructure.tableName}</h4>
          {tableStructure.isNew && <span className="new-badge">NEW</span>}
        </div>
        
        {tableStructure.columns && tableStructure.columns.length > 0 ? (
          <div className="columns-list">
            {tableStructure.columns.map((column, index) => (
              <div 
                key={index} 
                className="column-definition"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <span className="column-name">{column.name}</span>
                <span className="column-type">{column.type}</span>
                {column.primary_key && <span className="pk-badge">PK</span>}
                {column.not_null && <span className="nn-badge">NOT NULL</span>}
              </div>
            ))}
          </div>
        ) : (
          <div className="structure-placeholder">
            <div className="placeholder-column"></div>
            <div className="placeholder-column"></div>
            <div className="placeholder-column"></div>
          </div>
        )}
      </div>
    );
  };

  const renderDataTable = () => {
    if (!displayData || displayData.length === 0) {
      return (
        <div className="empty-data">
          <div className="empty-icon">📋</div>
          <p>No data to display</p>
          <span className="empty-hint">Execute a SELECT query to see results</span>
        </div>
      );
    }

    const columns = Object.keys(displayData[0]);

    return (
      <div className="data-table-container">
        <div className="table-header-info">
          <span className="row-count">{displayData.length} rows</span>
          <span className="column-count">{columns.length} columns</span>
        </div>
        
        <div className="data-table">
          <div className="table-header-row">
            {columns.map((column, index) => (
              <div key={index} className="table-header-cell">
                {column}
              </div>
            ))}
          </div>
          
          <div className="table-body">
            {displayData.map((row, rowIndex) => (
              <div 
                key={rowIndex} 
                className={`table-row ${animatedRows.has(rowIndex) ? 'row-animated' : ''}`}
                style={{ animationDelay: `${rowIndex * 0.05}s` }}
              >
                {columns.map((column, colIndex) => (
                  <div key={colIndex} className="table-cell">
                    <span className="cell-content">
                      {row[column] !== null && row[column] !== undefined 
                        ? String(row[column]) 
                        : <span className="null-value">NULL</span>
                      }
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="table-visualization-container">
      <div className="visualization-header">
        <h3>🔍 Table Visualization</h3>
        <div className="visualization-controls">
          <button className="refresh-btn" onClick={() => window.location.reload()}>
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="visualization-content">
        {tableStructure && renderTableStructure()}
        {renderDataTable()}
      </div>

      <div className="visualization-footer">
        <div className="legend">
          <div className="legend-item">
            <div className="legend-color new-item"></div>
            <span>New Data</span>
          </div>
          <div className="legend-item">
            <div className="legend-color primary-key"></div>
            <span>Primary Key</span>
          </div>
          <div className="legend-item">
            <div className="legend-color not-null"></div>
            <span>Not Null</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableVisualization;
