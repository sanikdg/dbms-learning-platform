import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { learningAPI } from '../services/api';

function LessonDetail() {
  const { lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [solution, setSolution] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchLesson();
  }, [lessonId]);

  const fetchLesson = async () => {
    try {
      const response = await learningAPI.getLesson(lessonId);
      setLesson(response.data.lesson);
    } catch (error) {
      console.error('Error fetching lesson:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (exerciseId) => {
    try {
      const response = await learningAPI.submitExercise(exerciseId, { solution });
      setResult(response.data);
    } catch (error) {
      console.error('Error submitting exercise:', error);
    }
  };

  if (loading) return <div className="spinner"></div>;
  if (!lesson) return <div>Lesson not found</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">{lesson.title}</h1>
      </div>

      <div className="card">
        <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
        
        {lesson.code_examples && lesson.code_examples.length > 0 && (
          <div className="code-examples">
            <h3>Code Examples</h3>
            {lesson.code_examples.map((example, idx) => (
              <div key={idx} className="code-example">
                <h4>{example.title}</h4>
                <pre><code>{example.code}</code></pre>
                <p>{example.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {lesson.exercises && lesson.exercises.length > 0 && (
        <div className="card">
          <h2>Practice Exercises</h2>
          {lesson.exercises.map((exercise) => (
            <div key={exercise.id} className="exercise-card">
              <h3>{exercise.title}</h3>
              <p>{exercise.description}</p>
              <div className="exercise-question">{exercise.question}</div>
              
              <textarea
                className="input"
                rows="4"
                placeholder="Write your SQL query here..."
                value={selectedExercise === exercise.id ? solution : ''}
                onChange={(e) => {
                  setSelectedExercise(exercise.id);
                  setSolution(e.target.value);
                }}
              />
              
              <button 
                className="btn btn-primary"
                onClick={() => handleSubmit(exercise.id)}
              >
                Submit Solution
              </button>

              {result && selectedExercise === exercise.id && (
                <div className={`result ${result.correct ? 'success' : 'error'}`}>
                  {result.message}
                  {result.score && <p>Score: {result.score} points</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LessonDetail;
