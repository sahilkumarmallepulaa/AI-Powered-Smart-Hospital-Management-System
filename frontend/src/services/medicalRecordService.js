import api from './api.js';
import { API_ENDPOINTS } from '../utils/constants.js';

export const medicalRecordService = {
  async getMyMedicalRecords() {
    const response = await api.get(API_ENDPOINTS.MEDICAL_RECORDS_MY);
    return Array.isArray(response?.data) ? response.data : [];
  },

  async getMedicalRecordById(id) {
    const response = await api.get(`${API_ENDPOINTS.MEDICAL_RECORDS}/${id}`);
    return response?.data || null;
  },
};
