package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class AnalyzeIngredientsResponse implements Serializable {

    @SerializedName("status")
    private boolean status;

    @SerializedName("safe_count")
    private int safeCount;

    @SerializedName("moderate_count")
    private int moderateCount;

    @SerializedName("dangerous_count")
    private int dangerousCount;



    @SerializedName("ingredients")
    private List<IngredientResult> ingredients;

    public boolean isStatus() {
        return status;
    }

    public int getSafeCount() {
        return safeCount;
    }

    public int getModerateCount() {
        return moderateCount;
    }

    public int getDangerousCount() {
        return dangerousCount;
    }

    public List<IngredientResult> getIngredients() {
        return ingredients;
    }

    // ✅ Derived overall risk (backend doesn’t send this)
    public String getOverallRisk() {
        if (dangerousCount > 0) return "Dangerous";
        if (moderateCount > 0) return "Moderate";
        return "Safe";
    }
    public AnalyzeIngredientsResponse(
            boolean status,
            int safeCount,
            int moderateCount,
            int dangerousCount,
            List<IngredientResult> ingredients
    ) {
        this.status = status;
        this.safeCount = safeCount;
        this.moderateCount = moderateCount;
        this.dangerousCount = dangerousCount;
        this.ingredients = ingredients;
    }

}
