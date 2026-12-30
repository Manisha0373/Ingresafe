package com.example.ingresafe;

public class HiddenIngredient {
    private final String name;
    private final String riskLevel;
    private final int riskIconResId;

    public HiddenIngredient(String name, String riskLevel, int riskIconResId) {
        this.name = name;
        this.riskLevel = riskLevel;
        this.riskIconResId = riskIconResId;
    }

    public String getName() {
        return name;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public int getRiskIconResId() {
        return riskIconResId;
    }
}
