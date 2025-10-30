import React, { useState, useEffect } from 'react';
import './DatabaseAnimationPanel.css';

const DatabaseAnimationPanel = ({ result, userDatabases, currentSchema }) => {
  const [animationState, setAnimationState] = useState('idle');
  const [visibleDatabases, setVisibleDatabases] = useState([]);
  const [visibleTables, setVisibleTables] = useState({});
  const [tableData, setTableData] = useState({});
  const [animationQueue, setAnimationQueue] = useState([]);

  useEffect(() => {
    if (result && result.success) {
      handleQueryResult(result);
    }
  }, [result]);

  useEffect(() => {
    // Update visible databases when userDatabases changes
    setVisibleDatabases(userDatabases.map(db => db.name));
  }, [userDatabases]);

  useEffect(() => {
    // Update visible tables when schema changes
    if (currentSchema) {
      const newVisibleTables = {};
      Object.entries(currentSchema).forEach(([tableName, columns]) => {
        newVisibleTables[tableName] = {
          columns: columns,
          rows: [],
          isNew: false
        };
      });
      setVisibleTables(newVisibleTables);
    }
  }, [currentSchema]);

  const handleQueryResult = (queryResult) => {
    const queryType = queryResult.query_type;
    console.log('Animation Panel - Query Result:', queryResult); // Debug log
    
    switch (queryType) {
      case 'CREATE_DATABASE':
        animateCreateDatabase(queryResult.database_created || 'new_database');
        break;
      case 'CREATE_TABLE':
        animateCreateTable(queryResult);
        break;
      case 'INSERT':
        animateInsertData(queryResult);
        break;
      case 'SELECT':
        animateSelectData(queryResult);
        break;
      case 'UPDATE':
        animateUpdateData(queryResult);
        break;
      case 'DELETE':
        animateDeleteData(queryResult);
        break;
      case 'DROP_TABLE':
        animateDropTable(queryResult);
        break;
      default:
        // Handle any SQL operation with a generic animation
        if (queryResult.success) {
          setAnimationQueue(prev => [...prev, {
            type: 'generic-operation',
            data: { queryType, message: queryResult.message },
            timestamp: Date.now()
          }]);
        }
        break;
    }
  };

  const animateCreateDatabase = (dbName) => {
    setAnimationState('creating-database');
    
    // Add animation to queue
    setAnimationQueue(prev => [...prev, {
      type: 'database-creation',
      data: { name: dbName },
      timestamp: Date.now()
    }]);

    setTimeout(() => {
      setVisibleDatabases(prev => {
        if (!prev.includes(dbName)) {
          return [...prev, dbName];
        }
        return prev;
      });
      setAnimationState('idle');
    }, 1500);
  };

  const animateCreateTable = (queryResult) => {
    setAnimationState('creating-table');
    
    // Extract table name and columns from the result
    const tableName = queryResult.table_name || extractTableNameFromResult(queryResult);
    const columns = queryResult.columns || [];
    
    console.log('Creating table animation for:', tableName, 'with columns:', columns);
    
    setAnimationQueue(prev => [...prev, {
      type: 'table-creation',
      data: { tableName, columns },
      timestamp: Date.now()
    }]);

    setTimeout(() => {
      // Add table to visible tables with actual column information
      setVisibleTables(prev => ({
        ...prev,
        [tableName]: { 
          columns: columns,
          rows: [],
          isNew: true
        }
      }));
      setAnimationState('idle');
      
      // Remove the 'new' flag after animation
      setTimeout(() => {
        setVisibleTables(prev => ({
          ...prev,
          [tableName]: { 
            ...prev[tableName],
            isNew: false
          }
        }));
      }, 2000);
    }, 1000);
  };

  const animateInsertData = (queryResult) => {
    setAnimationState('inserting-data');
    
    setAnimationQueue(prev => [...prev, {
      type: 'data-insertion',
      data: { rowsAffected: queryResult.rows_affected },
      timestamp: Date.now()
    }]);

    setTimeout(() => {
      setAnimationState('idle');
    }, 800);
  };

  const animateSelectData = (queryResult) => {
    setAnimationState('selecting-data');
    
    if (queryResult.data && queryResult.data.length > 0) {
      setAnimationQueue(prev => [...prev, {
        type: 'data-selection',
        data: { 
          rows: queryResult.data,
          columns: queryResult.columns,
          count: queryResult.data.length
        },
        timestamp: Date.now()
      }]);
    }

    setTimeout(() => {
      setAnimationState('idle');
    }, 600);
  };

  const animateUpdateData = (queryResult) => {
    setAnimationState('updating-data');
    
    setAnimationQueue(prev => [...prev, {
      type: 'data-update',
      data: { rowsAffected: queryResult.rows_affected },
      timestamp: Date.now()
    }]);

    setTimeout(() => {
      setAnimationState('idle');
    }, 800);
  };

  const animateDeleteData = (queryResult) => {
    setAnimationState('deleting-data');
    
    setAnimationQueue(prev => [...prev, {
      type: 'data-deletion',
      data: { rowsAffected: queryResult.rows_affected },
      timestamp: Date.now()
    }]);

    setTimeout(() => {
      setAnimationState('idle');
    }, 800);
  };

  const animateDropTable = (queryResult) => {
    setAnimationState('dropping-table');
    
    const tableName = extractTableNameFromResult(queryResult);
    
    setAnimationQueue(prev => [...prev, {
      type: 'table-deletion',
      data: { tableName },
      timestamp: Date.now()
    }]);

    setTimeout(() => {
      setVisibleTables(prev => {
        const newTables = { ...prev };
        delete newTables[tableName];
        return newTables;
      });
      setAnimationState('idle');
    }, 1000);
  };

  const extractTableNameFromResult = (queryResult) => {
    // Extract from various possible sources
    return queryResult.table_name || 
           queryResult.tableName || 
           queryResult.database_created || 
           'unknown_table';
  };

  const renderDatabaseIcon = (dbName, index) => {
    const isNew = animationQueue.some(
      anim => anim.type === 'database-creation' && 
      anim.data.name === dbName && 
      Date.now() - anim.timestamp < 2000
    );

    return (
      <div 
        key={dbName}
        className={`database-icon ${isNew ? 'database-new' : ''}`}
        style={{ animationDelay: `${index * 0.1}s` }}
      >
        <div className="database-visual">
          <div className="db-cylinder-top"></div>
          <div className="db-cylinder-middle"></div>
          <div className="db-cylinder-bottom"></div>
        </div>
        <span className="database-name">{dbName}</span>
        {isNew && <div className="creation-sparkle"></div>}
      </div>
    );
  };

  const renderTableVisualization = (tableName, tableInfo) => {
    const isNew = tableInfo.isNew || animationQueue.some(
      anim => anim.type === 'table-creation' && 
      anim.data.tableName === tableName && 
      Date.now() - anim.timestamp < 3000
    );

    const hasRecentData = animationQueue.some(
      anim => ['data-insertion', 'data-update', 'data-selection'].includes(anim.type) && 
      Date.now() - anim.timestamp < 2000
    );

    return (
      <div 
        key={tableName}
        className={`table-visualization ${isNew ? 'table-new' : ''} ${hasRecentData ? 'table-active' : ''}`}
      >
        <div className="table-header">
          <span className="table-icon">📊</span>
          <span className="table-name">{tableName}</span>
          {isNew && <span className="new-badge">NEW!</span>}
        </div>
        <div className="table-content">
          {tableInfo.columns && tableInfo.columns.length > 0 ? (
            <div className="table-structure">
              <div className="table-columns">
                {tableInfo.columns.map((col, idx) => (
                  <div key={idx} className="column-item">
                    <span className="column-name">{col.name}</span>
                    <span className="column-type">{col.type}</span>
                    {col.primary_key && <span className="pk-badge">PK</span>}
                    {col.not_null && <span className="nn-badge">NN</span>}
                  </div>
                ))}
              </div>
              {tableInfo.rows && tableInfo.rows.length > 0 && (
                <div className="table-rows">
                  <div className="rows-count">{tableInfo.rows.length} rows</div>
                </div>
              )}
            </div>
          ) : (
            <div className="table-placeholder">
              <div className="placeholder-text">Table structure will appear here</div>
            </div>
          )}
        </div>
        {isNew && <div className="creation-sparkle"></div>}
        {hasRecentData && <div className="data-pulse"></div>}
      </div>
    );
  };

  const renderAnimationStatus = () => {
    const recentAnimation = animationQueue[animationQueue.length - 1];
    
    if (!recentAnimation || Date.now() - recentAnimation.timestamp > 4000) {
      return null;
    }

    const getStatusMessage = (animation) => {
      switch (animation.type) {
        case 'database-creation':
          return `✨ Database "${animation.data.name}" created!`;
        case 'table-creation':
          return `📊 Table "${animation.data.tableName}" created!`;
        case 'data-insertion':
          return `➕ ${animation.data.rowsAffected} rows inserted!`;
        case 'data-selection':
          return `🔍 ${animation.data.count} rows selected!`;
        case 'data-update':
          return `✏️ ${animation.data.rowsAffected} rows updated!`;
        case 'data-deletion':
          return `🗑️ ${animation.data.rowsAffected} rows deleted!`;
        case 'table-deletion':
          return `🗑️ Table "${animation.data.tableName}" dropped!`;
        case 'generic-operation':
          return `⚡ ${animation.data.queryType} completed!`;
        default:
          return '⚡ Operation completed!';
      }
    };

    return (
      <div className="animation-status">
        <div className="status-message">
          {getStatusMessage(recentAnimation)}
        </div>
      </div>
    );
  };

  return (
    <div className="database-animation-panel">
      <div className="panel-header">
        <h3>🎬 Live Database Visualization</h3>
        <div className={`status-indicator ${animationState}`}>
          <div className="status-dot"></div>
          <span className="status-text">
            {animationState === 'idle' ? 'Ready' : 'Processing...'}
          </span>
        </div>
      </div>

      {renderAnimationStatus()}

      <div className="visualization-content">
        {visibleDatabases.length > 0 ? (
          <>
            <div className="databases-section">
              <h4>📚 Your Databases</h4>
              <div className="databases-grid">
                {visibleDatabases.map((dbName, index) => 
                  renderDatabaseIcon(dbName, index)
                )}
              </div>
            </div>

            {(Object.keys(visibleTables).length > 0 || (currentSchema && Object.keys(currentSchema).length > 0)) && (
              <div className="tables-section">
                <h4>📊 Tables ({Object.keys(visibleTables).length})</h4>
                <div className="tables-grid">
                  {Object.entries(visibleTables).map(([tableName, tableInfo]) =>
                    renderTableVisualization(tableName, tableInfo)
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-visualization">
            <div className="empty-icon">🏗️</div>
            <h4>Ready to Build!</h4>
            <p>Create your first database to see live visualizations</p>
            <div className="example-code">
              <code>CREATE DATABASE my_first_db;</code>
            </div>
          </div>
        )}
      </div>

      <div className="animation-legend">
        <div className="legend-item">
          <div className="legend-color database-new"></div>
          <span>New Database</span>
        </div>
        <div className="legend-item">
          <div className="legend-color table-new"></div>
          <span>New Table</span>
        </div>
        <div className="legend-item">
          <div className="legend-color table-active"></div>
          <span>Data Activity</span>
        </div>
      </div>
    </div>
  );
};

export default DatabaseAnimationPanel;
