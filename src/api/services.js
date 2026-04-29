// src/api/services.js
// All API calls live here — import and use in components/pages

import api from './config';

// ── Notices ──────────────────────────────────────────
export const noticeService = {
  getAll:    ()       => api.get('/notices'),
  getById:   (id)     => api.get(`/notices/${id}`),
  create:    (data)   => api.post('/notices', data),
  update:    (id, data) => api.put(`/notices/${id}`, data),
  delete:    (id)     => api.delete(`/notices/${id}`),
};

// ── Universities ──────────────────────────────────────
export const universityService = {
  getAll:    ()       => api.get('/universities'),
  getById:   (id)     => api.get(`/universities/${id}`),
  search:    (query)  => api.get(`/universities/search?q=${query}`),
};

// ── Career ────────────────────────────────────────────
export const careerService = {
  getAll:    ()       => api.get('/careers'),
  getById:   (id)     => api.get(`/careers/${id}`),
};

// ── Question Bank ─────────────────────────────────────
export const questionService = {
  getAll:    (filters) => api.get('/questions', { params: filters }),
  getById:   (id)      => api.get(`/questions/${id}`),
  getBySubject: (subj) => api.get(`/questions?subject=${subj}`),
};

// ── Career Consultancy ────────────────────────────────
export const consultancyService = {
  submit:  (data) => api.post('/consultancy', data),
  getAll:  ()     => api.get('/consultancy'),
};
export const applicationService = {
  submit:    (data)   => api.post('/applications', data),
  getStatus: (id)     => api.get(`/applications/${id}/status`),
  getByUser: ()       => api.get('/applications/me'),
};
