package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;

public class FrequentIngredient {

    @SerializedName("ingredient")
    private String ingredient;

    @SerializedName("count")
    private int count;

    public String getIngredient() {
        return ingredient;
    }

    public int getCount() {
        return count;
    }
}
