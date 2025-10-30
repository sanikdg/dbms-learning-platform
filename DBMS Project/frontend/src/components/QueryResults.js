import React from 'react';
import './QueryResults.css';

function QueryResults({ result }) {
  if (!result) return null;

  if (!result.success) {
    return (
      <div className="query-error-container">
        <div className="error-icon">❌</div>
        <h3>Query Error</h3>
        <p className="error-message">{result.error}</p>
      </div>
    );
  }

  if (!result.data || result.data.length === 0) {
    return (
      <div className="query-success-container">
        <div className="success-icon">✓</div>
        <h3>Query Executed Successfully</h3>
        <div className="query-stats">
          <div className="stat">
            <span className="stat-label">Rows Affected:</span>
            <span className="stat-value">{result.rows_affected}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Execution Time:</span>
            <span className="stat-value">{result.execution_time}s</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="query-results">
      <div className="results-header">
        <div className="results-info">
          <span className="success-badge">✓ Success</span>
          <span className="results-count">{result.rows_affected} rows</span>
          <span className="execution-time">{result.execution_time}s</span>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="results-table">
          <thead>
            <tr>
              {result.columns.map((column, idx) => (
                <th key={idx}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.data.map((row, rowIdx) => (
              <tr key={rowIdx}>
                {result.columns.map((column, colIdx) => (
                  <td key={colIdx}>
                    {row[column] !== null && row[column] !== undefined
                      ? String(row[column])
                      : <span className="null-value">NULL</span>
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QueryResults;
