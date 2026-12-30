export type RiskCategory = 'Safe' | 'Moderate' | 'Dangerous' | string;

export interface ApiStatusResponse {
  status: boolean;
  message: string;
}

// ---------- AUTH ----------
export interface CreateAccountRequest {
  full_name: string;
  email: string;
  password: string;
  pregnancy_week?: number | null;
}

export interface CreateAccountResponse extends ApiStatusResponse {
  user_id?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse extends ApiStatusResponse {
  access_token?: string;
  user_id?: number;
  full_name?: string;
  pregnancy_week?: number | null;
}

export interface ResetPasswordRequest {
  email: string;
  password: string;
}

// ---------- PROFILE ----------
export interface ProfileResponse extends ApiStatusResponse {
  full_name: string;
  email: string;
  pregnancy_week: number | null;
  allergies: string | null;
  profile_pic: string | null;
}

// ---------- INGREDIENT ANALYSIS ----------
export interface IngredientResult {
  ingredient: string;
  category: RiskCategory;
}

export interface AnalyzeIngredientsRequest {
  ingredients_text: string;
}

export interface AnalyzeIngredientsResponse {
  status: boolean;
  message?: string;
  safe_count: number;
  moderate_count: number;
  dangerous_count: number;
  ingredients: IngredientResult[];
  product_name?: string | null;
  ingredients_text?: string;
}

// ---------- SCANS & HISTORY ----------
export interface SaveScanRequest {
  product_name: string;
  ingredients_text: string;
  safe_count: number;
  moderate_count: number;
  dangerous_count: number;
}

export interface SaveScanResponse extends ApiStatusResponse {
  scan_id?: number;
  ingredient_count?: number;
}

export interface ScanHistoryItem {
  scan_id: number;
  product_name: string | null;
  ingredient_count: number;
  scan_date: string;
}

export interface ScanHistoryResponse {
  status: boolean;
  total_scans: number;
  scans: ScanHistoryItem[];
  message?: string;
}

export interface ScanDetailResponse {
  status: boolean;
  product_name: string | null;
  ingredients_text: string;
  safe_count: number;
  moderate_count: number;
  dangerous_count: number;
  message?: string;
}

// ---------- MONTHLY REPORT ----------
export interface FrequentIngredient {
  ingredient: string;
  count: number;
}

export interface MonthlyReportResponse {
  status: boolean;
  month: string;
  total_scans: number;
  total_ingredients: number;
  risk_distribution: {
    safe: number;
    moderate: number;
    dangerous: number;
  };
  most_frequent_ingredients: FrequentIngredient[];
  message?: string;
}

// ---------- INGREDIENT DETAILS / ML / ALTERNATIVES ----------
export interface IngredientDetailsResponse {
  status: boolean;
  ingredient?: string;
  category?: string;
  description?: string;
  impact?: string;
  message?: string;
}

export interface HiddenIngredientApiResponse {
  status: boolean;
  ingredient?: string;
  hidden_as?: string;
  why_hidden?: string;
  risk?: string;
  message?: string;
}

export interface IngredientImpactResponse {
  status: boolean;
  ingredient?: string;
  risk_level?: string;
  impact?: string;
  advice?: string;
  message?: string;
}

export interface SaferAlternativeItem {
  alternative: string;
  reason: string;
}

export interface SaferAlternativesResponse {
  status: boolean;
  ingredient?: string;
  alternatives?: SaferAlternativeItem[];
  message?: string;
}

export interface MlRiskPredictionResponse {
  status: boolean;
  ingredient?: string;
  risk_level?: string;
  message?: string;
}
