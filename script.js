// script.js
document.addEventListener('DOMContentLoaded', () => {
    const projectList = document.getElementById('project-list');
    const loader = document.getElementById('loader');
    const noResults = document.getElementById('no-results');
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const languageFilter = document.getElementById('language-filter');
    const tagFilter = document.getElementById('tag-filter');
    const difficultyFilter = document.getElementById('difficulty-filter');

    let currentPage = 1;
    let totalPages = 1;

    const fetchTags = async () => {
        try {
            const response = await fetch('/api/tags');
            const tags = await response.json();
            tags.forEach(tag => {
                const option = document.createElement('option');
                option.value = tag;
                option.textContent = tag.charAt(0).toUpperCase() + tag.slice(1);
                tagFilter.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to fetch tags:', error);
        }
    };

    const fetchAndDisplayProjects = async (page = 1) => {
        loader.classList.remove('d-none');
        projectList.innerHTML = '';
        noResults.classList.add('d-none');

        // Remove existing pagination if any
        const existingPagination = document.getElementById('pagination-container');
        if (existingPagination) {
            existingPagination.remove();
        }

        const search = searchInput.value;
        const language = languageFilter.value;
        const tag = tagFilter.value;
        const difficulty = difficultyFilter.value;

        let queryParts = [];
        if (search) {
            queryParts.push(`search=${encodeURIComponent(search)}`);
        }
        if (language && language !== 'all') {
            queryParts.push(`language=${encodeURIComponent(language)}`);
        }
        if (tag && tag !== 'all') {
            queryParts.push(`tag=${encodeURIComponent(tag)}`);
        }
        if (difficulty && difficulty !== 'all') {
            queryParts.push(`difficulty=${encodeURIComponent(difficulty)}`);
        }

        queryParts.push(`page=${page}`);

        const queryString = queryParts.join('&');

        try {
            const response = await fetch(`/api/projects?${queryString}`);
            const data = await response.json();

            const projects = data.items || [];
            currentPage = data.page || 1;
            totalPages = data.pages || 1;

            if (projects.length === 0) {
                noResults.classList.remove('d-none');
            } else {
                projects.forEach(project => {
                    const card = createProjectCard(project);
                    projectList.appendChild(card);
                });
                renderPagination();
            }
        } catch (error) {
            console.error('Failed to fetch projects:', error);
            console.error(error.stack);
            noResults.textContent = `Error loading projects: ${error.message}`;
            noResults.classList.remove('d-none');
        } finally {
            loader.classList.add('d-none');
        }
    };

    const renderPagination = () => {
        if (totalPages <= 1) return;

        const paginationContainer = document.createElement('nav');
        paginationContainer.id = 'pagination-container';
        paginationContainer.className = 'd-flex justify-content-center mt-4';

        let paginationHtml = '<ul class="pagination">';

        // Previous button
        paginationHtml += `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
            </li>
        `;

        // Page numbers (show limited range)
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, currentPage + 2);

        if (startPage > 1) {
            paginationHtml += `
                <li class="page-item">
                    <a class="page-link" href="#" data-page="1">1</a>
                </li>
            `;
            if (startPage > 2) {
                paginationHtml += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHtml += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHtml += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
            paginationHtml += `
                <li class="page-item">
                    <a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a>
                </li>
            `;
        }

        // Next button
        paginationHtml += `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
            </li>
        `;

        paginationHtml += '</ul>';
        paginationContainer.innerHTML = paginationHtml;

        projectList.parentNode.appendChild(paginationContainer);

        // Add event listeners
        paginationContainer.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(e.target.dataset.page);
                if (page && page !== currentPage && page >= 1 && page <= totalPages) {
                    fetchAndDisplayProjects(page);
                    window.scrollTo(0, 0);
                }
            });
        });
    };

    const createProjectCard = (project) => {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4 mb-4';

        const tags = project.tags || [];
        const stars = project.stars || 0;
        const difficulty = project.difficulty || 'N/A';
        const language = project.language || 'N/A';

        const tagsHtml = tags.map(tag =>
            `<span class="badge bg-secondary me-1">${tag}</span>`
        ).join('');

        const starCount = stars > 1000 ? `${(stars / 1000).toFixed(1)}k` : stars;

        col.innerHTML = `
            <div class="card h-100 project-card">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">
                        <a href="${project.url}" target="_blank">${project.name}</a>
                    </h5>
                    <p class="card-text text-muted flex-grow-1">${project.description}</p>
                    <div class="mb-2">
                        <span class="badge bg-primary">${language}</span>
                        <span class="badge bg-info text-dark">${difficulty}</span>
                    </div>
                    <div class="mb-3">
                        ${tagsHtml}
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <a href="${project.url}" target="_blank" class="btn btn-sm btn-outline-primary">View on GitHub</a>
                        <span class="text-muted">⭐ ${starCount}</span>
                    </div>
                </div>
            </div>
        `;
        return col;
    };

    // Debounce function to limit API calls while typing
    const debounce = (func, delay) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    };

    // Event listeners
    searchInput.addEventListener('keyup', debounce(() => fetchAndDisplayProjects(1), 300));
    languageFilter.addEventListener('change', () => fetchAndDisplayProjects(1));
    tagFilter.addEventListener('change', () => fetchAndDisplayProjects(1));
    difficultyFilter.addEventListener('change', () => fetchAndDisplayProjects(1));

    // Initial load
    fetchTags();
    fetchAndDisplayProjects();
});
