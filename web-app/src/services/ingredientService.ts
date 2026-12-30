import { apiClient } from './apiClient';
import type {
  HiddenIngredientApiResponse,
  IngredientDetailsResponse,
  IngredientImpactResponse,
  MlRiskPredictionResponse,
  SaferAlternativesResponse,
} from '../types/api';

export const ingredientService = {
  async getDetails(ingredient: string): Promise<IngredientDetailsResponse> {
    const { data } = await apiClient.get<IngredientDetailsResponse>('ingredient/details/', {
      params: { ingredient },
    });
    return data;
  },

  async getHiddenInfo(ingredient: string): Promise<HiddenIngredientApiResponse> {
    const { data } = await apiClient.get<HiddenIngredientApiResponse>('ingredient/hidden/', {
      params: { ingredient },
    });
    return data;
  },

  async getImpact(ingredient: string): Promise<IngredientImpactResponse> {
    const { data } = await apiClient.get<IngredientImpactResponse>('ingredient/impact/', {
      params: { ingredient },
    });
    return data;
  },

  async getSaferAlternatives(ingredient: string): Promise<SaferAlternativesResponse> {
    const { data } = await apiClient.get<SaferAlternativesResponse>('ingredient/alternatives/', {
      params: { ingredient },
    });
    return data;
  },

  async predictRiskMl(ingredient: string): Promise<MlRiskPredictionResponse> {
    const { data } = await apiClient.post<MlRiskPredictionResponse>('ml/predict-ingredient-risk/', {
      ingredient,
    });
    return data;
  },
};
