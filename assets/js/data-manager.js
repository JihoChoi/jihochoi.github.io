/**
 * Data Manager for Jiho Choi's Personal Website
 * Provides functions to load and manage JSON data
 */

class DataManager {
  constructor() {
    this.cache = {
      publications: null
    };
    this.loadPromises = {};
  }

  /**
   * Load JSON data with caching
   */
  async loadData(type) {
    if (this.cache[type]) {
      return this.cache[type];
    }

    if (this.loadPromises[type]) {
      return this.loadPromises[type];
    }

    this.loadPromises[type] = this.fetchData(type);
    try {
      this.cache[type] = await this.loadPromises[type];
      return this.cache[type];
    } catch (error) {
      delete this.loadPromises[type];
      throw error;
    }
  }

  /**
   * Fetch data from JSON files
   */
  async fetchData(type) {
    try {
      const response = await fetch(`data/${type}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load ${type} data: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error loading ${type} data:`, error);
      return this.getFallbackData(type);
    }
  }

  /**
   * Fallback data in case JSON files can't be loaded
   */
  getFallbackData(type) {
    if (type === 'publications') {
      return {
        publications: []
      };
    }
    return {};
  }

  /**
   * Get publications with filtering and sorting
   */
  async getPublications(options = {}) {
    const data = await this.loadData('publications');
    let publications = [...data.publications];

    // Filter by year
    if (options.year) {
      publications = publications.filter(pub => pub.year === options.year);
    }

    // Filter by type (conference/journal/preprint)
    if (options.type) {
      publications = publications.filter(pub => pub.type === options.type);
    }

    // Filter by selected
    if (options.selected !== undefined) {
      publications = publications.filter(pub => pub.selected === options.selected);
    }

    // Sort publications: preprints first (by month desc), then by year (newest first)
    publications.sort((a, b) => {
      // If one is preprint and other is not, preprint comes first
      if (a.type === 'preprint' && b.type !== 'preprint') return -1;
      if (a.type !== 'preprint' && b.type === 'preprint') return 1;

      // Both preprints: sort by year then month (newest first)
      if (a.type === 'preprint' && b.type === 'preprint') {
        if (a.year !== b.year) return b.year - a.year;
        return (b.month || 0) - (a.month || 0);
      }

      // Both not preprints: sort by year (newest first)
      return b.year - a.year;
    });

    // Limit results
    if (options.limit) {
      publications = publications.slice(0, options.limit);
    }

    return publications;
  }

  /**
   * Get unique years from publications
   */
  async getPublicationYears() {
    const data = await this.loadData('publications');
    const allYears = [...new Set(data.publications.map(pub => pub.year))];
    return allYears.sort((a, b) => b - a);
  }

  /**
   * Search publications by query
   */
  async searchPublications(query) {
    const data = await this.loadData('publications');
    const searchTerm = query.toLowerCase();

    return data.publications.filter(pub =>
      pub.title.toLowerCase().includes(searchTerm) ||
      pub.authors.some(author => author.toLowerCase().includes(searchTerm)) ||
      pub.venue.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Get publications grouped by type
   */
  async getPublicationsGrouped() {
    const data = await this.loadData('publications');
    const publications = [...data.publications];

    const preprints = publications.filter(pub => pub.type === 'preprint')
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return (b.month || 0) - (a.month || 0);
      });

    const conferences = publications.filter(pub => pub.type === 'conference')
      .sort((a, b) => b.year - a.year);

    const journals = publications.filter(pub => pub.type === 'journal')
      .sort((a, b) => b.year - a.year);

    return { preprints, conferences, journals };
  }

  /**
   * Clear cache (useful for development)
   */
  clearCache() {
    this.cache = {
      publications: null
    };
    this.loadPromises = {};
  }
}

// Create global instance
window.dataManager = new DataManager();
