package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.AnalyzeIngredientsRequest;
import com.example.ingresafe.network.model.AnalyzeIngredientsResponse;

import java.io.IOException;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ReviewIngredientsActivity extends AppCompatActivity {

    // ✅ SINGLE SOURCE OF TRUTH
    public static final String EXTRA_INGREDIENTS_TEXT =
            "com.example.ingresafe.EXTRA_INGREDIENTS_TEXT";

    public static final String EXTRA_ANALYSIS_RESPONSE =
            "com.example.ingresafe.EXTRA_ANALYSIS_RESPONSE";

    private static final String TAG = "ReviewIngredients";

    private EditText ingredientsInput;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_review_ingredients);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);

        ingredientsInput = findViewById(R.id.ingredients_input);
        Button analyzeButton = findViewById(R.id.analyze_button);

        // ✅ RECEIVE INGREDIENTS FROM SCAN / UPLOAD / MANUAL
        if (getIntent() != null && getIntent().hasExtra(EXTRA_INGREDIENTS_TEXT)) {
            ingredientsInput.setText(
                    getIntent().getStringExtra(EXTRA_INGREDIENTS_TEXT)
            );
        }

        analyzeButton.setOnClickListener(v -> analyzeIngredients());
    }

    private void analyzeIngredients() {

        String ingredientsText = ingredientsInput.getText().toString().trim();

        if (ingredientsText.isEmpty()) {
            Toast.makeText(this, "Ingredients cannot be empty", Toast.LENGTH_SHORT).show();
            return;
        }

        SharedPreferences sp = getSharedPreferences("IngreSafePrefs", MODE_PRIVATE);
        String token = sp.getString("ACCESS_TOKEN", "");

        if (token.isEmpty()) {
            Toast.makeText(this, "Session expired. Please login again.", Toast.LENGTH_LONG).show();
            return;
        }

        AnalyzeIngredientsRequest request =
                new AnalyzeIngredientsRequest(ingredientsText);

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        apiService.analyzeIngredients("Bearer " + token, request)
                .enqueue(new Callback<AnalyzeIngredientsResponse>() {

                    @Override
                    public void onResponse(
                            @NonNull Call<AnalyzeIngredientsResponse> call,
                            @NonNull Response<AnalyzeIngredientsResponse> response) {

                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()) {

                            // ✅ PASS JSON STRING
                            String json =
                                    new com.google.gson.Gson().toJson(response.body());

                            Intent intent = new Intent(
                                    ReviewIngredientsActivity.this,
                                    AnalysisResultsActivity.class
                            );
                            intent.putExtra(EXTRA_ANALYSIS_RESPONSE, json);
                            startActivity(intent);

                        } else {
                            Toast.makeText(
                                    ReviewIngredientsActivity.this,
                                    "No analysis data",
                                    Toast.LENGTH_LONG
                            ).show();
                        }
                    }


                    @Override
                    public void onFailure(
                            @NonNull Call<AnalyzeIngredientsResponse> call,
                            @NonNull Throwable t) {

                        Toast.makeText(
                                ReviewIngredientsActivity.this,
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
