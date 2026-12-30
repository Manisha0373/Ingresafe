package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;
import java.io.Serializable;

public class IngredientResult implements Serializable {

    @SerializedName("ingredient")
    private String ingredient;

    @SerializedName("category")
    private String category;

    // ✅ EMPTY CONSTRUCTOR (MANDATORY for Gson)
    public IngredientResult() {
    }

    // ✅ REQUIRED for fromHistory()
    public IngredientResult(String ingredient, String category) {
        this.ingredient = ingredient;
        this.category = category;
    }

    public String getIngredient() {
        return ingredient;
    }

    public String getCategory() {
        return category;
    }
}
