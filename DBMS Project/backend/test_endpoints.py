"""
Test script to verify all API endpoints are working
Run this to diagnose which endpoint is causing the "Resource not found" error
"""
import requests
import json

BASE_URL = "http://localhost:5000"

def test_endpoint(method, path, description, requires_auth=False, data=None):
    """Test a single endpoint"""
    url = f"{BASE_URL}{path}"
    headers = {}
    
    if requires_auth:
        # You'll need to replace this with a valid token
        token = "YOUR_TOKEN_HERE"
        headers['Authorization'] = f'Bearer {token}'
    
    try:
        if method == 'GET':
            response = requests.get(url, headers=headers)
        elif method == 'POST':
            response = requests.post(url, json=data, headers=headers)
        
        status = "✓ PASS" if response.status_code < 400 else "✗ FAIL"
        print(f"{status} [{response.status_code}] {method} {path} - {description}")
        
        if response.status_code >= 400:
            print(f"    Error: {response.json()}")
        
        return response.status_code < 400
    except Exception as e:
        print(f"✗ ERROR {method} {path} - {description}")
        print(f"    Exception: {str(e)}")
        return False

print("=" * 80)
print("DBMS Learning Platform - API Endpoint Tests")
print("=" * 80)
print()

# Test public endpoints (no auth required)
print("PUBLIC ENDPOINTS (No Authentication Required)")
print("-" * 80)
test_endpoint('GET', '/', 'Root endpoint')
test_endpoint('GET', '/api/health', 'Health check')
test_endpoint('GET', '/api/databases/', 'Get all databases')
test_endpoint('GET', '/api/learning/modules', 'Get all learning modules')
print()

# Test endpoints that require authentication
print("PROTECTED ENDPOINTS (Authentication Required)")
print("-" * 80)
print("Note: These will fail with 401 if not logged in - this is expected")
test_endpoint('GET', '/api/auth/profile', 'Get user profile', requires_auth=True)
test_endpoint('GET', '/api/learning/progress', 'Get learning progress', requires_auth=True)
test_endpoint('GET', '/api/query/history', 'Get query history', requires_auth=True)
test_endpoint('GET', '/api/projects/', 'Get user projects', requires_auth=True)
print()

# Test specific database endpoints
print("DATABASE ENDPOINTS")
print("-" * 80)
test_endpoint('GET', '/api/databases/1', 'Get database by ID (1)')
test_endpoint('GET', '/api/databases/1/schema', 'Get database schema (1)')
print()

# Test specific learning endpoints
print("LEARNING ENDPOINTS")
print("-" * 80)
test_endpoint('GET', '/api/learning/modules/1', 'Get module by ID (1)')
test_endpoint('GET', '/api/learning/lessons/1', 'Get lesson by ID (1)')
print()

print("=" * 80)
print("Test Complete!")
print("=" * 80)
print()
print("If you see '✗ FAIL [404]' errors, check the path and method in the error details.")
print("If you see '✗ FAIL [401]' errors on protected endpoints, that's normal (requires login).")
print("If you see '✗ ERROR' with connection errors, make sure the backend is running.")
