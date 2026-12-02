import api from './api.js';
import { API_ENDPOINTS } from '../utils/constants.js';

function buildPatientProfilePayload(formData) {
  return {
    dateOfBirth: formData.dateOfBirth,
    gender: formData.gender,
    bloodGroup: formData.bloodGroup || null,
    phoneNumber: formData.phoneNumber.trim(),
    address: formData.address.trim(),
    emergencyContactName: formData.emergencyContactName.trim(),
    emergencyContactPhone: formData.emergencyContactPhone.trim(),
  };
}

export const patientService = {
  async getMyProfile() {
    const response = await api.get(API_ENDPOINTS.PATIENT_ME);
    return response?.data || null;
  },

  async createMyProfile(formData) {
    // Server derives ownership strictly from authenticated JWT security context.
    const response = await api.post(API_ENDPOINTS.PATIENT_ME, buildPatientProfilePayload(formData));
    return response?.data || null;
  },

  async updateProfile(patientId, formData) {
    const response = await api.put(
      `${API_ENDPOINTS.PATIENTS}/${patientId}`,
      buildPatientProfilePayload(formData)
    );
    return response?.data || null;
  },
};
