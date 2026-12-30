package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;

public class CreateAccountRequest {

    @SerializedName("full_name")
    private String fullName;

    @SerializedName("email")
    private String email;

    @SerializedName("password")
    private String password;

    @SerializedName("pregnancy_week")
    private int pregnancyWeek;

    public CreateAccountRequest(String fullName, String email, String password, int pregnancyWeek) {
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.pregnancyWeek = pregnancyWeek;
    }
}
