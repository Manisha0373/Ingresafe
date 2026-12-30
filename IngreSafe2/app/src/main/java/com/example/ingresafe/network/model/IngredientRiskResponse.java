package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;

public class IngredientRiskResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("ingredient")
    private String ingredient;

    @SerializedName("risk_level")
    private String riskLevel;

    public boolean isStatus() {
        return status;
    }

    public String getIngredient() {
        return ingredient;
    }

    public String getRiskLevel() {
        return riskLevel;
    }
}
