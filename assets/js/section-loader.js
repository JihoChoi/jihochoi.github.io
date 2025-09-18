/**
 * 섹션 동적 로딩 스크립트
 * 각 섹션을 별도의 HTML 파일에서 로드합니다.
 */

class SectionLoader {
    constructor() {
        this.sections = [
            { id: 'home-section', file: 'sections/home.html' },
            { id: 'about-section', file: null }, // About 섹션은 비어있음
            { id: 'education-section', file: 'sections/education.html' },
            { id: 'experience-section', file: 'sections/experience.html' },
            { id: 'awards-section', file: 'sections/awards.html' },
            { id: 'research-section', file: 'sections/research.html' },
            { id: 'publications-section', file: 'sections/publications.html' }
        ];
        this.loadedSections = new Set();
    }

    /**
     * 모든 섹션을 로드합니다.
     */
    async loadAllSections() {
        try {
            // 병렬로 모든 섹션 로드
            const loadPromises = this.sections.map(section => this.loadSection(section));
            await Promise.all(loadPromises);
            
            // 모든 섹션이 로드된 후 초기화 작업 수행
            this.initializeAfterLoad();
            
            console.log('모든 섹션이 성공적으로 로드되었습니다.');
        } catch (error) {
            console.error('섹션 로딩 중 오류 발생:', error);
        }
    }

    /**
     * 개별 섹션을 로드합니다.
     */
    async loadSection(section) {
        if (!section.file) {
            // About 섹션처럼 파일이 없는 경우 스킵
            return;
        }

        try {
            const response = await fetch(section.file);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${section.file}`);
            }
            
            const html = await response.text();
            const container = document.getElementById(section.id);
            
            if (container) {
                container.innerHTML = html;
                this.loadedSections.add(section.id);
            } else {
                console.warn(`컨테이너를 찾을 수 없습니다: ${section.id}`);
            }
        } catch (error) {
            console.error(`섹션 로딩 실패 (${section.file}):`, error);
        }
    }

    /**
     * 모든 섹션이 로드된 후 초기화 작업을 수행합니다.
     */
    initializeAfterLoad() {
        // WOW.js 다시 초기화 (애니메이션 효과를 위해)
        if (typeof WOW !== 'undefined') {
            new WOW().init();
        }

        // Publications 필터 기능 다시 초기화
        this.initializePublicationsFilter();

        // 스무스 스크롤 네비게이션 다시 초기화
        if (typeof jQuery !== 'undefined' && jQuery.fn.singlePageNav) {
            const $ = jQuery;
            const navHeight = $('.navbar').outerHeight() || 70;
            // 중복 바인딩 방지: 기존 핸들러 비활성화 후 재초기화
            $('.navbar-nav a').off('click.singlePageNav');
            $(window).off('scroll.singlePageNav');

            $('.navbar-nav').singlePageNav({
                offset: navHeight,
                filter: ':not(.external)',
                speed: 500,
                currentClass: 'current',
                easing: 'swing',
                updateHash: true
            });
        }

        console.log('초기화 작업이 완료되었습니다.');
    }

    /**
     * Publications 필터 기능을 초기화합니다.
     */
    initializePublicationsFilter() {
        const $ = jQuery;
        if (!$ || !$('.btn-pub-filter').length) {
            return;
        }

        function applyPublicationFilter(mode) {
            const $rows = $('#publications .publication-row');
            if (mode === 'selected') {
                $rows.hide();
                $rows.filter('.selected').show();
            } else {
                $rows.show();
            }
        }

        // 기본: All 활성화
        applyPublicationFilter('all');

        // 버튼 클릭 이벤트 (이전 이벤트 리스너 제거 후 재등록)
        $('.btn-pub-filter').off('click.publicationFilter').on('click.publicationFilter', function() {
            const mode = $(this).data('filter');
            $('.btn-pub-filter').removeClass('active btn-primary').addClass('btn-default');
            $(this).addClass('active btn-primary').removeClass('btn-default');
            applyPublicationFilter(mode);
        });
    }

    /**
     * 특정 섹션만 다시 로드합니다.
     */
    async reloadSection(sectionId) {
        const section = this.sections.find(s => s.id === sectionId);
        if (section) {
            await this.loadSection(section);
            this.initializeAfterLoad();
        }
    }
}

// 전역 인스턴스 생성
window.sectionLoader = new SectionLoader();

// DOM이 준비되면 자동으로 섹션 로드 시작
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.sectionLoader.loadAllSections();
    });
} else {
    // 이미 로드된 경우 즉시 실행
    window.sectionLoader.loadAllSections();
}
