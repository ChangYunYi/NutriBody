/**
 * 외부 학술 데이터 소스 링크 빌더
 * 영양소/질환 데이터에서 약학정보원, PubMed, NIH ODS 등 외부 사이트로 이동하는 URL을 생성
 *
 * 사용법:
 *   import { buildLinks } from './utils/linkBuilder.js';
 *   const links = buildLinks('vitD', referencesData);
 *   // links.healthKr → 약학정보원 검색 URL
 *   // links.pubmed  → PubMed 검색 URL 목록
 *   // links.nihOds  → NIH ODS 팩트시트 URL
 *   // links.examine → Examine.com URL
 *   // links.studies → 관련 랜드마크 연구 목록
 */

/**
 * 영양소 ID를 기반으로 모든 외부 참조 링크를 생성
 * @param {string} nutrientId - 영양소 ID (예: 'vitD', 'magnesium', 'omega3')
 * @param {object} references - references.json 데이터 객체
 * @returns {object} 외부 링크 모음
 */
export function buildLinks(nutrientId, references) {
  const queries = references.search_queries?.nutrients?.[nutrientId];
  if (!queries) return null;

  const links = {
    nutrientId,
    healthKr: [],
    pubmed: [],
    nihOds: null,
    examine: null,
    lpi: null,
    mfds: null,
    studies: [],
  };

  // 약학정보원 검색 링크
  if (queries.health_kr_keywords) {
    links.healthKr = queries.health_kr_keywords.map((keyword) => ({
      label: keyword,
      url: `https://www.health.kr/searchDrug/search_drug.asp?drug_name=${encodeURIComponent(keyword)}`,
    }));
  }

  // PubMed 검색 링크
  if (queries.pubmed_queries) {
    links.pubmed = queries.pubmed_queries.map((query) => ({
      label: query,
      url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(query)}`,
    }));
  }

  // NIH ODS 팩트시트
  if (queries.nih_ods_slug) {
    links.nihOds = {
      label: `NIH ODS: ${queries.nih_ods_slug}`,
      url: `https://ods.od.nih.gov/factsheets/${queries.nih_ods_slug}-HealthProfessional/`,
    };
  }

  // Examine.com
  if (queries.examine_slug) {
    links.examine = {
      label: `Examine: ${queries.examine_slug}`,
      url: `https://examine.com/supplements/${queries.examine_slug}/`,
    };
  }

  // Linus Pauling Institute
  if (queries.lpi_path) {
    links.lpi = {
      label: `LPI: ${queries.lpi_path}`,
      url: `https://lpi.oregonstate.edu/mic/${queries.lpi_path}`,
    };
  }

  // 식약처 건강기능식품 DB
  links.mfds = {
    label: '식약처 건강기능식품 DB',
    url: 'https://www.foodsafetykorea.go.kr/portal/healthyfoodlife/searchHomeHF.do',
  };

  // 관련 랜드마크 연구
  if (references.landmark_studies?.studies) {
    links.studies = references.landmark_studies.studies
      .filter((s) => s.related_nutrients?.includes(nutrientId))
      .map((study) => ({
        id: study.id,
        title: study.title,
        journal: study.journal,
        year: study.year,
        summary: study.summary,
        url: `https://pubmed.ncbi.nlm.nih.gov/${study.pmid}/`,
        pmid: study.pmid,
      }));
  }

  return links;
}

/**
 * 질환/증상 ID를 기반으로 관련 PubMed 검색 링크 생성
 * @param {string} conditionId - 질환 ID (예: 'fatigue', 'insomnia')
 * @param {object} conditionsData - conditions.json 데이터 객체
 * @param {object} references - references.json 데이터 객체
 * @returns {object} 질환 관련 외부 링크
 */
export function buildConditionLinks(conditionId, conditionsData, references) {
  const links = {
    conditionId,
    pubmedSearches: [],
    relatedStudies: [],
    cochrane: null,
  };

  // 질환별 PubMed 검색
  const pubmedQueries = conditionsData.condition_pubmed_queries?.[conditionId];
  if (pubmedQueries) {
    links.pubmedSearches = pubmedQueries.map((query) => ({
      label: query,
      url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(query)}`,
    }));
  }

  // Cochrane 검색
  links.cochrane = {
    label: `Cochrane: ${conditionId}`,
    url: `https://www.cochranelibrary.com/search?searchBy=6&searchText=${encodeURIComponent(conditionId)}&searchType=basic`,
  };

  // 관련 랜드마크 연구
  if (references.landmark_studies?.studies) {
    links.relatedStudies = references.landmark_studies.studies
      .filter((s) => s.related_conditions?.includes(conditionId))
      .map((study) => ({
        id: study.id,
        title: study.title,
        journal: study.journal,
        year: study.year,
        summary: study.summary,
        url: `https://pubmed.ncbi.nlm.nih.gov/${study.pmid}/`,
        pmid: study.pmid,
      }));
  }

  return links;
}

/**
 * 학회약 제품의 성분에서 관련 학술 링크를 생성
 * @param {string} ingredientName - 성분명 (예: '벤포티아민', '실리마린')
 * @param {object} brandsData - academic_brands.json 데이터 객체
 * @param {object} references - references.json 데이터 객체
 * @returns {object|null} 성분 관련 외부 링크
 */
export function buildIngredientLinks(ingredientName, brandsData, references) {
  const mapping = brandsData.product_ingredient_to_references;
  if (!mapping) return null;

  const nutrientId = mapping[ingredientName];
  if (!nutrientId) {
    // 매핑이 없으면 약학정보원 직접 검색 링크만 반환
    return {
      ingredientName,
      healthKr: {
        label: `약학정보원: ${ingredientName}`,
        url: `https://www.health.kr/searchDrug/search_drug.asp?drug_name=${encodeURIComponent(ingredientName)}`,
      },
      pubmed: {
        label: `PubMed: ${ingredientName}`,
        url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(ingredientName)}`,
      },
    };
  }

  // nutrientId가 있으면 전체 링크 빌드
  return {
    ingredientName,
    nutrientId,
    ...buildLinks(nutrientId, references),
  };
}

/**
 * PubMed PMID로 직접 논문 URL 생성
 * @param {string} pmid - PubMed ID
 * @returns {string} PubMed 논문 URL
 */
export function pubmedUrl(pmid) {
  return `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;
}

/**
 * 약학정보원 성분 검색 URL 생성
 * @param {string} keyword - 검색 키워드 (한글 또는 영문 성분명)
 * @returns {string} 약학정보원 검색 URL
 */
export function healthKrSearchUrl(keyword) {
  return `https://www.health.kr/searchDrug/search_drug.asp?drug_name=${encodeURIComponent(keyword)}`;
}

/**
 * 약학정보원 상호작용 체크 URL
 * @returns {string} 약학정보원 상호작용 체크 페이지 URL
 */
export function healthKrInteractionUrl() {
  return 'https://www.health.kr/interaction/';
}

/**
 * 모든 외부 소스 목록 반환 (UI에서 소스 목록 표시용)
 * @param {object} references - references.json 데이터
 * @returns {Array} 외부 소스 정보 배열
 */
export function getExternalSources(references) {
  const sources = references.external_sources;
  return Object.entries(sources).map(([key, source]) => ({
    id: key,
    name: source.name,
    baseUrl: source.base_url,
    description: source.description,
    searchTip: source.search_tip || null,
  }));
}
