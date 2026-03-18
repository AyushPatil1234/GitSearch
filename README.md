# GitSearch - Open Source Project Explorer

GitSearch is a streamlined web application designed to help developers discover and explore open-source projects on GitHub. Built with FastAPI and vanilla web technologies, the tool provides robust search capabilities by language, tag, and difficulty, allowing seamless project discovery directly through the GitHub API.

## Features
- **Live Search**: Directly interfaces with the GitHub API for real-time project metrics.
- **Filter by Language & Tags**: Effortlessly search for projects matching specific technology stacks.
- **Responsive Web Interface**: User friendly UI designed for immediate results.
- **Robust Error Handling & Tests**: Comprehensively tested backend and resilient API fallbacks.
- **Render Deployment Ready**: Pre-configured with `render.yaml` for instantaneous cloud setup.

## Project Structure
- `main.py` - Core FastAPI web server and routing.
- `github_service.py` - Backend integration with the GitHub API search framework.
- `index.html`, `styles.css`, `script.js` - Frontend assets served directly from root.
- `models.py` - Database models or local data schemas.
- `test_main.py` / `test_github_service.py` - Pytest-based comprehensive testing suite.
- `render.yaml` - Infrastructure-as-code configuration for Render deployment.

## Running Locally

1. Create a virtual environment and install dependencies:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Run the development server using Uvicorn:
   ```bash
   uvicorn main:app --reload
   ```

3. Open your browser and navigate to `http://127.0.0.1:8000`.

## Running Tests
Ensure dependencies are installed, then run the test suite:
```bash
pytest test_main.py test_github_service.py -v
```

## Cloud Deployment (Render)
Simply connect this repository to Render as a Blueprint instance. Render will automatically detect the configuration in `render.yaml` and deploy your FastAPI service.

## Ethical Warnings & Rate Limiting
This tool utilizes the public GitHub API. Please be aware that unauthenticated requests to the GitHub API are rate-limited. If you encounter errors during mass searches, allow a few minutes for the rate limits to reset.

## License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
