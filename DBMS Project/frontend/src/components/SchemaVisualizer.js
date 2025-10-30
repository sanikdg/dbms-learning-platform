import React, { useState, useEffect } from 'react';
import './SchemaVisualizer.css';

function SchemaVisualizer({ database = 'university' }) {
  const [selectedTable, setSelectedTable] = useState(null);
  const [showRelationships, setShowRelationships] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Database schemas with relationships
  const schemas = {
    university: {
      name: "University Management System",
      tables: {
        students: {
          name: "students",
          displayName: "👥 Students",
          columns: [
            { name: "student_id", type: "INTEGER", isPrimary: true, description: "Unique student identifier" },
            { name: "first_name", type: "VARCHAR(50)", description: "Student's first name" },
            { name: "last_name", type: "VARCHAR(50)", description: "Student's last name" },
            { name: "email", type: "VARCHAR(100)", description: "Student's email address" },
            { name: "enrollment_date", type: "DATE", description: "Date of enrollment" },
            { name: "major", type: "VARCHAR(100)", description: "Student's major field of study" }
          ],
          position: { x: 50, y: 50 },
          color: "#667eea"
        },
        courses: {
          name: "courses",
          displayName: "📚 Courses",
          columns: [
            { name: "course_id", type: "INTEGER", isPrimary: true, description: "Unique course identifier" },
            { name: "course_code", type: "VARCHAR(10)", description: "Course code (e.g., CS101)" },
            { name: "course_name", type: "VARCHAR(100)", description: "Full course name" },
            { name: "credits", type: "INTEGER", description: "Number of credit hours" },
            { name: "department", type: "VARCHAR(50)", description: "Department offering the course" }
          ],
          position: { x: 400, y: 50 },
          color: "#48bb78"
        },
        enrollments: {
          name: "enrollments",
          displayName: "📝 Enrollments",
          columns: [
            { name: "enrollment_id", type: "INTEGER", isPrimary: true, description: "Unique enrollment identifier" },
            { name: "student_id", type: "INTEGER", isForeign: true, references: "students.student_id", description: "Reference to student" },
            { name: "course_id", type: "INTEGER", isForeign: true, references: "courses.course_id", description: "Reference to course" },
            { name: "semester", type: "VARCHAR(20)", description: "Enrollment semester" },
            { name: "grade", type: "VARCHAR(2)", description: "Final grade received" }
          ],
          position: { x: 225, y: 300 },
          color: "#ed8936"
        }
      },
      relationships: [
        {
          from: "students.student_id",
          to: "enrollments.student_id",
          type: "one-to-many",
          description: "One student can have many enrollments"
        },
        {
          from: "courses.course_id",
          to: "enrollments.course_id",
          type: "one-to-many",
          description: "One course can have many enrollments"
        }
      ]
    },
    library: {
      name: "Library Management System",
      tables: {
        books: {
          name: "books",
          displayName: "📖 Books",
          columns: [
            { name: "book_id", type: "INTEGER", isPrimary: true, description: "Unique book identifier" },
            { name: "title", type: "VARCHAR(200)", description: "Book title" },
            { name: "author", type: "VARCHAR(100)", description: "Book author" },
            { name: "isbn", type: "VARCHAR(20)", description: "International Standard Book Number" },
            { name: "publication_year", type: "INTEGER", description: "Year of publication" },
            { name: "category", type: "VARCHAR(50)", description: "Book category/genre" },
            { name: "available_copies", type: "INTEGER", description: "Number of available copies" }
          ],
          position: { x: 50, y: 50 },
          color: "#9f7aea"
        },
        members: {
          name: "members",
          displayName: "👤 Members",
          columns: [
            { name: "member_id", type: "INTEGER", isPrimary: true, description: "Unique member identifier" },
            { name: "name", type: "VARCHAR(100)", description: "Member's full name" },
            { name: "email", type: "VARCHAR(100)", description: "Member's email address" },
            { name: "phone", type: "VARCHAR(20)", description: "Member's phone number" },
            { name: "membership_date", type: "DATE", description: "Date of membership registration" }
          ],
          position: { x: 400, y: 50 },
          color: "#38b2ac"
        },
        loans: {
          name: "loans",
          displayName: "📋 Loans",
          columns: [
            { name: "loan_id", type: "INTEGER", isPrimary: true, description: "Unique loan identifier" },
            { name: "book_id", type: "INTEGER", isForeign: true, references: "books.book_id", description: "Reference to borrowed book" },
            { name: "member_id", type: "INTEGER", isForeign: true, references: "members.member_id", description: "Reference to borrowing member" },
            { name: "loan_date", type: "DATE", description: "Date when book was borrowed" },
            { name: "due_date", type: "DATE", description: "Date when book is due" },
            { name: "return_date", type: "DATE", description: "Actual return date (NULL if not returned)" }
          ],
          position: { x: 225, y: 300 },
          color: "#f56565"
        }
      },
      relationships: [
        {
          from: "books.book_id",
          to: "loans.book_id",
          type: "one-to-many",
          description: "One book can have many loan records"
        },
        {
          from: "members.member_id",
          to: "loans.member_id",
          type: "one-to-many",
          description: "One member can have many loans"
        }
      ]
    },
    ecommerce: {
      name: "E-commerce Platform",
      tables: {
        customers: {
          name: "customers",
          displayName: "🛒 Customers",
          columns: [
            { name: "customer_id", type: "INTEGER", isPrimary: true, description: "Unique customer identifier" },
            { name: "name", type: "VARCHAR(100)", description: "Customer's full name" },
            { name: "email", type: "VARCHAR(100)", description: "Customer's email address" },
            { name: "city", type: "VARCHAR(50)", description: "Customer's city" },
            { name: "country", type: "VARCHAR(50)", description: "Customer's country" }
          ],
          position: { x: 50, y: 50 },
          color: "#4299e1"
        },
        products: {
          name: "products",
          displayName: "📦 Products",
          columns: [
            { name: "product_id", type: "INTEGER", isPrimary: true, description: "Unique product identifier" },
            { name: "product_name", type: "VARCHAR(100)", description: "Product name" },
            { name: "category", type: "VARCHAR(50)", description: "Product category" },
            { name: "price", type: "DECIMAL(10,2)", description: "Product price" },
            { name: "stock_quantity", type: "INTEGER", description: "Available stock quantity" }
          ],
          position: { x: 500, y: 50 },
          color: "#48bb78"
        },
        orders: {
          name: "orders",
          displayName: "🛍️ Orders",
          columns: [
            { name: "order_id", type: "INTEGER", isPrimary: true, description: "Unique order identifier" },
            { name: "customer_id", type: "INTEGER", isForeign: true, references: "customers.customer_id", description: "Reference to customer" },
            { name: "order_date", type: "DATE", description: "Date when order was placed" },
            { name: "total_amount", type: "DECIMAL(10,2)", description: "Total order amount" },
            { name: "status", type: "VARCHAR(20)", description: "Order status" }
          ],
          position: { x: 50, y: 300 },
          color: "#ed8936"
        },
        order_items: {
          name: "order_items",
          displayName: "📋 Order Items",
          columns: [
            { name: "item_id", type: "INTEGER", isPrimary: true, description: "Unique item identifier" },
            { name: "order_id", type: "INTEGER", isForeign: true, references: "orders.order_id", description: "Reference to order" },
            { name: "product_id", type: "INTEGER", isForeign: true, references: "products.product_id", description: "Reference to product" },
            { name: "quantity", type: "INTEGER", description: "Quantity ordered" },
            { name: "price", type: "DECIMAL(10,2)", description: "Price at time of order" }
          ],
          position: { x: 350, y: 300 },
          color: "#9f7aea"
        }
      },
      relationships: [
        {
          from: "customers.customer_id",
          to: "orders.customer_id",
          type: "one-to-many",
          description: "One customer can have many orders"
        },
        {
          from: "orders.order_id",
          to: "order_items.order_id",
          type: "one-to-many",
          description: "One order can have many items"
        },
        {
          from: "products.product_id",
          to: "order_items.product_id",
          type: "one-to-many",
          description: "One product can appear in many order items"
        }
      ]
    }
  };

  const currentSchema = schemas[database];

  const handleTableClick = (tableName) => {
    setSelectedTable(selectedTable === tableName ? null : tableName);
  };

  const getRelationshipPath = (relationship) => {
    const [fromTable, fromColumn] = relationship.from.split('.');
    const [toTable, toColumn] = relationship.to.split('.');
    
    const fromTableData = currentSchema.tables[fromTable];
    const toTableData = currentSchema.tables[toTable];
    
    if (!fromTableData || !toTableData) return '';
    
    const fromX = fromTableData.position.x + 150; // Center of table
    const fromY = fromTableData.position.y + 100;
    const toX = toTableData.position.x + 150;
    const toY = toTableData.position.y + 100;
    
    // Create a curved path
    const midX = (fromX + toX) / 2;
    const midY = (fromY + toY) / 2;
    const controlX = midX + (fromY > toY ? -50 : 50);
    const controlY = midY;
    
    return `M ${fromX} ${fromY} Q ${controlX} ${controlY} ${toX} ${toY}`;
  };

  return (
    <div className="schema-visualizer">
      <div className="visualizer-header">
        <div className="header-content">
          <h2>🗂️ {currentSchema.name}</h2>
          <p>Interactive database schema visualization</p>
        </div>
        
        <div className="visualizer-controls">
          <button
            className={`control-btn ${showRelationships ? 'active' : ''}`}
            onClick={() => setShowRelationships(!showRelationships)}
          >
            🔗 Relationships
          </button>
          
          <div className="zoom-controls">
            <button 
              className="zoom-btn"
              onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.1))}
            >
              🔍-
            </button>
            <span className="zoom-level">{Math.round(zoomLevel * 100)}%</span>
            <button 
              className="zoom-btn"
              onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.1))}
            >
              🔍+
            </button>
          </div>
        </div>
      </div>

      <div className="schema-canvas-container">
        <div 
          className="schema-canvas"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {/* Relationship Lines */}
          {showRelationships && (
            <svg className="relationships-svg">
              {currentSchema.relationships.map((relationship, index) => (
                <g key={index}>
                  <path
                    d={getRelationshipPath(relationship)}
                    className="relationship-line"
                    stroke="#cbd5e0"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead)"
                  />
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="7"
                      refX="9"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon
                        points="0 0, 10 3.5, 0 7"
                        fill="#cbd5e0"
                      />
                    </marker>
                  </defs>
                </g>
              ))}
            </svg>
          )}

          {/* Table Components */}
          {Object.entries(currentSchema.tables).map(([tableName, table]) => (
            <div
              key={tableName}
              className={`table-component ${selectedTable === tableName ? 'selected' : ''}`}
              style={{
                left: table.position.x,
                top: table.position.y,
                borderColor: table.color
              }}
              onClick={() => handleTableClick(tableName)}
            >
              <div 
                className="table-header"
                style={{ backgroundColor: table.color }}
              >
                <h3>{table.displayName}</h3>
                <div className="table-actions">
                  <span className="row-count">{table.columns.length} columns</span>
                </div>
              </div>
              
              <div className="table-columns">
                {table.columns.map((column, index) => (
                  <div 
                    key={index}
                    className={`column-row ${column.isPrimary ? 'primary' : ''} ${column.isForeign ? 'foreign' : ''}`}
                  >
                    <div className="column-info">
                      <span className="column-name">
                        {column.isPrimary && '🔑 '}
                        {column.isForeign && '🔗 '}
                        {column.name}
                      </span>
                      <span className="column-type">{column.type}</span>
                    </div>
                    {selectedTable === tableName && (
                      <div className="column-description">
                        {column.description}
                        {column.references && (
                          <div className="reference-info">
                            References: <code>{column.references}</code>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="schema-legend">
        <h3>📋 Legend</h3>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-icon primary">🔑</span>
            <span>Primary Key</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon foreign">🔗</span>
            <span>Foreign Key</span>
          </div>
          <div className="legend-item">
            <span className="legend-line"></span>
            <span>Relationship</span>
          </div>
        </div>
      </div>

      {/* Table Details Panel */}
      {selectedTable && (
        <div className="table-details-panel">
          <div className="panel-header">
            <h3>{currentSchema.tables[selectedTable].displayName}</h3>
            <button 
              className="close-panel"
              onClick={() => setSelectedTable(null)}
            >
              ×
            </button>
          </div>
          
          <div className="panel-content">
            <div className="table-info">
              <h4>📊 Table Information</h4>
              <p><strong>Table Name:</strong> {selectedTable}</p>
              <p><strong>Total Columns:</strong> {currentSchema.tables[selectedTable].columns.length}</p>
              
              <h4>🔗 Relationships</h4>
              <div className="relationships-list">
                {currentSchema.relationships
                  .filter(rel => rel.from.startsWith(selectedTable) || rel.to.startsWith(selectedTable))
                  .map((rel, index) => (
                    <div key={index} className="relationship-item">
                      <div className="relationship-type">{rel.type}</div>
                      <div className="relationship-desc">{rel.description}</div>
                    </div>
                  ))}
              </div>
              
              <h4>💡 Sample Queries</h4>
              <div className="sample-queries">
                <code>SELECT * FROM {selectedTable};</code>
                <code>SELECT COUNT(*) FROM {selectedTable};</code>
                {currentSchema.relationships
                  .filter(rel => rel.from.startsWith(selectedTable))
                  .slice(0, 1)
                  .map((rel, index) => {
                    const [, toTable] = rel.to.split('.');
                    return (
                      <code key={index}>
                        SELECT * FROM {selectedTable} s JOIN {toTable} t ON s.{rel.from.split('.')[1]} = t.{rel.to.split('.')[1]};
                      </code>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SchemaVisualizer;
