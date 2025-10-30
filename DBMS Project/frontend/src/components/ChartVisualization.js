import React, { useState } from 'react';
import { Bar, Line, Pie, Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { queryAPI } from '../services/api';
import './ChartVisualization.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function ChartVisualization({ data, visualization }) {
  const [selectedChart, setSelectedChart] = useState(
    visualization.recommended_charts[0]
  );
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateChartData = async (chart) => {
    setLoading(true);
    try {
      const response = await queryAPI.visualize({
        data: data,
        chart_config: chart,
      });
      setChartData(response.data.chart_data);
      setSelectedChart(chart);
    } catch (error) {
      console.error('Error generating chart:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (selectedChart) {
      generateChartData(selectedChart);
    }
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#cccccc',
        },
      },
      title: {
        display: true,
        text: selectedChart?.title || 'Chart',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold',
        },
      },
    },
    scales: selectedChart?.type !== 'pie' ? {
      x: {
        ticks: { color: '#cccccc' },
        grid: { color: '#3e3e42' },
      },
      y: {
        ticks: { color: '#cccccc' },
        grid: { color: '#3e3e42' },
      },
    } : undefined,
  };

  const renderChart = () => {
    if (!chartData) return null;

    const chartProps = {
      data: chartData,
      options: chartOptions,
    };

    switch (selectedChart.type) {
      case 'bar':
        return <Bar {...chartProps} />;
      case 'line':
        return <Line {...chartProps} />;
      case 'pie':
        return <Pie {...chartProps} />;
      case 'scatter':
        return <Scatter {...chartProps} />;
      default:
        return <div>Unsupported chart type</div>;
    }
  };

  return (
    <div className="chart-visualization">
      <div className="chart-controls">
        <h3>Recommended Visualizations</h3>
        <div className="chart-options">
          {visualization.recommended_charts.map((chart, idx) => (
            <button
              key={idx}
              className={`chart-option ${selectedChart === chart ? 'active' : ''}`}
              onClick={() => generateChartData(chart)}
            >
              <span className="chart-icon">
                {chart.type === 'bar' && '📊'}
                {chart.type === 'line' && '📈'}
                {chart.type === 'pie' && '🥧'}
                {chart.type === 'scatter' && '⚫'}
                {chart.type === 'table' && '📋'}
              </span>
              <div className="chart-option-info">
                <div className="chart-option-title">{chart.title}</div>
                <div className="chart-option-desc">{chart.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="chart-container">
        {loading ? (
          <div className="spinner"></div>
        ) : chartData ? (
          <div className="chart-wrapper">
            {renderChart()}
          </div>
        ) : (
          <div className="empty-state">
            <p>Select a chart type to visualize your data</p>
          </div>
        )}
      </div>

      <div className="data-summary">
        <h4>Data Summary</h4>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Total Rows:</span>
            <span className="summary-value">{visualization.data_summary.row_count}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Columns:</span>
            <span className="summary-value">{visualization.data_summary.column_count}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Numeric Columns:</span>
            <span className="summary-value">
              {visualization.data_summary.numeric_columns.length}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Categorical Columns:</span>
            <span className="summary-value">
              {visualization.data_summary.categorical_columns.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChartVisualization;
