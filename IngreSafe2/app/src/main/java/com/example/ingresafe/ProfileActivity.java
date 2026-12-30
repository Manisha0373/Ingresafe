package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Log;
import com.example.ingresafe.FileUtils;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

import com.bumptech.glide.Glide;
import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.ProfileResponse;
import com.example.ingresafe.network.model.UpdateProfileResponse;

import java.io.File;

import de.hdodenhof.circleimageview.CircleImageView;
import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileActivity extends AppCompatActivity {

    private static final int PICK_IMAGE_REQUEST = 1;

    // 🔐 SharedPreferences
    private static final String PREF_NAME = "IngreSafePrefs";
    private static final String KEY_TOKEN = "ACCESS_TOKEN";

    // UI
    private CircleImageView profileImage;
    private EditText etFullName, etEmail, etPregnancyWeek, etAllergies;
    private Button saveChangesButton;

    // Image URI for upload
    private Uri selectedImageUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        // Toolbar
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }

        // Bind UI
        profileImage = findViewById(R.id.profile_image);
        ImageView changePhotoIcon = findViewById(R.id.change_photo_icon);
        saveChangesButton = findViewById(R.id.save_changes_button);

        etFullName = findViewById(R.id.et_full_name);
        etEmail = findViewById(R.id.et_email);
        etPregnancyWeek = findViewById(R.id.et_pregnancy_week);
        etAllergies = findViewById(R.id.et_allergies);

        // Email should never be editable
        etEmail.setEnabled(false);

        // Listeners
        changePhotoIcon.setOnClickListener(v -> openGallery());
        saveChangesButton.setOnClickListener(v -> updateProfile());

        // Load profile from backend
        fetchProfile();
    }

    // ==============================
    // FETCH PROFILE (GET)
    // ==============================
    private void fetchProfile() {

        SharedPreferences sp = getSharedPreferences(PREF_NAME, MODE_PRIVATE);
        String token = sp.getString(KEY_TOKEN, "");

        if (token == null || token.isEmpty()) {
            Toast.makeText(this,
                    "Session expired. Please login again.",
                    Toast.LENGTH_LONG).show();
            return;
        }

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        apiService.getProfile("Bearer " + token)
                .enqueue(new Callback<ProfileResponse>() {
                    @Override
                    public void onResponse(Call<ProfileResponse> call,
                                           Response<ProfileResponse> response) {

                        if (response.isSuccessful() && response.body() != null) {

                            ProfileResponse profile = response.body();

                            // Null-safe bindings
                            etFullName.setText(
                                    profile.getFullName() != null
                                            ? profile.getFullName()
                                            : ""
                            );

                            etEmail.setText(
                                    profile.getEmail() != null
                                            ? profile.getEmail()
                                            : ""
                            );

                            etPregnancyWeek.setText(
                                    String.valueOf(profile.getPregnancyWeek())
                            );

                            etAllergies.setText(
                                    profile.getAllergies() != null
                                            ? profile.getAllergies()
                                            : ""
                            );

                            // Load profile image
                            if (profile.getProfilePic() != null &&
                                    !profile.getProfilePic().isEmpty()) {

                                Glide.with(ProfileActivity.this)
                                        .load(profile.getProfilePic())
                                        .placeholder(R.drawable.ic_user)
                                        .error(R.drawable.ic_user)
                                        .into(profileImage);
                            } else {
                                profileImage.setImageResource(R.drawable.ic_user);
                            }

                            Log.d("PROFILE_API", "Profile loaded");

                        } else {
                            Toast.makeText(ProfileActivity.this,
                                    "Profile load failed: " + response.code(),
                                    Toast.LENGTH_LONG).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<ProfileResponse> call, Throwable t) {
                        Toast.makeText(ProfileActivity.this,
                                "Profile error: " + t.getMessage(),
                                Toast.LENGTH_LONG).show();
                    }
                });
    }

    // ==============================
    // UPDATE PROFILE (SAVE CHANGES)
    // ==============================
    private void updateProfile() {

        SharedPreferences sp = getSharedPreferences(PREF_NAME, MODE_PRIVATE);
        String token = sp.getString(KEY_TOKEN, "");

        if (token == null || token.isEmpty()) {
            Toast.makeText(this,
                    "Session expired. Please login again.",
                    Toast.LENGTH_LONG).show();
            return;
        }

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        // Text parts
        RequestBody fullName =
                RequestBody.create(
                        MediaType.parse("text/plain"),
                        etFullName.getText().toString()
                );

        RequestBody pregnancyWeek =
                RequestBody.create(
                        MediaType.parse("text/plain"),
                        etPregnancyWeek.getText().toString()
                );

        RequestBody allergies =
                RequestBody.create(
                        MediaType.parse("text/plain"),
                        etAllergies.getText().toString()
                );

        // Image part (optional)
        MultipartBody.Part imagePart = null;

        if (selectedImageUri != null) {
            File imageFile = new File(
                    FileUtils.getPath(this, selectedImageUri)
            );

            RequestBody imageRequest =
                    RequestBody.create(
                            MediaType.parse("image/*"),
                            imageFile
                    );

            imagePart =
                    MultipartBody.Part.createFormData(
                            "profile_pic",
                            imageFile.getName(),
                            imageRequest
                    );
        }

        // API call
        apiService.updateProfile(
                        "Bearer " + token,
                        fullName,
                        pregnancyWeek,
                        allergies,
                        imagePart
                )
                .enqueue(new Callback<UpdateProfileResponse>() {
                    @Override
                    public void onResponse(Call<UpdateProfileResponse> call,
                                           Response<UpdateProfileResponse> response) {

                        if (response.isSuccessful()) {
                            Intent intent = new Intent(ProfileActivity.this, MainActivity.class);
                            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(intent);
                            finish();


                            // Reload profile to reflect saved image
                            fetchProfile();
                        } else {
                            Toast.makeText(ProfileActivity.this,
                                    "Save failed: " + response.code(),
                                    Toast.LENGTH_LONG).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<UpdateProfileResponse> call, Throwable t) {
                        Toast.makeText(ProfileActivity.this,
                                "Save error: " + t.getMessage(),
                                Toast.LENGTH_LONG).show();
                    }
                });
    }

    // ==============================
    // IMAGE PICKER
    // ==============================
    private void openGallery() {
        Intent intent = new Intent(
                Intent.ACTION_PICK,
                MediaStore.Images.Media.EXTERNAL_CONTENT_URI
        );
        startActivityForResult(intent, PICK_IMAGE_REQUEST);
    }

    @Override
    protected void onActivityResult(int requestCode,
                                    int resultCode,
                                    @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == PICK_IMAGE_REQUEST &&
                resultCode == RESULT_OK &&
                data != null &&
                data.getData() != null) {

            selectedImageUri = data.getData();
            profileImage.setImageURI(selectedImageUri);
        }
    }

    // ==============================
    // NAVIGATION
    // ==============================
    @Override
    public boolean onSupportNavigateUp() {
        finish();
        return true;
    }
}
