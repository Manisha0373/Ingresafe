package com.example.ingresafe.network.model;

public class IngredientRiskRequest {

    private String ingredient;

    public IngredientRiskRequest(String ingredient) {
        this.ingredient = ingredient;
    }

    public String getIngredient() {
        return ingredient;
    }

    public void setIngredient(String ingredient) {
        this.ingredient = ingredient;
    }
}
