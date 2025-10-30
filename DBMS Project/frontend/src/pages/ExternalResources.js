import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './ExternalResources.css';

const ExternalResources = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const resources = [
    {
      id: 1,
      title: 'SQL Joins Tutorial',
      description: 'Learn about INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOIN with examples.',
      link: 'https://www.w3schools.com/sql/sql_join.asp',
      source: 'W3Schools',
      category: 'joins',
      difficulty: 'beginner'
    },
    {
      id: 2,
      title: 'SQL Subqueries',
      description: 'Complete guide to SQL subqueries, nested queries, and correlated subqueries.',
      link: 'https://www.geeksforgeeks.org/sql-sub-queries/',
      source: 'GeeksforGeeks',
      category: 'subqueries',
      difficulty: 'intermediate'
    },
    {
      id: 3,
      title: 'Database Normalization',
      description: 'Understanding 1NF, 2NF, 3NF, and BCNF with practical examples.',
      link: 'https://www.tutorialspoint.com/dbms/database_normalization.htm',
      source: 'TutorialsPoint',
      category: 'normalization',
      difficulty: 'intermediate'
    },
    {
      id: 4,
      title: 'SQL Indexing and Performance',
      description: 'Deep dive into database indexes, B-trees, and query optimization.',
      link: 'https://medium.com/@User3141592/sql-indexing-and-tuning-e16c5b7e6c3e',
      source: 'Medium',
      category: 'indexing',
      difficulty: 'advanced'
    },
    {
      id: 5,
      title: 'SQL Aggregate Functions',
      description: 'Master COUNT, SUM, AVG, MIN, MAX, and GROUP BY operations.',
      link: 'https://www.w3schools.com/sql/sql_count_avg_sum.asp',
      source: 'W3Schools',
      category: 'functions',
      difficulty: 'beginner'
    },
    {
      id: 6,
      title: 'Transactions and ACID Properties',
      description: 'Understanding database transactions, commit, rollback, and ACID principles.',
      link: 'https://www.geeksforgeeks.org/acid-properties-in-dbms/',
      source: 'GeeksforGeeks',
      category: 'transactions',
      difficulty: 'intermediate'
    },
    {
      id: 7,
      title: 'SQL Window Functions',
      description: 'Learn ROW_NUMBER, RANK, DENSE_RANK, LEAD, LAG, and partitioning.',
      link: 'https://www.postgresql.org/docs/current/tutorial-window.html',
      source: 'PostgreSQL Docs',
      category: 'functions',
      difficulty: 'advanced'
    },
    {
      id: 8,
      title: 'Database Design Best Practices',
      description: 'Guidelines for designing efficient and scalable database schemas.',
      link: 'https://www.tutorialspoint.com/dbms/dbms_data_schemas.htm',
      source: 'TutorialsPoint',
      category: 'design',
      difficulty: 'intermediate'
    },
    {
      id: 9,
      title: 'Common Table Expressions (CTEs)',
      description: 'Using WITH clause for recursive queries and complex data manipulation.',
      link: 'https://www.geeksforgeeks.org/cte-in-sql/',
      source: 'GeeksforGeeks',
      category: 'subqueries',
      difficulty: 'advanced'
    },
    {
      id: 10,
      title: 'SQL Injection Prevention',
      description: 'Security best practices and parameterized queries to prevent SQL injection.',
      link: 'https://www.w3schools.com/sql/sql_injection.asp',
      source: 'W3Schools',
      category: 'security',
      difficulty: 'intermediate'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Resources', icon: '📚' },
    { id: 'joins', name: 'Joins', icon: '🔗' },
    { id: 'subqueries', name: 'Subqueries', icon: '🔄' },
    { id: 'indexing', name: 'Indexing', icon: '⚡' },
    { id: 'functions', name: 'Functions', icon: '🧮' },
    { id: 'transactions', name: 'Transactions', icon: '💼' },
    { id: 'normalization', name: 'Normalization', icon: '📐' },
    { id: 'design', name: 'Design', icon: '🎨' },
    { id: 'security', name: 'Security', icon: '🔒' }
  ];

  const filteredResources = selectedCategory === 'all' 
    ? resources 
    : resources.filter(r => r.category === selectedCategory);

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'beginner': return '#4caf50';
      case 'intermediate': return '#ff9800';
      case 'advanced': return '#f44336';
      default: return '#999';
    }
  };

  return (
    <div className="external-resources">
      <div className="resources-header">
        <Link to="/learning" className="back-link">← Back to Learning</Link>
        <h1>📘 External Learning Resources</h1>
        <p className="subtitle">Curated tutorials and guides from top DBMS learning platforms</p>
      </div>

      <div className="category-filter">
        {categories.map(category => (
          <button
            key={category.id}
            className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category.id)}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-name">{category.name}</span>
          </button>
        ))}
      </div>

      <div className="resources-grid">
        {filteredResources.map(resource => (
          <div key={resource.id} className="resource-card">
            <div className="resource-header">
              <div className="resource-source">{resource.source}</div>
              <div 
                className="resource-difficulty"
                style={{ backgroundColor: getDifficultyColor(resource.difficulty) }}
              >
                {resource.difficulty}
              </div>
            </div>
            
            <h3 className="resource-title">{resource.title}</h3>
            <p className="resource-description">{resource.description}</p>
            
            <div className="resource-footer">
              <a 
                href={resource.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="resource-link"
              >
                Open Tutorial →
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="no-resources">
          <p>No resources found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default ExternalResources;
