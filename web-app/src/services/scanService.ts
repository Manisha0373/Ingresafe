import { apiClient } from './apiClient';
import type {
  AnalyzeIngredientsResponse,
  ApiStatusResponse,
  MonthlyReportResponse,
  SaveScanRequest,
  SaveScanResponse,
  ScanDetailResponse,
  ScanHistoryResponse,
} from '../types/api';

export const scanService = {
  async analyzeIngredients(ingredientsText: string): Promise<AnalyzeIngredientsResponse> {
    const { data } = await apiClient.post<AnalyzeIngredientsResponse>('ingredients/analyze/', {
      ingredients_text: ingredientsText,
    });
    return data;
  },

  async saveScan(payload: SaveScanRequest): Promise<SaveScanResponse> {
    const { data } = await apiClient.post<SaveScanResponse>('scan/save/', payload);
    return data;
  },

  async getHistory(): Promise<ScanHistoryResponse> {
    const { data } = await apiClient.get<ScanHistoryResponse>('scan/history/');
    return data;
  },

  async getScanDetail(scanId: number): Promise<ScanDetailResponse> {
    const { data } = await apiClient.get<ScanDetailResponse>('scan/detail/', {
      params: { scan_id: scanId },
    });
    return data;
  },

  async deleteScan(scanId: number): Promise<ApiStatusResponse> {
    const { data } = await apiClient.delete<ApiStatusResponse>('delete-scan/', {
      params: { scan_id: scanId },
    });
    return data;
  },

  async getMonthlyReport(month?: string): Promise<MonthlyReportResponse> {
    const { data } = await apiClient.get<MonthlyReportResponse>('report/monthly/', {
      params: month ? { month } : undefined,
    });
    return data;
  },
};
