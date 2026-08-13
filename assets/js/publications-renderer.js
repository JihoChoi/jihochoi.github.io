/**
 * Publications Renderer for Jiho Choi's Personal Website
 * Dynamically renders publications from JSON data
 */

class PublicationsRenderer {
  constructor() {
    this.container = null;
    this.allPublications = [];
    this.currentFilter = 'all';
  }

  /**
   * Initialize the publications renderer
   */
  async init() {
    this.container = document.getElementById('publications-container');
    if (!this.container) {
      console.error('Publications container not found');
      return;
    }

    try {
      await this.loadAndRender();
      this.initializeFilter();
    } catch (error) {
      console.error('Error initializing publications:', error);
      this.showError();
    }
  }

  /**
   * Load publications data and render
   */
  async loadAndRender() {
    const grouped = await window.dataManager.getPublicationsGrouped();
    this.allPublications = [
      ...grouped.preprints,
      ...grouped.conferences,
      ...grouped.journals
    ];

    this.render(grouped);
  }

  /**
   * Render all publications
   */
  render(grouped) {
    let html = '';

    // Preprints Section
    if (grouped.preprints.length > 0) {
      html += this.renderSection('Preprints', grouped.preprints);
    }

    // Conference Publications Section
    if (grouped.conferences.length > 0) {
      html += this.renderSection('Refereed Conference Publications', grouped.conferences);
    }

    // Journal Publications Section
    if (grouped.journals.length > 0) {
      html += this.renderSection('Journal Publications', grouped.journals);
    }

    this.container.innerHTML = html;
  }

  /**
   * Render a section of publications
   */
  renderSection(title, publications) {
    let html = `
      <div class="row">
        <div class="col-md-12">
          <br>
          <h3>${title}</h3>
          <br>
        </div>
      </div>
    `;

    publications.forEach(pub => {
      html += this.renderPublication(pub);
    });

    return html;
  }

  /**
   * Render a single publication
   */
  renderPublication(pub) {
    const selectedClass = pub.selected ? 'selected' : '';
    const authors = this.formatAuthors(pub.authors);
    const venue = this.formatVenue(pub);
    const links = this.renderLinks(pub);

    return `
      <div class="row publication-row ${selectedClass}" data-id="${pub.id}">
        <div class="col-md-3 wow fadeInUp templatemo-box image-box" data-wow-delay="0.1s">
          <div class="publication-image-frame">
            <img src="${pub.image}" alt="${pub.title}" class="publication-image" />
          </div>
        </div>
        <div class="col-md-9 wow fadeInUp templatemo-box" data-wow-delay="0.1s">
          <div class="publication-content">
            <h4>${pub.highlight ? `<span class="highlight-text">${pub.title}</span>` : pub.title}</h4>
            <p class="authors">${authors}</p>
            <p class="venue">${venue}${links}</p>
            ${pub.award ? `<p class="publication-award">🏆 ${pub.award}</p>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Format authors with underline for "Jiho Choi"
   */
  formatAuthors(authors) {
    return authors.map(author => {
      if (author.includes('Jiho Choi')) {
        return author.replace('Jiho Choi', '<u>Jiho Choi</u>');
      }
      return author;
    }).join(', ');
  }

  /**
   * Format venue display
   */
  formatVenue(pub) {
    let venue = `<b>${pub.venue}`;
    
    // Preprint인 경우 연도.월 형식으로 표시
    if (pub.type === 'preprint' && pub.month) {
      venue += ` ${pub.year}.${String(pub.month).padStart(2, '0')}</b>`;
    } else {
      venue += ` ${pub.year}</b>`;
    }
    
    // venue_detail: 괄호로 시작하면 bold 없이, 아니면 bold 처리
    // 'Findings' → bold 처리, '(SCIE)' → bold 없이 처리
    if (pub.venue_detail) {
      if (pub.venue_detail.startsWith('(')) {
        venue += ` ${pub.venue_detail}`;
      } else {
        venue = venue.replace('</b>', ` ${pub.venue_detail}</b>`);
      }
    }
    
    if (pub.acceptance_rate) {
      venue += ` (Acceptance Rate: ${pub.acceptance_rate})`;
    }

    return venue;
  }

  /**
   * Render publication links (PDF, GitHub, etc.)
   */
  renderLinks(pub) {
    let links = '';

    if (pub.pdf_url) {
      links += `
        <a class="btn btn-warning btn-sm" target="_blank" href="${pub.pdf_url}">
          <i class="fa fa-file-text-o"></i>
        </a>
      `;
    }

    if (pub.code_url) {
      links += `
        <a class="btn btn-warning btn-sm" target="_blank" href="${pub.code_url}">
          <i class="fa fa-github"></i>
        </a>
        <a class="pub-stars" target="_blank" href="${pub.code_url}">
          <img src="https://img.shields.io/github/stars/${this.extractGitHubRepo(pub.code_url)}?style=social&amp;label=Stars&amp;cacheSeconds=43200" alt="">
        </a>
      `;
    }

    return links;
  }

  /**
   * Extract GitHub repo path from URL
   */
  extractGitHubRepo(url) {
    const match = url.match(/github\.com\/([^\/]+\/[^\/]+)/);
    return match ? match[1] : '';
  }

  /**
   * Initialize filter functionality
   */
  initializeFilter() {
    const filterButtons = document.querySelectorAll('.btn-pub-filter');
    
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Update active state
        filterButtons.forEach(b => {
          b.classList.remove('active', 'btn-primary');
          b.classList.add('btn-default');
        });
        e.target.classList.add('active', 'btn-primary');
        e.target.classList.remove('btn-default');

        // Apply filter
        const mode = e.target.dataset.filter;
        this.applyFilter(mode);
      });
    });
  }

  /**
   * Apply filter to publications
   */
  applyFilter(mode) {
    this.currentFilter = mode;
    const rows = document.querySelectorAll('#publications .publication-row');

    rows.forEach(row => {
      if (mode === 'selected') {
        row.style.display = row.classList.contains('selected') ? '' : 'none';
      } else {
        row.style.display = '';
      }
    });
  }

  /**
   * Show error message
   */
  showError() {
    if (this.container) {
      this.container.innerHTML = `
        <div class="row">
          <div class="col-md-12">
            <p class="text-danger">Publications 데이터를 불러오는데 실패했습니다. 페이지를 새로고침해 주세요.</p>
          </div>
        </div>
      `;
    }
  }

  /**
   * Refresh publications data
   */
  async refresh() {
    window.dataManager.clearCache();
    await this.loadAndRender();
    this.applyFilter(this.currentFilter);
  }
}

// Create global instance
window.publicationsRenderer = new PublicationsRenderer();

// Auto-initialize when publications section is loaded
// This will be called from section-loader.js after the section is loaded
