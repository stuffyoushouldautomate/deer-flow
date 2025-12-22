#!/usr/bin/env python3
"""
Railway Setup Script using Public API
Sets up environment variables for Railway services
"""

import json
import sys
import os
import requests
from typing import Optional, Dict, List

# Railway token and project ID must be provided via environment variables.
# This avoids hardcoding sensitive credentials in the script.
RAILWAY_TOKEN = os.getenv("RAILWAY_TOKEN")
PROJECT_ID = os.getenv("RAILWAY_PROJECT_ID")
API_URL = "https://api.railway.app/graphql/v2"

def railway_query(query: str) -> Dict:
    """Make a GraphQL request to Railway API"""
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {RAILWAY_TOKEN}"
    }
    
    try:
        response = requests.post(API_URL, json={"query": query}, headers=headers, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"❌ API Error: {e}")
        return {"errors": [{"message": str(e)}]}

def get_environments() -> Optional[str]:
    """Get production environment ID"""
    print("📋 Fetching environments...")
    query = f"""
    {{
      project(id: "{PROJECT_ID}") {{
        environments {{
          edges {{
            node {{
              id
              name
            }}
          }}
        }}
      }}
    }}
    """
    
    result = railway_query(query)
    
    if "errors" in result:
        print(f"❌ Error: {result['errors'][0]['message']}")
        return None
    
    if "data" not in result or not result["data"]:
        print("❌ No data returned")
        return None
    
    project = result["data"].get("project")
    if not project:
        print("❌ Project not found or unauthorized")
        return None
    
    envs = project.get("environments", {}).get("edges", [])
    if not envs:
        print("⚠️  No environments found")
        return None
    
    # Prefer production, otherwise use first
    for edge in envs:
        node = edge.get("node", {})
        if node.get("name", "").lower() == "production":
            env_id = node["id"]
            print(f"✓ Found production environment: {env_id}")
            return env_id
    
    env_id = envs[0]["node"]["id"]
    print(f"✓ Using environment: {env_id}")
    return env_id

def get_services() -> Dict[str, str]:
    """Get all services and return dict of name -> id"""
    print("📋 Fetching services...")
    query = f"""
    {{
      project(id: "{PROJECT_ID}") {{
        services {{
          edges {{
            node {{
              id
              name
            }}
          }}
        }}
      }}
    }}
    """
    
    result = railway_query(query)
    
    if "errors" in result:
        print(f"❌ Error: {result['errors'][0]['message']}")
        return {}
    
    if "data" not in result or not result["data"]:
        return {}
    
    project = result["data"].get("project")
    if not project:
        return {}
    
    services = {}
    edges = project.get("services", {}).get("edges", [])
    for edge in edges:
        node = edge.get("node", {})
        name = node.get("name", "").lower()
        service_id = node.get("id")
        if name and service_id:
            services[name] = service_id
    
    return services

def find_service(services: Dict[str, str], keywords: List[str]) -> Optional[str]:
    """Find service by keywords"""
    for keyword in keywords:
        for name, service_id in services.items():
            if keyword in name:
                return service_id
    return None

def upsert_variable(service_id: str, env_id: str, name: str, value: str) -> bool:
    """Upsert an environment variable"""
    # Escape quotes in value
    value_escaped = value.replace('"', '\\"').replace('\n', '\\n')
    
    mutation = f"""
    mutation {{
      variableUpsert(
        input: {{
          projectId: "{PROJECT_ID}"
          environmentId: "{env_id}"
          serviceId: "{service_id}"
          name: "{name}"
          value: "{value_escaped}"
        }}
      ) {{
        id
        name
        value
      }}
    }}
    """
    
    result = railway_query(mutation)
    
    if "errors" in result:
        print(f"  ❌ Failed to set {name}: {result['errors'][0]['message']}")
        return False
    
    return True

