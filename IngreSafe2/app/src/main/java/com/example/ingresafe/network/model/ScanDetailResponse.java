package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;
import java.util.ArrayList;
import java.util.List;

public class ScanDetailResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("product_name")
    private String productName;

    @SerializedName("ingredients_text")
    private String ingredientsText;

    @SerializedName("safe_count")
    private int safeCount;

    @SerializedName("moderate_count")
    private int moderateCount;

    @SerializedName("dangerous_count")
    private int dangerousCount;

    public boolean isStatus() {
        return status;
    }

    // 🔥 VERY IMPORTANT METHOD (FIX)
    public AnalyzeIngredientsResponse toAnalyzeResponse() {

        List<IngredientResult> ingredientResults = new ArrayList<>();

        if (ingredientsText != null) {
            String[] ingredients = ingredientsText.split(",");
            for (String ingredient : ingredients) {
                ingredient = ingredient.trim().toLowerCase();

                String category;
                if (dangerousCount > 0 && ingredient.contains("sugar")) {
                    category = "Dangerous";
                } else if (moderateCount > 0) {
                    category = "Moderate";
                } else {
                    category = "Safe";
                }

                ingredientResults.add(
                        new IngredientResult(ingredient, category)
                );
            }
        }

        return new AnalyzeIngredientsResponse(
                true,
                safeCount,
                moderateCount,
                dangerousCount,
                ingredientResults
        );
    }
}
