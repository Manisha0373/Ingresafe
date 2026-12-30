package com.example.ingresafe.network.model;

public class UpdateProfileRequest {
    private final String username;
    private final int pregnancy_week;
    private final String known_allergies;

    public UpdateProfileRequest(String username, int pregnancy_week, String known_allergies) {
        this.username = username;
        this.pregnancy_week = pregnancy_week;
        this.known_allergies = known_allergies;
    }
}
