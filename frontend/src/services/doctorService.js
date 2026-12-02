import api from './api.js';
import { API_ENDPOINTS } from '../utils/constants.js';

export const doctorService = {
  async getActiveDoctors() {
    const response = await api.get(API_ENDPOINTS.DOCTORS);
    return Array.isArray(response?.data) ? response.data : [];
  },

  async getDoctorById(id) {
    const response = await api.get(`${API_ENDPOINTS.DOCTORS}/${id}`);
    return response?.data || null;
  },
};
