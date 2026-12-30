package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class MonthlyReportResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("month")
    private String month;

    @SerializedName("total_scans")
    private int totalScans;

    @SerializedName("total_ingredients")
    private int totalIngredients;

    @SerializedName("risk_distribution")
    private RiskDistribution riskDistribution;

    @SerializedName("most_frequent_ingredients")
    private List<FrequentIngredient> mostFrequentIngredients;

    // ✅ GETTERS (VERY IMPORTANT)

    public boolean isStatus() {
        return status;
    }

    public String getMonth() {
        return month;
    }

    public int getTotalScans() {
        return totalScans;
    }

    public int getTotalIngredients() {
        return totalIngredients;
    }

    public RiskDistribution getRiskDistribution() {
        return riskDistribution;
    }

    public List<FrequentIngredient> getMostFrequentIngredients() {
        return mostFrequentIngredients;
    }
}
