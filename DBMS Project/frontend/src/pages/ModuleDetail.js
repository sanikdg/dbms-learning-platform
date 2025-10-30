import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { learningAPI } from '../services/api';

function ModuleDetail() {
  const { moduleId } = useParams();
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModule();
  }, [moduleId]);

  const fetchModule = async () => {
    try {
      const response = await learningAPI.getModule(moduleId);
      setModule(response.data.module);
    } catch (error) {
      console.error('Error fetching module:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner"></div>;
  if (!module) return <div>Module not found</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">{module.title}</h1>
        <p className="page-subtitle">{module.description}</p>
      </div>

      <div className="card">
        <h2>Lessons</h2>
        <div className="lessons-list">
          {module.lessons && module.lessons.map((lesson, idx) => (
            <Link key={lesson.id} to={`/learning/lesson/${lesson.id}`} className="lesson-item">
              <div className="lesson-number">{idx + 1}</div>
              <div className="lesson-info">
                <h3>{lesson.title}</h3>
                <p>{lesson.estimated_time} minutes • {lesson.exercises_count} exercises</p>
              </div>
              <span className="arrow">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ModuleDetail;
