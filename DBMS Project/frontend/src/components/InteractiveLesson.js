import React, { useState, useEffect } from 'react';
import { queryAPI } from '../services/api';
import './InteractiveLesson.css';

function InteractiveLesson({ lesson, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [userQuery, setUserQuery] = useState('');
  const [queryResult, setQueryResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Interactive lesson steps
  const steps = [
    {
      id: 1,
      title: "🎯 Understanding the Task",
      content: "Let's start by understanding what we want to achieve with this query.",
      instruction: "Read the scenario and identify what data we need to retrieve.",
      expectedQuery: null,
      isInfoStep: true
    },
    {
      id: 2,
      title: "🗂️ Exploring the Schema",
      content: "Before writing queries, let's examine the database structure.",
      instruction: "Look at the tables and columns available in our database.",
      expectedQuery: "SHOW TABLES;",
      isSchemaStep: true
    },
    {
      id: 3,
      title: "✍️ Writing the Query",
      content: "Now let's write the SQL query step by step.",
      instruction: "Start with a basic SELECT statement to retrieve the required data.",
      expectedQuery: lesson.solution || "SELECT * FROM students;",
      isQueryStep: true
    },
    {
      id: 4,
      title: "🔍 Testing and Refining",
      content: "Let's test our query and see if it produces the expected results.",
      instruction: "Execute the query and verify the output matches our requirements.",
      expectedQuery: lesson.solution || "SELECT * FROM students;",
      isTestStep: true
    },
    {
      id: 5,
      title: "🎉 Lesson Complete",
      content: "Congratulations! You've successfully completed this interactive lesson.",
      instruction: "Review what you've learned and move on to the next challenge.",
      expectedQuery: null,
      isCompletionStep: true
    }
  ];

  const currentStepData = steps[currentStep];

  useEffect(() => {
    if (currentStepData?.expectedQuery && currentStepData.isQueryStep) {
      setUserQuery(currentStepData.expectedQuery);
    }
  }, [currentStep]);

  const executeQuery = async () => {
    if (!userQuery.trim()) return;

    setLoading(true);
    setError(null);
    setQueryResult(null);

    try {
      const response = await queryAPI.executeQuery({
        query: userQuery.trim(),
        database: 'university'
      });

      setQueryResult(response.data);
      
      // Check if query matches expected result for this step
      if (currentStepData.expectedQuery && 
          userQuery.trim().toLowerCase() === currentStepData.expectedQuery.toLowerCase()) {
        // Auto-advance to next step after successful query
        setTimeout(() => {
          nextStep();
        }, 2000);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Query execution failed');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setShowHint(false);
      setError(null);
      setQueryResult(null);
    } else {
      setCompleted(true);
      if (onComplete) {
        onComplete();
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setShowHint(false);
      setError(null);
      setQueryResult(null);
    }
  };

  const toggleHint = () => {
    setShowHint(!showHint);
  };

  const insertSampleQuery = () => {
    if (currentStepData.expectedQuery) {
      setUserQuery(currentStepData.expectedQuery);
    }
  };

  return (
    <div className="interactive-lesson">
      {/* Progress Bar */}
      <div className="lesson-progress">
        <div className="progress-header">
          <h2 className="lesson-title">{lesson.title}</h2>
          <div className="step-indicator">
            Step {currentStep + 1} of {steps.length}
          </div>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Step Content */}
      <div className="step-content">
        <div className="step-header">
          <h3>{currentStepData.title}</h3>
          <div className="step-badges">
            {currentStepData.isInfoStep && <span className="badge info">📖 Info</span>}
            {currentStepData.isSchemaStep && <span className="badge schema">🗂️ Schema</span>}
            {currentStepData.isQueryStep && <span className="badge query">✍️ Practice</span>}
            {currentStepData.isTestStep && <span className="badge test">🔍 Test</span>}
            {currentStepData.isCompletionStep && <span className="badge complete">🎉 Complete</span>}
          </div>
        </div>

        <div className="step-body">
          <div className="step-description">
            <p>{currentStepData.content}</p>
            <div className="instruction-box">
              <strong>📋 Your Task:</strong> {currentStepData.instruction}
            </div>
          </div>

          {/* Schema Display for Schema Step */}
          {currentStepData.isSchemaStep && (
            <div className="schema-display">
              <h4>📊 Database Schema</h4>
              <div className="schema-tables">
                <div className="schema-table">
                  <h5>👥 students</h5>
                  <ul>
                    <li>student_id (Primary Key)</li>
                    <li>first_name</li>
                    <li>last_name</li>
                    <li>email</li>
                    <li>enrollment_date</li>
                    <li>major</li>
                  </ul>
                </div>
                <div className="schema-table">
                  <h5>📚 courses</h5>
                  <ul>
                    <li>course_id (Primary Key)</li>
                    <li>course_code</li>
                    <li>course_name</li>
                    <li>credits</li>
                    <li>department</li>
                  </ul>
                </div>
                <div className="schema-table">
                  <h5>📝 enrollments</h5>
                  <ul>
                    <li>enrollment_id (Primary Key)</li>
                    <li>student_id (Foreign Key)</li>
                    <li>course_id (Foreign Key)</li>
                    <li>semester</li>
                    <li>grade</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Query Editor for Query/Test Steps */}
          {(currentStepData.isQueryStep || currentStepData.isTestStep) && (
            <div className="query-section">
              <div className="query-editor">
                <div className="editor-header">
                  <h4>💻 SQL Editor</h4>
                  <div className="editor-actions">
                    {currentStepData.expectedQuery && (
                      <button 
                        className="btn btn-hint"
                        onClick={insertSampleQuery}
                        title="Insert sample query"
                      >
                        💡 Sample
                      </button>
                    )}
                    <button 
                      className="btn btn-primary"
                      onClick={executeQuery}
                      disabled={loading || !userQuery.trim()}
                    >
                      {loading ? '⏳ Running...' : '▶️ Execute'}
                    </button>
                  </div>
                </div>
                <textarea
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Write your SQL query here..."
                  className="query-textarea"
                  rows={6}
                />
              </div>

              {/* Query Results */}
              {queryResult && (
                <div className="query-results">
                  <h4>📋 Results</h4>
                  {queryResult.rows && queryResult.rows.length > 0 ? (
                    <div className="results-table-container">
                      <table className="results-table">
                        <thead>
                          <tr>
                            {queryResult.columns.map(column => (
                              <th key={column}>{column}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {queryResult.rows.slice(0, 10).map((row, index) => (
                            <tr key={index}>
                              {queryResult.columns.map(column => (
                                <td key={column}>
                                  {row[column] !== null ? String(row[column]) : 
                                    <span className="null-value">NULL</span>}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {queryResult.rows.length > 10 && (
                        <div className="results-note">
                          Showing first 10 of {queryResult.rows.length} rows
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="empty-results">
                      <p>Query executed successfully but returned no rows.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="query-error">
                  <h4>❌ Error</h4>
                  <p>{error}</p>
                </div>
              )}
            </div>
          )}

          {/* Completion Message */}
          {currentStepData.isCompletionStep && (
            <div className="completion-section">
              <div className="completion-animation">🎉</div>
              <h3>Excellent Work!</h3>
              <p>You've successfully completed this interactive lesson. Here's what you learned:</p>
              <ul className="learning-summary">
                <li>✅ How to analyze database requirements</li>
                <li>✅ Understanding database schema structure</li>
                <li>✅ Writing effective SQL queries</li>
                <li>✅ Testing and validating query results</li>
              </ul>
              <div className="completion-stats">
                <div className="stat">
                  <span className="stat-value">+{lesson.points || 25}</span>
                  <span className="stat-label">Points Earned</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{steps.length}</span>
                  <span className="stat-label">Steps Completed</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hint Section */}
      {lesson.hints && lesson.hints.length > 0 && !currentStepData.isCompletionStep && (
        <div className="hint-section">
          <button 
            className="hint-toggle"
            onClick={toggleHint}
          >
            💡 {showHint ? 'Hide Hint' : 'Need Help?'}
          </button>
          {showHint && (
            <div className="hint-content">
              <h4>💡 Hint</h4>
              <p>{lesson.hints[Math.min(currentStep, lesson.hints.length - 1)]}</p>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="lesson-navigation">
        <button 
          className="btn btn-secondary"
          onClick={prevStep}
          disabled={currentStep === 0}
        >
          ← Previous
        </button>
        
        <div className="step-dots">
          {steps.map((_, index) => (
            <div 
              key={index}
              className={`step-dot ${index <= currentStep ? 'completed' : ''} ${index === currentStep ? 'active' : ''}`}
              onClick={() => setCurrentStep(index)}
            ></div>
          ))}
        </div>

        <button 
          className="btn btn-primary"
          onClick={nextStep}
          disabled={currentStep === steps.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default InteractiveLesson;
