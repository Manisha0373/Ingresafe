package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;

public class RiskDistribution {

    @SerializedName("safe")
    private int safe;

    @SerializedName("moderate")
    private int moderate;

    @SerializedName("dangerous")
    private int dangerous;

    // ✅ GETTERS (VERY IMPORTANT)
    public int getSafe() {
        return safe;
    }

    public int getModerate() {
        return moderate;
    }

    public int getDangerous() {
        return dangerous;
    }
}
