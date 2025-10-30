import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Master Database Management
            <span className="gradient-text"> Interactively</span>
          </h1>
          <p className="hero-subtitle">
            Learn SQL, practice with real databases, and visualize your queries in one comprehensive platform
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Everything You Need to Learn DBMS</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Interactive Learning</h3>
              <p>Step-by-step tutorials covering SQL fundamentals to advanced topics with real-world examples</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💻</div>
              <h3>SQL Practice Environment</h3>
              <p>Browser-based editor with syntax highlighting, auto-completion, and real-time query execution</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Data Visualization</h3>
              <p>Automatically generate charts and graphs from your query results for better insights</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🗄️</div>
              <h3>Multiple Databases</h3>
              <p>Practice with SQLite, MySQL, and PostgreSQL using pre-loaded sample databases</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Project-Based Learning</h3>
              <p>Work on guided projects and challenges to build real-world database skills</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📈</div>
              <h3>Progress Tracking</h3>
              <p>Monitor your learning journey with detailed analytics and achievement badges</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sample-databases">
        <div className="container">
          <h2 className="section-title">Pre-loaded Sample Databases</h2>
          <div className="databases-grid">
            <div className="database-card">
              <div className="db-icon">🎓</div>
              <h3>University System</h3>
              <p>Student enrollment, courses, and grade management</p>
            </div>
            <div className="database-card">
              <div className="db-icon">📚</div>
              <h3>Library System</h3>
              <p>Book inventory, members, and lending operations</p>
            </div>
            <div className="database-card">
              <div className="db-icon">🛒</div>
              <h3>E-commerce Platform</h3>
              <p>Products, customers, orders, and transactions</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Learning?</h2>
            <p>Join thousands of students mastering database management</p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
