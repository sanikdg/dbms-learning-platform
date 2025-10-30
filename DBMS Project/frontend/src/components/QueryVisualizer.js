import React, { useState, useEffect } from 'react';
import './QueryVisualizer.css';

function QueryVisualizer({ query, result, isExecuting }) {
  const [animationStage, setAnimationStage] = useState('idle');
  const [querySteps, setQuerySteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [visualData, setVisualData] = useState(null);

  useEffect(() => {
    if (isExecuting) {
      analyzeAndVisualize(query);
    } else if (result) {
      setAnimationStage('complete');
    }
  }, [query, isExecuting, result]);

  const analyzeAndVisualize = (sqlQuery) => {
    if (!sqlQuery) return;

    const queryUpper = sqlQuery.trim().toUpperCase();
    const steps = [];

    // Determine query type and create visualization steps
    if (queryUpper.startsWith('SELECT')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing SELECT statement...', duration: 500 },
        { stage: 'scan', icon: '🔍', text: 'Scanning table rows...', duration: 800 },
        { stage: 'filter', icon: '🎯', text: 'Applying WHERE conditions...', duration: 600 },
        { stage: 'sort', icon: '📊', text: 'Sorting results...', duration: 500 },
        { stage: 'return', icon: '✅', text: 'Returning results...', duration: 400 }
      );
    } else if (queryUpper.startsWith('INSERT')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing INSERT statement...', duration: 500 },
        { stage: 'validate', icon: '✔️', text: 'Validating data...', duration: 600 },
        { stage: 'insert', icon: '➕', text: 'Inserting rows...', duration: 800 },
        { stage: 'commit', icon: '💾', text: 'Committing transaction...', duration: 500 },
        { stage: 'complete', icon: '✅', text: 'Insert complete!', duration: 400 }
      );
    } else if (queryUpper.startsWith('UPDATE')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing UPDATE statement...', duration: 500 },
        { stage: 'locate', icon: '🔍', text: 'Locating rows to update...', duration: 700 },
        { stage: 'update', icon: '🔄', text: 'Updating rows...', duration: 800 },
        { stage: 'commit', icon: '💾', text: 'Committing changes...', duration: 500 },
        { stage: 'complete', icon: '✅', text: 'Update complete!', duration: 400 }
      );
    } else if (queryUpper.startsWith('DELETE')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing DELETE statement...', duration: 500 },
        { stage: 'locate', icon: '🔍', text: 'Locating rows to delete...', duration: 700 },
        { stage: 'delete', icon: '🗑️', text: 'Deleting rows...', duration: 800 },
        { stage: 'commit', icon: '💾', text: 'Committing changes...', duration: 500 },
        { stage: 'complete', icon: '✅', text: 'Delete complete!', duration: 400 }
      );
    } else if (queryUpper.startsWith('CREATE TABLE')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing CREATE TABLE...', duration: 500 },
        { stage: 'validate', icon: '✔️', text: 'Validating schema...', duration: 600 },
        { stage: 'create', icon: '🏗️', text: 'Creating table structure...', duration: 800 },
        { stage: 'index', icon: '🔑', text: 'Setting up indexes...', duration: 500 },
        { stage: 'complete', icon: '✅', text: 'Table created!', duration: 400 }
      );
    } else if (queryUpper.startsWith('CREATE DATABASE')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing CREATE DATABASE...', duration: 500 },
        { stage: 'allocate', icon: '💾', text: 'Allocating storage...', duration: 700 },
        { stage: 'create', icon: '🗄️', text: 'Creating database...', duration: 800 },
        { stage: 'initialize', icon: '⚙️', text: 'Initializing system tables...', duration: 600 },
        { stage: 'complete', icon: '✅', text: 'Database created!', duration: 400 }
      );
    } else if (queryUpper.startsWith('DROP')) {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing DROP statement...', duration: 500 },
        { stage: 'verify', icon: '⚠️', text: 'Verifying permissions...', duration: 600 },
        { stage: 'drop', icon: '💥', text: 'Dropping object...', duration: 800 },
        { stage: 'cleanup', icon: '🧹', text: 'Cleaning up...', duration: 500 },
        { stage: 'complete', icon: '✅', text: 'Drop complete!', duration: 400 }
      );
    } else {
      steps.push(
        { stage: 'parse', icon: '📝', text: 'Parsing SQL statement...', duration: 500 },
        { stage: 'execute', icon: '⚡', text: 'Executing query...', duration: 800 },
        { stage: 'complete', icon: '✅', text: 'Query complete!', duration: 400 }
      );
    }

    setQuerySteps(steps);
    setCurrentStep(0);
    setAnimationStage('running');
    animateSteps(steps, 0);
  };

  const animateSteps = (steps, stepIndex) => {
    if (stepIndex >= steps.length) {
      setAnimationStage('complete');
      return;
    }

    setCurrentStep(stepIndex);
    
    setTimeout(() => {
      animateSteps(steps, stepIndex + 1);
    }, steps[stepIndex].duration);
  };

  const getQueryType = (query) => {
    if (!query) return 'UNKNOWN';
    const queryUpper = query.trim().toUpperCase();
    
    if (queryUpper.startsWith('SELECT')) return 'SELECT';
    if (queryUpper.startsWith('INSERT')) return 'INSERT';
    if (queryUpper.startsWith('UPDATE')) return 'UPDATE';
    if (queryUpper.startsWith('DELETE')) return 'DELETE';
    if (queryUpper.startsWith('CREATE TABLE')) return 'CREATE_TABLE';
    if (queryUpper.startsWith('CREATE DATABASE')) return 'CREATE_DATABASE';
    if (queryUpper.startsWith('DROP')) return 'DROP';
    if (queryUpper.startsWith('ALTER')) return 'ALTER';
    return 'OTHER';
  };

  const getQueryTypeColor = (type) => {
    const colors = {
      'SELECT': '#4299e1',
      'INSERT': '#48bb78',
      'UPDATE': '#ed8936',
      'DELETE': '#f56565',
      'CREATE_TABLE': '#9f7aea',
      'CREATE_DATABASE': '#38b2ac',
      'DROP': '#e53e3e',
      'ALTER': '#d69e2e',
      'OTHER': '#718096'
    };
    return colors[type] || colors.OTHER;
  };

  const renderDataFlow = () => {
    if (!result || !result.data) return null;

    const queryType = getQueryType(query);
    const rowCount = result.data?.length || result.rows_affected || 0;

    return (
      <div className="data-flow">
        <div className="flow-header">
          <h4>📊 Data Flow</h4>
          <span className="row-count">{rowCount} rows</span>
        </div>
        
        <div className="flow-visualization">
          {queryType === 'SELECT' && (
            <div className="flow-path">
              <div className="flow-node">
                <div className="node-icon">🗄️</div>
                <div className="node-label">Database</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node">
                <div className="node-icon">🔍</div>
                <div className="node-label">Filter</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node">
                <div className="node-icon">📊</div>
                <div className="node-label">Sort</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node active">
                <div className="node-icon">✅</div>
                <div className="node-label">Results</div>
              </div>
            </div>
          )}

          {queryType === 'INSERT' && (
            <div className="flow-path">
              <div className="flow-node">
                <div className="node-icon">📝</div>
                <div className="node-label">Input Data</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node">
                <div className="node-icon">✔️</div>
                <div className="node-label">Validate</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node active">
                <div className="node-icon">🗄️</div>
                <div className="node-label">Database</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node">
                <div className="node-icon">✅</div>
                <div className="node-label">Committed</div>
              </div>
            </div>
          )}

          {(queryType === 'UPDATE' || queryType === 'DELETE') && (
            <div className="flow-path">
              <div className="flow-node">
                <div className="node-icon">🗄️</div>
                <div className="node-label">Database</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node">
                <div className="node-icon">🔍</div>
                <div className="node-label">Locate</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node active">
                <div className="node-icon">{queryType === 'UPDATE' ? '🔄' : '🗑️'}</div>
                <div className="node-label">{queryType === 'UPDATE' ? 'Update' : 'Delete'}</div>
              </div>
              <div className="flow-arrow">→</div>
              <div className="flow-node">
                <div className="node-icon">✅</div>
                <div className="node-label">Committed</div>
              </div>
            </div>
          )}
        </div>

        {result.data && result.data.length > 0 && (
          <div className="data-preview">
            <h5>Sample Data (First 3 rows)</h5>
            <div className="preview-rows">
              {result.data.slice(0, 3).map((row, idx) => (
                <div key={idx} className="preview-row" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <span className="row-number">#{idx + 1}</span>
                  <span className="row-data">{JSON.stringify(row).substring(0, 60)}...</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!query && !isExecuting) {
    return (
      <div className="query-visualizer idle">
        <div className="visualizer-placeholder">
          <div className="placeholder-icon">🎬</div>
          <h3>Query Visualizer</h3>
          <p>Execute a query to see real-time visualization</p>
        </div>
      </div>
    );
  }

  const queryType = getQueryType(query);
  const typeColor = getQueryTypeColor(queryType);

  return (
    <div className="query-visualizer">
      <div className="visualizer-header">
        <div className="query-type-badge" style={{ backgroundColor: typeColor }}>
          {queryType}
        </div>
        <div className="execution-status">
          {animationStage === 'running' && (
            <span className="status-running">
              <span className="pulse-dot"></span>
              Executing...
            </span>
          )}
          {animationStage === 'complete' && (
            <span className="status-complete">
              ✅ Complete
            </span>
          )}
        </div>
      </div>

      {/* Execution Steps Animation */}
      {querySteps.length > 0 && (
        <div className="execution-steps">
          {querySteps.map((step, index) => (
            <div
              key={index}
              className={`execution-step ${
                index < currentStep ? 'completed' : 
                index === currentStep ? 'active' : 
                'pending'
              }`}
            >
              <div className="step-icon">{step.icon}</div>
              <div className="step-content">
                <div className="step-text">{step.text}</div>
                {index === currentStep && (
                  <div className="step-progress">
                    <div className="progress-bar" style={{ animationDuration: `${step.duration}ms` }}></div>
                  </div>
                )}
              </div>
              {index < currentStep && (
                <div className="step-check">✓</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Data Flow Visualization */}
      {animationStage === 'complete' && renderDataFlow()}

      {/* Execution Stats */}
      {result && (
        <div className="execution-stats">
          <div className="stat-item">
            <div className="stat-icon">⏱️</div>
            <div className="stat-content">
              <div className="stat-label">Execution Time</div>
              <div className="stat-value">{result.execution_time || 0}ms</div>
            </div>
          </div>
          
          <div className="stat-item">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-label">Rows Affected</div>
              <div className="stat-value">{result.rows_affected || result.data?.length || 0}</div>
            </div>
          </div>

          {result.data && (
            <div className="stat-item">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <div className="stat-label">Columns</div>
                <div className="stat-value">{result.columns?.length || 0}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default QueryVisualizer;
