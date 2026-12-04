/**
 * Publications — fetches data/publications.json, renders the grouped list
 * into #publications-container, and drives the All / Selected filter and
 * the thumbnail hover zoom.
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
      this.initializeImageZoom();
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
        <div class="col-md-3 image-box">
          <div class="publication-image-frame">
            <img src="${pub.image}" alt="${pub.title}" class="publication-image" />
          </div>
        </div>
        <div class="col-md-9">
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
   * Preprints carry the month as in the CV: "arXiv 2026.11".
   */
  formatVenue(pub) {
    const date = pub.type === 'preprint' && pub.month
      ? `${pub.year}.${String(pub.month).padStart(2, '0')}`
      : pub.year;
    let venue = `<b>${pub.venue} ${date}</b>`;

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

  /**
   * Hover zoom: after a short hover, an enlarged copy of the thumbnail grows
   * out of it — at the figure's own aspect ratio, kept inside the viewport.
   * Mouse / pen only; touch has no hover, so thumbnails stay as they are.
   */
  initializeImageZoom() {
    this.container.querySelectorAll('.publication-image-frame').forEach(frame => {
      const schedule = event => {
        if (event.pointerType === 'touch' || this.zoom || this.zoomTimer) return;
        this.zoomTimer = setTimeout(() => this.openZoom(frame), 150);
      };
      frame.addEventListener('pointerenter', schedule);
      frame.addEventListener('pointermove', schedule); // reopen after a scroll closed it
      frame.addEventListener('pointerleave', () => this.closeZoom());
    });

    // The preview is position: fixed — close it rather than let it drift off its thumbnail
    window.addEventListener('scroll', () => this.closeZoom(), { passive: true });
    window.addEventListener('resize', () => this.closeZoom());
  }

  openZoom(frame) {
    this.zoomTimer = null;
    const thumb = frame.querySelector('.publication-image');
    if (!thumb.naturalWidth) return; // not loaded yet
    const { naturalWidth, naturalHeight } = thumb;

    const zoom = document.createElement('div');
    zoom.className = 'pub-zoom';
    zoom.setAttribute('aria-hidden', 'true');
    zoom.innerHTML = `<img src="${thumb.src}" alt="">`;
    document.body.appendChild(zoom);

    // Figure size: natural, but at most MAX_W wide, and small enough that the
    // card (figure + padding) fits the viewport with a gutter, below the navbar.
    // Sized from the loaded thumbnail, so layout never waits on the copy.
    const GAP = 16;
    const MAX_W = 800;
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    const nav = document.querySelector('.navbar');
    const minTop = (nav ? nav.getBoundingClientRect().bottom : 0) + GAP;
    const pad = parseFloat(getComputedStyle(zoom).paddingLeft);
    const fit = Math.min(1, MAX_W / naturalWidth,
      (vw - 2 * (GAP + pad)) / naturalWidth,
      (vh - minTop - GAP - 2 * pad) / naturalHeight);
    const width = naturalWidth * fit;
    const height = naturalHeight * fit;
    Object.assign(zoom.firstElementChild.style, { width: `${width}px`, height: `${height}px` });

    // Card position: left edge on the thumbnail's, vertically centred on it
    const cardWidth = width + 2 * pad;
    const cardHeight = height + 2 * pad;
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
    const anchor = frame.getBoundingClientRect();
    const left = clamp(anchor.left, GAP, vw - GAP - cardWidth);
    const top = clamp(anchor.top + (anchor.height - cardHeight) / 2, minTop, vh - GAP - cardHeight);

    // Start state: scaled down so its figure sits exactly on the thumbnail's
    const from = this.containedRect(thumb);
    const scale = from.width / width;
    const dx = from.left - left - pad * scale;
    const dy = from.top - top - pad * scale;

    zoom.style.left = `${left}px`;
    zoom.style.top = `${top}px`;
    zoom.style.setProperty('--zoom-from', `translate(${dx}px, ${dy}px) scale(${scale})`);
    zoom.getBoundingClientRect(); // commit the start state so .is-open transitions from it
    zoom.classList.add('is-open');
    this.zoom = zoom;
  }

  closeZoom() {
    clearTimeout(this.zoomTimer);
    this.zoomTimer = null;
    const zoom = this.zoom;
    if (!zoom) return;
    this.zoom = null;
    zoom.classList.replace('is-open', 'is-closing');
    setTimeout(() => zoom.remove(), 300); // outlasts the closing transition
  }

  /**
   * Viewport rect of the picture an object-fit: contain <img> actually paints.
   */
  containedRect(img) {
    const box = img.getBoundingClientRect();
    const fit = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const width = img.naturalWidth * fit;
    const height = img.naturalHeight * fit;
    return {
      left: box.left + (box.width - width) / 2,
      top: box.top + (box.height - height) / 2,
      width
    };
  }

  showError() {
    this.container.innerHTML = `
      <div class="row">
        <div class="col-md-12">
          <p class="text-danger">Failed to load publications. Please refresh the page.</p>
        </div>
      </div>
    `;
  }
}

window.publicationsRenderer = new PublicationsRenderer();