def main():
    print("🚂 Railway Setup Script")
    print("=" * 50)
    print()

    if not RAILWAY_TOKEN or not PROJECT_ID:
        print("❌ RAILWAY_TOKEN and RAILWAY_PROJECT_ID environment variables are required.")
        print("   Do not hardcode Railway credentials in scripts.")
        sys.exit(1)
    
    # Step 1: Get environment
    env_id = get_environments()
    if not env_id:
        print()
        print("⚠️  Cannot proceed without environment ID.")
        print()
        print("📝 Please connect GitHub repository first:")
        print(f"   1. Go to: https://railway.com/project/{PROJECT_ID}")
        print("   2. Click 'New' → 'GitHub Repo'")
        print("   3. Select: stuffyoushouldautomate/deer-flow")
        print("   4. Railway will auto-detect 3 services from railway.json files")
        print()
        sys.exit(1)
    
    print()
    
    # Step 2: Get services
    services = get_services()
    if not services:
        print()
        print("⚠️  No services found.")
        print()
        print("📝 Please connect GitHub repository first:")
        print(f"   1. Go to: https://railway.com/project/{PROJECT_ID}")
        print("   2. Click 'New' → 'GitHub Repo'")
        print("   3. Select: stuffyoushouldautomate/deer-flow")
        print("   4. Wait for services to be created")
        print("   5. Run this script again")
        print()
        sys.exit(1)
    
    print(f"✓ Found {len(services)} service(s):")
    for name, service_id in services.items():
        print(f"  - {name}: {service_id}")
    print()
    
    # Find services
    backend_id = find_service(services, ["backend", "trade-chat", "api"])
    frontend_id = find_service(services, ["frontend", "web"])
    rivet_id = find_service(services, ["rivet"])
    
    if not backend_id:
        print("⚠️  Backend service not found")
    if not frontend_id:
        print("⚠️  Frontend service not found")
    if not rivet_id:
        print("⚠️  Rivet service not found")
    
    if not (backend_id and frontend_id and rivet_id):
        print()
        print("📝 Please ensure all services are created by connecting GitHub repo:")
        print(f"   https://railway.com/project/{PROJECT_ID}")
        print()
        sys.exit(1)
    
    # Step 3: Set Backend variables
    print("Step 3: Setting Backend environment variables...")
    backend_vars = {
        "PORT": "8000",
        "DEBUG": "False",
        "APP_ENV": "production",
        "BASIC_MODEL__platform": "google_aistudio",
        "BASIC_MODEL__model": "gemini-2.5-flash",
        "BASIC_MODEL__api_key": "YOUR_GOOGLE_AI_API_KEY",
        "SEARCH_API": "tavily",
        "TAVILY_API_KEY": "YOUR_TAVILY_API_KEY",
        "ENABLE_RIVET": "true",
        "LANGGRAPH_CHECKPOINT_SAVER": "true",
    }
    
    for name, value in backend_vars.items():
        if upsert_variable(backend_id, env_id, name, value):
            print(f"  ✓ {name}")
    
    print()
    
    # Step 4: Set Frontend variables
    print("Step 4: Setting Frontend environment variables...")
    frontend_vars = {
        "PORT": "3000",
        "SKIP_ENV_VALIDATION": "1",
        "SKIP_TYPE_CHECK": "true",
        "SKIP_LINT": "true",
    }
    
    for name, value in frontend_vars.items():
        if upsert_variable(frontend_id, env_id, name, value):
            print(f"  ✓ {name}")
    
    print()
    
    # Step 5: Set Rivet variables
    print("Step 5: Setting Rivet environment variables...")
    rivet_vars = {
        "PORT": "6420",
        "RIVET__NAMESPACE": "trade",
        # Do not commit real admin tokens. Configure this in Railway dashboard.
        "RIVET__AUTH__ADMIN_TOKEN": "YOUR_RIVET_ADMIN_TOKEN_HERE",
    }
    
    for name, value in rivet_vars.items():
        if upsert_variable(rivet_id, env_id, name, value):
            print(f"  ✓ {name}")
    
    print()
    print("✅ Environment variables set!")
    print()
    print("📝 Next steps:")
    print("   1. Update API keys in Railway dashboard:")
    print("      - BASIC_MODEL__api_key (Google AI Studio: https://aistudio.google.com/app/apikey)")
    print("      - TAVILY_API_KEY (https://app.tavily.com/home)")
    print("   2. After services deploy, update URLs:")
    print("      - Backend: RIVET_SERVER_URL")
    print("      - Frontend: NEXT_PUBLIC_API_URL, NEXT_PUBLIC_RIVET_URL")
    print("      - Rivet: FRONTEND_URL")
    print("   3. Create Postgres service:")
    print("      - Click 'New' → 'Database' → 'Add PostgreSQL'")
    print("      - Link to Backend and Rivet services")
    print()

if __name__ == "__main__":
    main()

