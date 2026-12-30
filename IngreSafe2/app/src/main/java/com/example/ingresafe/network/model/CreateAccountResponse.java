package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;

public class CreateAccountResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("user_id")
    private Integer userId; // optional

    @SerializedName("pregnancy_week")
    private Integer pregnancyWeek; // 👈 Integer, not int

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public Integer getUserId() {
        return userId;
    }

    
}
