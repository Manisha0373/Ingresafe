package com.example.ingresafe.network.model;

public class LoginResponse {
    private boolean status;
    private String access_token;

    public boolean isStatus() {
        return status;
    }

    public String getAccessToken() {
        return access_token;
    }
}
