import api from './api.js';
import { API_ENDPOINTS } from '../utils/constants.js';

export const symptomAssessmentService = {
  async createAssessment(formData) {
    const payload = {
      primarySymptom: formData.primarySymptom.trim(),
      symptomsDescription: formData.symptomsDescription.trim(),
      selectedSymptoms: Array.isArray(formData.selectedSymptoms) ? formData.selectedSymptoms : [],
      duration: formData.duration,
      severity: formData.severity,
      hasCrushingChestPainOrPressure: formData.hasCrushingChestPainOrPressure,
      hasSevereShortnessOfBreath: formData.hasSevereShortnessOfBreath,
      hasSuddenWeaknessOrNumbnessOrFacialDroopOrSpeechDifficulty:
        formData.hasSuddenWeaknessOrNumbnessOrFacialDroopOrSpeechDifficulty,
      hasSevereUncontrolledBleeding: formData.hasSevereUncontrolledBleeding,
      hasSuddenLossOfConsciousness: formData.hasSuddenLossOfConsciousness,
    };
    const response = await api.post(API_ENDPOINTS.SYMPTOM_ASSESSMENTS, payload);
    return response?.data || null;
  },

  async getMyAssessments() {
    const response = await api.get(API_ENDPOINTS.SYMPTOM_ASSESSMENTS_MY);
    return Array.isArray(response?.data) ? response.data : [];
  },

  async getAssessmentById(id) {
    const response = await api.get(`${API_ENDPOINTS.SYMPTOM_ASSESSMENTS}/${id}`);
    return response?.data || null;
  },
};
