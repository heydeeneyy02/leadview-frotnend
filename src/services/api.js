const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

function buildApiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

function getAuthHeaders() {
  try {
    const raw = localStorage.getItem('leadfinder_auth_user');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed?.token) {
      return { Authorization: `Bearer ${parsed.token}` };
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

async function request(path, options = {}) {
  const url = buildApiUrl(path);
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error('Cannot reach Lead Finder backend. Make sure FastAPI is running on ' + API_BASE_URL);
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.detail) detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    } catch {
      // Ignore JSON parse errors on error responses
    }
    throw new Error(detail);
  }

  if (response.status === 204) return null;
  return response.json();
}

function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function normalizeLead(raw) {
  return {
    id: raw.id,
    googlePlaceId: raw.google_place_id,
    company: raw.company,
    category: raw.category,
    city: raw.city,
    area: raw.area || '',
    owner: raw.owner ?? null,
    phone: raw.phone || '',
    email: raw.email ?? null,
    emailSource: raw.email_source || (raw.email ? 'website' : 'not_found'),
    reviews: raw.reviews ?? 0,
    rating: raw.rating ?? 0,
    is24x7: Boolean(raw.is_24x7),
    website: raw.website ?? null,
    status: raw.status || 'New Lead',
    notes: raw.notes ?? '',
    score: raw.score ?? 0,
    lastSearchRunId: raw.last_search_run_id ?? null,
    createdAt: raw.created_at ?? null,
  };
}

export function normalizeSearchRun(raw) {
  return {
    id: raw.id,
    businessType: raw.business_type || 'All',
    cities: Array.isArray(raw.cities_json) ? raw.cities_json : [],
    reviewsRange: [
      raw.min_reviews ?? 0,
      raw.max_reviews && raw.max_reviews > 0 && raw.max_reviews < 300
        ? raw.max_reviews
        : 300,
    ],
    minRating: raw.min_rating ?? 0,
    websiteFilter: raw.website_filter || 'all',
    checked: raw.checked_count ?? 0,
    matched: raw.matched_count ?? 0,
    newCount: raw.new_count ?? 0,
    emailsFound: raw.emails_found_count ?? 0,
    total: raw.checked_count ?? 0,
    createdAt: raw.created_at ?? null,
    timestamp: formatRelativeTime(raw.created_at),
  };
}

export function normalizeSavedList(raw) {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description || '',
    leadIds: Array.isArray(raw.lead_ids) ? raw.lead_ids : [],
    createdAt: formatRelativeTime(raw.created_at),
  };
}

export function normalizeCsvExport(raw) {
  return {
    id: raw.id,
    filename: raw.filename,
    scope: raw.scope_label || 'All Leads',
    rowCount: raw.row_count ?? 0,
    exportedAt: formatRelativeTime(raw.created_at),
  };
}

function buildLeadQueryString(params = {}) {
  const query = new URLSearchParams();
  if (params.businessType && params.businessType !== 'All') {
    query.set('business_type', params.businessType);
  }
  if (Array.isArray(params.cities) && params.cities.length > 0) {
    query.set('cities', params.cities.join(','));
  }
  if (Array.isArray(params.reviewsRange)) {
    query.set('min_reviews', String(params.reviewsRange[0] ?? 0));
    const maxVal = params.reviewsRange[1];
    if (maxVal !== null && maxVal !== undefined && maxVal < 300) {
      query.set('max_reviews', String(maxVal));
    }
  }
  if (params.minRating && params.minRating > 0) {
    query.set('min_rating', String(params.minRating));
  }
  if (params.websiteFilter && params.websiteFilter !== 'all') {
    query.set('website_filter', params.websiteFilter);
  }
  if (params.emailFilter && params.emailFilter !== 'all') {
    query.set('email_filter', params.emailFilter);
  }
  if (params.status && params.status !== 'All') {
    query.set('status', params.status);
  }
  if (params.searchQuery && params.searchQuery.trim()) {
    query.set('q', params.searchQuery.trim());
  }
  const str = query.toString();
  return str ? `?${str}` : '';
}

/**
 * Client-side filter helper for instant live typing / filtering on loaded leads.
 */
