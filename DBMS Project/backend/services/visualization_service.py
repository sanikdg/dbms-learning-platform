from typing import Dict, List, Any
import pandas as pd
import numpy as np

class VisualizationService:
    """Service for analyzing query results and recommending visualizations"""
    
    @staticmethod
    def analyze_data(data: List[Dict], columns: List[str]) -> Dict[str, Any]:
        """Analyze query results and recommend appropriate visualizations"""
        if not data or not columns:
            return {
                'recommended_charts': [],
                'data_summary': {},
                'column_types': {}
            }
        
        # Convert to pandas DataFrame for analysis
        df = pd.DataFrame(data)
        
        # Analyze column types
        column_types = {}
        for col in columns:
            if col in df.columns:
                dtype = df[col].dtype
                if pd.api.types.is_numeric_dtype(dtype):
                    column_types[col] = 'numeric'
                elif pd.api.types.is_datetime64_any_dtype(dtype):
                    column_types[col] = 'datetime'
                else:
                    column_types[col] = 'categorical'
        
        # Generate data summary
        data_summary = {
            'row_count': len(df),
            'column_count': len(columns),
            'numeric_columns': [col for col, dtype in column_types.items() if dtype == 'numeric'],
            'categorical_columns': [col for col, dtype in column_types.items() if dtype == 'categorical'],
            'datetime_columns': [col for col, dtype in column_types.items() if dtype == 'datetime']
        }
        
        # Recommend charts based on data characteristics
        recommended_charts = VisualizationService._recommend_charts(df, column_types, data_summary)
        
        return {
            'recommended_charts': recommended_charts,
            'data_summary': data_summary,
            'column_types': column_types
        }
    
    @staticmethod
    def _recommend_charts(df: pd.DataFrame, column_types: Dict, summary: Dict) -> List[Dict]:
        """Recommend appropriate chart types based on data characteristics"""
        recommendations = []
        
        numeric_cols = summary['numeric_columns']
        categorical_cols = summary['categorical_columns']
        datetime_cols = summary['datetime_columns']
        
        # Bar Chart: Good for categorical vs numeric
        if len(categorical_cols) >= 1 and len(numeric_cols) >= 1:
            # Check if categorical column has reasonable number of unique values
            for cat_col in categorical_cols:
                unique_count = df[cat_col].nunique()
                if 2 <= unique_count <= 20:
                    recommendations.append({
                        'type': 'bar',
                        'title': f'{numeric_cols[0]} by {cat_col}',
                        'config': {
                            'x_axis': cat_col,
                            'y_axis': numeric_cols[0],
                            'aggregation': 'sum'
                        },
                        'priority': 1,
                        'description': f'Compare {numeric_cols[0]} across different {cat_col} categories'
                    })
                    break
        
        # Pie Chart: Good for categorical distribution
        if len(categorical_cols) >= 1:
            for cat_col in categorical_cols:
                unique_count = df[cat_col].nunique()
                if 2 <= unique_count <= 8:
                    recommendations.append({
                        'type': 'pie',
                        'title': f'Distribution of {cat_col}',
                        'config': {
                            'category': cat_col,
                            'value': 'count'
                        },
                        'priority': 2,
                        'description': f'Show proportional distribution of {cat_col}'
                    })
                    break
        
        # Line Chart: Good for time series or sequential data
        if len(datetime_cols) >= 1 and len(numeric_cols) >= 1:
            recommendations.append({
                'type': 'line',
                'title': f'{numeric_cols[0]} over time',
                'config': {
                    'x_axis': datetime_cols[0],
                    'y_axis': numeric_cols[0]
                },
                'priority': 1,
                'description': f'Track {numeric_cols[0]} trends over time'
            })
        elif len(numeric_cols) >= 2:
            # Line chart for numeric progression
            recommendations.append({
                'type': 'line',
                'title': f'{numeric_cols[1]} vs {numeric_cols[0]}',
                'config': {
                    'x_axis': numeric_cols[0],
                    'y_axis': numeric_cols[1]
                },
                'priority': 3,
                'description': f'Show relationship between {numeric_cols[0]} and {numeric_cols[1]}'
            })
        
        # Scatter Plot: Good for correlation between two numeric variables
        if len(numeric_cols) >= 2:
            recommendations.append({
                'type': 'scatter',
                'title': f'{numeric_cols[1]} vs {numeric_cols[0]}',
                'config': {
                    'x_axis': numeric_cols[0],
                    'y_axis': numeric_cols[1]
                },
                'priority': 2,
                'description': f'Explore correlation between {numeric_cols[0]} and {numeric_cols[1]}'
            })
        
        # Table: Always available as fallback
        recommendations.append({
            'type': 'table',
            'title': 'Data Table',
            'config': {
                'columns': list(df.columns)
            },
            'priority': 5,
            'description': 'View raw data in tabular format'
        })
        
        # Sort by priority
        recommendations.sort(key=lambda x: x['priority'])
        
        return recommendations
    
    @staticmethod
    def prepare_chart_data(data: List[Dict], chart_config: Dict) -> Dict[str, Any]:
        """Prepare data in the format required for specific chart type"""
        if not data:
            return {'labels': [], 'datasets': []}
        
        df = pd.DataFrame(data)
        chart_type = chart_config.get('type', 'bar')
        
        if chart_type == 'bar':
            x_col = chart_config['config']['x_axis']
            y_col = chart_config['config']['y_axis']
            agg = chart_config['config'].get('aggregation', 'sum')
            
            if agg == 'sum':
                grouped = df.groupby(x_col)[y_col].sum()
            elif agg == 'avg':
                grouped = df.groupby(x_col)[y_col].mean()
            elif agg == 'count':
                grouped = df.groupby(x_col)[y_col].count()
            else:
                grouped = df.groupby(x_col)[y_col].sum()
            
            return {
                'labels': grouped.index.tolist(),
                'datasets': [{
                    'label': y_col,
                    'data': grouped.values.tolist()
                }]
            }
        
        elif chart_type == 'pie':
            cat_col = chart_config['config']['category']
            value_counts = df[cat_col].value_counts()
            
            return {
                'labels': value_counts.index.tolist(),
                'datasets': [{
                    'data': value_counts.values.tolist()
                }]
            }
        
        elif chart_type == 'line':
            x_col = chart_config['config']['x_axis']
            y_col = chart_config['config']['y_axis']
            
            # Sort by x-axis for proper line chart
            df_sorted = df.sort_values(x_col)
            
            return {
                'labels': df_sorted[x_col].tolist(),
                'datasets': [{
                    'label': y_col,
                    'data': df_sorted[y_col].tolist()
                }]
            }
        
        elif chart_type == 'scatter':
            x_col = chart_config['config']['x_axis']
            y_col = chart_config['config']['y_axis']
            
            scatter_data = [
                {'x': row[x_col], 'y': row[y_col]}
                for _, row in df.iterrows()
            ]
            
            return {
                'datasets': [{
                    'label': f'{y_col} vs {x_col}',
                    'data': scatter_data
                }]
            }
        
        return {'labels': [], 'datasets': []}
