/**
 * Publications — fetches data/publications.json, renders the grouped list
 * into #publications-container, and drives the All / Selected filter.
 * Called from section-loader.js once the publications section is in the DOM.
 */
class PublicationsRenderer {
  async init() {
    this.container = document.getElementById('publications-container');
    if (!this.container) return;

    try {
      const grouped = await this.loadGrouped();
      this.render(grouped);
      this.initializeFilter();
    } catch (error) {
      console.error('Error initializing publications:', error);
      this.showError();
    }
  }

  /**
   * Load publications and group them by type, newest year first.
   */
  async loadGrouped() {
    const response = await fetch('data/publications.json');
    if (!response.ok) throw new Error(`Failed to load publications: ${response.status}`);
    const { publications } = await response.json();

    const ofType = type => publications
      .filter(pub => pub.type === type)
      .sort((a, b) => b.year - a.year);

    return [
      { title: 'Preprints', publications: ofType('preprint') },
      { title: 'Refereed Conference Publications', publications: ofType('conference') },
      { title: 'Journal Publications', publications: ofType('journal') }
    ];
  }

  render(groups) {
    this.container.innerHTML = groups
      .filter(group => group.publications.length > 0)
      .map(group => this.renderSection(group.title, group.publications))
      .join('');
  }

  renderSection(title, publications) {
    return `
      <div class="row">
        <div class="col-md-12">
          <br>
          <h3>${title}</h3>
          <br>
        </div>
      </div>
      ${publications.map(pub => this.renderPublication(pub)).join('')}
    `;
  }

  renderPublication(pub) {
    return `
      <div class="row publication-row ${pub.selected ? 'selected' : ''}" data-id="${pub.id}">
        <div class="col-md-3 image-box wow fadeInUp" data-wow-delay="0.1s">
          <div class="publication-image-frame">
            <img src="${pub.image}" alt="${pub.title}" class="publication-image" />
          </div>
        </div>
        <div class="col-md-9 wow fadeInUp" data-wow-delay="0.1s">
          <div class="publication-content">
            <h4>${pub.highlight ? `<span class="highlight-text">${pub.title}</span>` : pub.title}</h4>
            <p class="authors">${this.formatAuthors(pub.authors)}</p>
            <p class="venue">${this.formatVenue(pub)}${this.renderLinks(pub)}</p>
            ${pub.award ? `<p class="publication-award">🏆 ${pub.award}</p>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Highlight "Jiho Choi" in the author list.
   */
  formatAuthors(authors) {
    return authors
      .map(author => author.replace('Jiho Choi', '<u>Jiho Choi</u>'))
      .join(', ');
  }

  /**
   * "<b>VENUE YEAR</b>" — venue_detail joins the bold part ("Findings"),
   * unless parenthesized ("(SCIE)"), which stays plain after it.
   */
  formatVenue(pub) {
    let venue = `<b>${pub.venue} ${pub.year}</b>`;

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

  renderLinks(pub) {
    let links = '';

    if (pub.pdf_url) {
      links += `
        <a class="btn btn-warning btn-sm" target="_blank" href="${pub.pdf_url}">
          <i class="fa-regular fa-file-lines"></i>
        </a>
      `;
    }

    if (pub.code_url) {
      const repo = (pub.code_url.match(/github\.com\/([^\/]+\/[^\/]+)/) || [])[1] || '';
      links += `
        <a class="btn btn-warning btn-sm" target="_blank" href="${pub.code_url}">
          <i class="fa-brands fa-github"></i>
        </a>
        <a class="pub-stars" target="_blank" href="${pub.code_url}">
          <img src="https://img.shields.io/github/stars/${repo}?style=social&amp;label=Stars&amp;cacheSeconds=43200" alt="">
        </a>
      `;
    }

    return links;
  }

  initializeFilter() {
    const filterButtons = document.querySelectorAll('.btn-pub-filter');

    filterButtons.forEach(btn => {
      btn.addEventListener('click', event => {
        filterButtons.forEach(other => {
          other.classList.remove('active', 'btn-primary');
          other.classList.add('btn-default');
        });
        event.target.classList.add('active', 'btn-primary');
        event.target.classList.remove('btn-default');

        this.applyFilter(event.target.dataset.filter);
      });
    });
  }

  applyFilter(mode) {
    document.querySelectorAll('#publications .publication-row').forEach(row => {
      row.style.display =
        mode === 'selected' && !row.classList.contains('selected') ? 'none' : '';
    });
  }

  showError() {
    this.container.innerHTML = `
      <div class="row">
        <div class="col-md-12">
          <p class="text-danger">Publications 데이터를 불러오는데 실패했습니다. 페이지를 새로고침해 주세요.</p>
        </div>
      </div>
    `;
  }
}

window.publicationsRenderer = new PublicationsRenderer();
