package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.AnalyzeIngredientsResponse;
import com.example.ingresafe.network.model.IngredientResult;
import com.example.ingresafe.network.model.SaveScanRequest;
import com.example.ingresafe.network.model.SaveScanResponse;
import com.example.ingresafe.network.model.ScanDetailResponse;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AnalysisResultsActivity extends AppCompatActivity {

    private AnalyzeIngredientsResponse analysisResponse;
    private boolean fromHistory = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_analysis_results);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }

        // 🔁 HISTORY FLOW
        int scanId = getIntent().getIntExtra("SCAN_ID", -1);
        if (scanId != -1) {
            fromHistory = true;
            loadFromHistory(scanId);
            return;
        }

        // 🔁 ANALYZE FLOW
        String json = getIntent().getStringExtra(
                ReviewIngredientsActivity.EXTRA_ANALYSIS_RESPONSE
        );

        if (json == null) {
            Toast.makeText(this, "No analysis data", Toast.LENGTH_LONG).show();
            finish();
            return;
        }

        analysisResponse = new com.google.gson.Gson()
                .fromJson(json, AnalyzeIngredientsResponse.class);

        if (analysisResponse == null || !analysisResponse.isStatus()) {
            Toast.makeText(this, "No analysis data", Toast.LENGTH_LONG).show();
            finish();
            return;
        }

        populateUi();
    }

    // =============================
    // LOAD FROM HISTORY (API)
    // =============================
    private void loadFromHistory(int scanId) {

        SharedPreferences sp =
                getSharedPreferences("IngreSafePrefs", MODE_PRIVATE);
        String token = sp.getString("ACCESS_TOKEN", "");

        if (token.isEmpty()) {
            Toast.makeText(this,
                    "Session expired. Please login again",
                    Toast.LENGTH_LONG).show();
            finish();
            return;
        }

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        apiService.getScanDetail("Bearer " + token, scanId)
                .enqueue(new Callback<ScanDetailResponse>() {
                    @Override
                    public void onResponse(
                            @NonNull Call<ScanDetailResponse> call,
                            @NonNull Response<ScanDetailResponse> response) {

                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()) {

                            analysisResponse =
                                    response.body().toAnalyzeResponse();
                            populateUi();

                        } else {
                            Toast.makeText(
                                    AnalysisResultsActivity.this,
                                    "Failed to load scan",
                                    Toast.LENGTH_LONG
                            ).show();
                            finish();
                        }
                    }

                    @Override
                    public void onFailure(
                            @NonNull Call<ScanDetailResponse> call,
                            @NonNull Throwable t) {

                        Toast.makeText(
                                AnalysisResultsActivity.this,
                                "Network error",
                                Toast.LENGTH_LONG
                        ).show();
                        finish();
                    }
                });
    }

    // =============================
    // UI POPULATION
    // =============================
    private void populateUi() {

        // 🔹 Overall Risk
        TextView overallRiskText = findViewById(R.id.overall_risk_text);
        ImageView overallRiskIcon = findViewById(R.id.overall_risk_icon);

        String risk = analysisResponse.getOverallRisk();
        overallRiskText.setText(risk);

        if ("Dangerous".equalsIgnoreCase(risk)) {
            overallRiskIcon.setImageResource(R.drawable.ic_ingredient_danger);
        } else if ("Moderate".equalsIgnoreCase(risk)) {
            overallRiskIcon.setImageResource(R.drawable.ic_ingredient_moderate);
        } else {
            overallRiskIcon.setImageResource(R.drawable.ic_ingredient_safe);
        }

        // 🔹 Counts
        ((TextView) findViewById(R.id.safe_count_text))
                .setText(String.valueOf(analysisResponse.getSafeCount()));
        ((TextView) findViewById(R.id.moderate_count_text))
                .setText(String.valueOf(analysisResponse.getModerateCount()));
        ((TextView) findViewById(R.id.dangerous_count_text))
                .setText(String.valueOf(analysisResponse.getDangerousCount()));

        int total = analysisResponse.getSafeCount()
                + analysisResponse.getModerateCount()
                + analysisResponse.getDangerousCount();

        ((TextView) findViewById(R.id.ingredients_detected_text))
                .setText("Ingredients Detected (" + total + ")");

        // 🔹 Ingredient List
        RecyclerView recyclerView =
                findViewById(R.id.ingredients_recycler_view);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        List<Ingredient> list = new ArrayList<>();

        for (IngredientResult r : analysisResponse.getIngredients()) {
            int icon;
            switch (r.getCategory().toLowerCase()) {
                case "dangerous":
                    icon = R.drawable.ic_ingredient_danger;
                    break;
                case "moderate":
                    icon = R.drawable.ic_ingredient_moderate;
                    break;
                default:
                    icon = R.drawable.ic_ingredient_safe;
            }

            list.add(new Ingredient(
                    r.getIngredient(),
                    r.getCategory() + " Risk",
                    icon
            ));
        }

        recyclerView.setAdapter(new IngredientAdapter(list));

        // 🔹 SAVE BUTTON
        Button saveBtn = findViewById(R.id.save_scan_button);

        if (fromHistory) {
            saveBtn.setEnabled(false);
            saveBtn.setAlpha(0.5f);
        } else {
            saveBtn.setOnClickListener(v -> saveScanToHistory());
        }

        // 🔹 SAFER ALTERNATIVES BUTTON
        Button saferAlternativesBtn = findViewById(R.id.see_safer_alternatives_button);
        saferAlternativesBtn.setOnClickListener(v -> {
            Intent intent = new Intent(AnalysisResultsActivity.this, SaferAlternativesActivity.class);
            startActivity(intent);
        });
    }

    // =============================
    // SAVE SCAN
    // =============================
    private void saveScanToHistory() {

        SharedPreferences sp =
                getSharedPreferences("IngreSafePrefs", MODE_PRIVATE);
        String token = sp.getString("ACCESS_TOKEN", "");

        if (token.isEmpty()) {
            Toast.makeText(this,
                    "Session expired. Please login again",
                    Toast.LENGTH_LONG).show();
            return;
        }

        StringBuilder sb = new StringBuilder();
        for (IngredientResult r : analysisResponse.getIngredients()) {
            if (r.getIngredient() != null) {
                sb.append(r.getIngredient()).append(",");
            }
        }

        String ingredientsText = sb.toString();
        if (ingredientsText.endsWith(",")) {
            ingredientsText =
                    ingredientsText.substring(0, ingredientsText.length() - 1);
        }

        SaveScanRequest request = new SaveScanRequest(
                "Scanned Product",
                ingredientsText,
                analysisResponse.getSafeCount(),
                analysisResponse.getModerateCount(),
                analysisResponse.getDangerousCount()
        );

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        apiService.saveScan("Bearer " + token, request)
                .enqueue(new Callback<SaveScanResponse>() {
                    @Override
                    public void onResponse(
                            @NonNull Call<SaveScanResponse> call,
                            @NonNull Response<SaveScanResponse> response) {

                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()) {

                            Toast.makeText(
                                    AnalysisResultsActivity.this,
                                    "Scan saved successfully",
                                    Toast.LENGTH_SHORT
                            ).show();
                            finish();
                        } else {
                            Toast.makeText(
                                    AnalysisResultsActivity.this,
                                    "Failed to save scan",
                                    Toast.LENGTH_LONG
                            ).show();
                        }
                    }

                    @Override
                    public void onFailure(
                            @NonNull Call<SaveScanResponse> call,
                            @NonNull Throwable t) {

                        Toast.makeText(
                                AnalysisResultsActivity.this,
                                "Network error",
                                Toast.LENGTH_LONG
                        ).show();
                    }
                });
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
