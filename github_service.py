import httpx
from typing import Dict, Any, Optional

GITHUB_API_URL = "https://api.github.com/search/repositories"

async def search_projects(
    query: str = "stars:>1000",
    language: Optional[str] = None,
    sort: str = "stars",
    order: str = "desc",
    page: int = 1,
    per_page: int = 10
) -> Dict[str, Any]:
    """
    Searches for repositories on GitHub.
    """
    params = {
        "q": query,
        "sort": sort,
        "order": order,
        "page": page,
        "per_page": per_page
    }

    if language and language.lower() != "all":
        params["q"] += f" language:{language}"

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(GITHUB_API_URL, params=params)
            response.raise_for_status()
            data = response.json()
            
            projects = []
            for item in data.get("items", []):
                projects.append({
                    "name": item["name"],
                    "description": item["description"] or "No description available.",
                    "language": item["language"] or "N/A",
                    "url": item["html_url"],
                    "tags": [topic for topic in item.get("topics", [])][:5], # Limit to 5 tags
                    "stars": item["stargazers_count"],
                    "difficulty": "N/A" # GitHub doesn't have this field
                })
            
            return {
                "items": projects,
                "total_count": data.get("total_count", 0)
            }
        except httpx.HTTPStatusError as e:
            print(f"GitHub API error: {e}")
            return {"items": [], "total_count": 0}
        except Exception as e:
            print(f"An error occurred: {e}")
            return {"items": [], "total_count": 0}

