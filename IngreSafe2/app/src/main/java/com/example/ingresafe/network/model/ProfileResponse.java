package com.example.ingresafe.network.model;

import com.google.gson.annotations.SerializedName;

public class ProfileResponse {

    @SerializedName("full_name")
    private String fullName;

    @SerializedName("email")
    private String email;

    @SerializedName("pregnancy_week")
    private int pregnancyWeek;

    @SerializedName("allergies")
    private String allergies; // Assuming backend sends this key

    @SerializedName("profile_pic")
    private String profilePic; // Assuming backend sends this key

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public int getPregnancyWeek() {
        return pregnancyWeek;
    }

    public String getAllergies() {
        return allergies;
    }

    public String getProfilePic() {
        return profilePic;
    }
}
