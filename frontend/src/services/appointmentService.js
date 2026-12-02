import api from './api.js';
import { API_ENDPOINTS } from '../utils/constants.js';

export const appointmentService = {
  async getMyAppointments() {
    const response = await api.get(API_ENDPOINTS.APPOINTMENTS_MY);
    return Array.isArray(response?.data) ? response.data : [];
  },

  async getAppointmentById(id) {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS}/${id}`);
    return response?.data || null;
  },

  async createAppointment(formData) {
    const payload = {
      doctorId: Number(formData.doctorId),
      appointmentDate: formData.appointmentDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      reason: formData.reason.trim(),
    };
    const response = await api.post(API_ENDPOINTS.APPOINTMENTS, payload);
    return response?.data || null;
  },

  async updateAppointment(id, formData) {
    const payload = {
      appointmentDate: formData.appointmentDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      reason: formData.reason.trim(),
      notes: formData.notes ? formData.notes.trim() : '',
    };
    const response = await api.put(`${API_ENDPOINTS.APPOINTMENTS}/${id}`, payload);
    return response?.data || null;
  },

  async cancelAppointment(id) {
    const response = await api.patch(`${API_ENDPOINTS.APPOINTMENTS}/${id}/cancel`);
    return response?.data || null;
  },
};