export function filterLeadsByCriteria(leads, filters) {
  const {
    businessType = 'All',
    cities = [],
    reviewsRange = [0, 300],
    minRating = 0,
    websiteFilter = 'all',
    emailFilter = 'all',
    searchQuery = '',
  } = filters;

  const [minReviews, maxReviews] = reviewsRange;
  const query = searchQuery.trim().toLowerCase();

  return leads.filter((lead) => {
    if (businessType && businessType !== 'All' && lead.category !== businessType) {
      return false;
    }
    if (cities.length > 0) {
      const normalizedCities = cities.map((c) => c.toLowerCase());
      if (!normalizedCities.includes(lead.city.toLowerCase())) {
        return false;
      }
    }
    if (
      lead.reviews < minReviews ||
      (maxReviews !== null &&
        maxReviews !== undefined &&
        maxReviews < 300 &&
        lead.reviews > maxReviews)
    ) {
      return false;
    }
    if (minRating > 0 && lead.rating < minRating) {
      return false;
    }
    if (websiteFilter === 'no_website' && lead.website !== null) {
      return false;
    }
    if (websiteFilter === 'has_website' && lead.website === null) {
      return false;
    }
    if (emailFilter === 'has_email' && !lead.email) {
      return false;
    }
    if (emailFilter === 'missing_email' && Boolean(lead.email)) {
      return false;
    }
    if (query) {
      const searchable = [
        lead.company,
        lead.category,
        lead.city,
        lead.area,
        lead.owner || '',
        lead.phone || '',
        lead.email || '',
        lead.status,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export const api = {
  async runSearch(filters, { saveLeads = false } = {}) {
    const rawMax = filters.reviewsRange?.[1];
    const payload = {
      business_type: filters.businessType || 'All',
      cities: filters.cities || [],
      min_reviews: filters.reviewsRange?.[0] ?? 0,
      max_reviews:
        rawMax === null || rawMax === undefined || rawMax >= 300
          ? null
          : rawMax,
      min_rating: filters.minRating ?? 0,
      website_filter: filters.websiteFilter || 'all',
      save_leads: saveLeads,
    };
    const data = await request('/api/search-runs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      run: normalizeSearchRun(data),
      leads: (data.leads || []).map(normalizeLead),
      creditsLeft: data.credits_left,
    };
  },

  async getSearchHistory() {
    const data = await request('/api/search-runs');
    return (data || []).map(normalizeSearchRun);
  },

  async getSearchRunLeads(runId) {
    const data = await request(`/api/search-runs/${runId}`);
    return {
      run: normalizeSearchRun(data),
      leads: (data.leads || []).map(normalizeLead),
    };
  },

  async getLeads(params = {}) {
    const qs = buildLeadQueryString(params);
    const data = await request(`/api/leads${qs}`);
    return (data || []).map(normalizeLead);
  },

  async bulkImportLeads(leads = []) {
    const payload = {
      leads: leads.map((lead) => ({
        google_place_id: lead.googlePlaceId || `manual-${lead.company}-${lead.city}`,
        company: lead.company,
        category: lead.category,
        city: lead.city,
        area: lead.area || '',
        owner: lead.owner ?? null,
        phone: lead.phone || null,
        email: lead.email ?? null,
        email_source: lead.emailSource || (lead.email ? 'website' : 'not_found'),
        reviews: lead.reviews ?? 0,
        rating: lead.rating ?? 0,
        is_24x7: Boolean(lead.is24x7),
        website: lead.website ?? null,
        last_search_run_id: lead.lastSearchRunId ?? null,
      })),
    };
    const data = await request('/api/leads/bulk-import', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      importedCount: data.imported_count ?? 0,
      skippedCount: data.skipped_count ?? 0,
      leads: (data.leads || []).map(normalizeLead),
    };
  },

  async updateLead(id, payload) {
    const data = await request(`/api/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return normalizeLead(data);
  },

  async retryLeadEmail(id) {
    const data = await request(`/api/leads/${id}/retry-email`, {
      method: 'POST',
    });
    return normalizeLead(data);
  },

  async downloadLeadsCsv(params = {}) {
    const qs = buildLeadQueryString(params);
    const url = buildApiUrl(`/api/leads/export${qs}`);

    let response;
    try {
      response = await fetch(url, {
        headers: getAuthHeaders(),
      });
    } catch {
      throw new Error('Cannot reach Lead Finder backend to export CSV.');
    }

    if (!response.ok) {
      throw new Error(`CSV export failed (${response.status})`);
    }

    const disposition = response.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match ? match[1] : `leadfinder-export-${new Date().toISOString().slice(0, 10)}.csv`;

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);

    return filename;
  },

  async getExports() {
    const data = await request('/api/exports');
    return (data || []).map(normalizeCsvExport);
  },

  async getLists() {
    const data = await request('/api/lists');
    return (data || []).map(normalizeSavedList);
  },

  async createList(name, description = '') {
    const data = await request('/api/lists', {
      method: 'POST',
      body: JSON.stringify({ name, description: description || null }),
    });
    return normalizeSavedList(data);
  },

  async deleteList(listId) {
    return request(`/api/lists/${listId}`, { method: 'DELETE' });
  },

  async addLeadToList(listId, leadId) {
    const data = await request(`/api/lists/${listId}/items`, {
      method: 'POST',
      body: JSON.stringify({ lead_id: leadId }),
    });
    return normalizeSavedList(data);
  },

  async removeLeadFromList(listId, leadId) {
    return request(`/api/lists/${listId}/items/${leadId}`, {
      method: 'DELETE',
    });
  },

  async getSettings() {
    return request('/api/settings');
  },

  async updateSettings(payload) {
    return request('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async login(email, password) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(name, email, password) {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  async chatWithAssistant(message) {
    return request('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  async getAdminStats() {
    return request('/api/admin/stats');
  },

  async getAdminUsers(search = '') {
    const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return request(`/api/admin/users${qs}`);
  },

  async updateAdminUserCredits(userId, payload) {
    return request(`/api/admin/users/${userId}/credits`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async updateAdminUserPlan(userId, plan) {
    return request(`/api/admin/users/${userId}/plan`, {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    });
  },

  async updateAdminUserStatus(userId, isActive) {
    return request(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    });
  },

  async deleteAdminUser(userId) {
    return request(`/api/admin/users/${userId}`, {
      method: 'DELETE',
    });
  },

  async getAdminScans() {
    return request('/api/admin/scans');
  },
};
