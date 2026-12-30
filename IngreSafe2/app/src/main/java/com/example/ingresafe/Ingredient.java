package com.example.ingresafe;

public class Ingredient {
    private final String name;
    private final String riskLevel;
    private final int riskIconResId;

    public Ingredient(String name, String riskLevel, int riskIconResId) {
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
