# main.py

from fastapi import FastAPI
from fastapi.responses import JSONResponse, FileResponse

app = FastAPI()

@app.get("/api/tags")
async def get_tags():
    """Returns a list of popular tags (static for now as GitHub API doesn't provide a simple list)."""
    # Static list of popular tags since we can't easily fetch all from GitHub
    popular_tags = [
        "web", "api", "framework", "data-science", "machine-learning",
        "javascript", "python", "rust", "go", "c++", "react", "vue",
        "cli", "tools", "gamedev", "database", "security"
    ]
    return JSONResponse(content=sorted(popular_tags))

@app.get("/api/projects")
async def get_projects(
    search: str = None,
    language: str = None,
    tag: str = None,
    difficulty: str = None,
    page: int = 1
):
    """Searches projects on GitHub based on query parameters."""
    from github_service import search_projects

    query_parts = []
    if search:
        query_parts.append(search)
    
    if tag and tag.lower() != 'all':
        query_parts.append(f"topic:{tag}")
    
    # If no search or tag, default to a general query to show something
    if not query_parts:
        query_str = "stars:>1000"
    else:
        query_str = " ".join(query_parts)

    per_page = 20
    result = await search_projects(
        query=query_str,
        language=language,
        page=page,
        per_page=per_page
    )

    # GitHub API limits search results to the first 1000 matches
    total_count = min(result["total_count"], 1000)

    return JSONResponse(content={
        "items": result["items"],
        "total": total_count,
        "page": page,
        "per_page": per_page,
        "pages": (total_count + per_page - 1) // per_page
    })

@app.get("/")
async def serve_index():
    return FileResponse("index.html")

@app.get("/styles.css")
async def serve_styles():
    return FileResponse("styles.css")

@app.get("/script.js")
async def serve_script():
    return FileResponse("script.js")
