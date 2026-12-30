package com.example.ingresafe.network;

import com.example.ingresafe.network.model.*;

import com.example.ingresafe.network.model.IngredientRiskRequest;
import com.example.ingresafe.network.model.IngredientRiskResponse;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.*;

public interface ApiService {

    // =========================
    // AUTH
    // =========================
    @Headers("Content-Type: application/json")
    @POST("create-account/")
    Call<CreateAccountResponse> createAccount(
            @Body CreateAccountRequest body
    );

    @Headers("Content-Type: application/json")
    @POST("login/")
    Call<LoginResponse> login(
            @Body LoginRequest body
    );

    @Headers("Content-Type: application/json")
    @POST("reset-password/")
    Call<ResetPasswordResponse> resetPassword(
            @Body ResetPasswordRequest body
    );

    @POST("ml/predict-ingredient-risk/")
    Call<IngredientRiskResponse> predictIngredientRisk(
            @Body IngredientRiskRequest request
    );
    // =========================
    // PROFILE
    // =========================
    @GET("profile/")
    Call<ProfileResponse> getProfile(
            @Header("Authorization") String token
    );

    // ✅ UPDATED: MULTIPART PROFILE UPDATE (TEXT + IMAGE)
    @Multipart
    @POST("profile/update/")
    Call<UpdateProfileResponse> updateProfile(
            @Header("Authorization") String token,

            @Part("full_name") RequestBody fullName,
            @Part("pregnancy_week") RequestBody pregnancyWeek,
            @Part("allergies") RequestBody allergies,

            @Part MultipartBody.Part profilePic   // optional image
    );

    // =========================
    // SCANS
    // =========================
    @Headers("Content-Type: application/json")
    @POST("scan/save/")
    Call<SaveScanResponse> saveScan(
            @Header("Authorization") String token,
            @Body SaveScanRequest body
    );

    @GET("scan/history/")
    Call<ScanHistoryResponse> getScanHistory(
            @Header("Authorization") String token
    );

    // =========================
    // INGREDIENT ANALYSIS
    // =========================
    @Headers("Content-Type: application/json")
    @POST("ingredients/analyze/")
    Call<AnalyzeIngredientsResponse> analyzeIngredients(
            @Header("Authorization") String token,
            @Body AnalyzeIngredientsRequest body
    );

    @GET("ingredient/details/")
    Call<IngredientDetailsResponse> getIngredientDetails(
            @Header("Authorization") String token
    );

    @GET("ingredient/hidden/")
    Call<HiddenIngredientResponse> getHiddenIngredient(
            @Header("Authorization") String token
    );

    @GET("ingredient/alternatives/")
    Call<SaferAlternativesResponse> getSaferAlternatives(
            @Header("Authorization") String token
    );
    @DELETE("delete-scan/")
    Call<GenericResponse> deleteScan(
            @Header("Authorization") String token,
            @Query("scan_id") int scanId
    );

    @GET("scan/detail/")
    Call<ScanDetailResponse> getScanDetail(
            @Header("Authorization") String token,
            @Query("scan_id") int scanId
    );
    @GET("report/monthly/")
    Call<MonthlyReportResponse> getMonthlyReport(
            @Header("Authorization") String token,
            @Query("month") String month
    );


}
