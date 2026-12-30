package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.bumptech.glide.Glide;
import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.ProfileResponse;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends AppCompatActivity {

    private static final String PREF_NAME = "IngreSafePrefs";
    private static final String KEY_TOKEN = "ACCESS_TOKEN";

    private ImageView profileIconImage;
    private TextView greetingText, pregnancyWeekText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // ---------- UI ----------
        View scanIngredientsCard = findViewById(R.id.scan_ingredients_card);
        View uploadCard = findViewById(R.id.upload_image_card);
        View manualEntryCard = findViewById(R.id.manual_entry_card);
        View profileIcon = findViewById(R.id.profile_icon_card);
        View findHiddenIngredientsCard = findViewById(R.id.find_hidden_ingredients_card);
        Button subscribeButton = findViewById(R.id.subscribe_button);

        profileIconImage = findViewById(R.id.profile_icon_image);
        greetingText = findViewById(R.id.greeting_text);
        pregnancyWeekText = findViewById(R.id.pregnancy_week_text);

        // ---------- Animation ----------
        Animation pulse = AnimationUtils.loadAnimation(this, R.anim.pulse);
        scanIngredientsCard.startAnimation(pulse);

        // ---------- Clicks ----------
        scanIngredientsCard.setOnClickListener(v ->
                startActivity(new Intent(this, ScanActivity.class)));

        uploadCard.setOnClickListener(v ->
                startActivity(new Intent(this, UploadImageActivity.class)));

        manualEntryCard.setOnClickListener(v ->
                startActivity(new Intent(this, ManualEntryActivity.class)));

        profileIcon.setOnClickListener(v ->
                startActivity(new Intent(this, ProfileActivity.class)));

        findHiddenIngredientsCard.setOnClickListener(v ->
                startActivity(new Intent(this, FindHiddenIngredientsActivity.class)));

        subscribeButton.setOnClickListener(v ->
                startActivity(new Intent(this, PremiumActivity.class)));

        // ---------- Bottom Nav ----------
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        bottomNav.setSelectedItemId(R.id.nav_home);

        bottomNav.setOnItemSelectedListener(item -> {
            if (item.getItemId() == R.id.nav_home) return true;

            if (item.getItemId() == R.id.nav_history) {
                startActivity(new Intent(this, HistoryActivity.class));
            } else if (item.getItemId() == R.id.nav_report) {
                startActivity(new Intent(this, ReportActivity.class));
            } else if (item.getItemId() == R.id.nav_settings) {
                startActivity(new Intent(this, SettingsActivity.class));
            }
            return true;
        });

        // 🔥 LOAD PROFILE IMAGE + NAME
        loadProfile();
    }

    // ==============================
    // LOAD PROFILE FOR HOME ICON
    // ==============================
    private void loadProfile() {

        SharedPreferences sp = getSharedPreferences(PREF_NAME, MODE_PRIVATE);
        String token = sp.getString(KEY_TOKEN, "");

        if (token == null || token.isEmpty()) {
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

                            // Greeting text
                            greetingText.setText(
                                    "Hello, " + (profile.getFullName() != null
                                            ? profile.getFullName()
                                            : "User")
                            );

                            pregnancyWeekText.setText(
                                    "Week " + profile.getPregnancyWeek() + " of pregnancy"
                            );

                            // Profile image
                            if (profile.getProfilePic() != null &&
                                    !profile.getProfilePic().isEmpty()) {

                                Glide.with(MainActivity.this)
                                        .load(profile.getProfilePic())
                                        .placeholder(R.drawable.ic_profile_placeholder)
                                        .error(R.drawable.ic_profile_placeholder)
                                        .into(profileIconImage);
                            } else {
                                profileIconImage.setImageResource(
                                        R.drawable.ic_profile_placeholder
                                );
                            }
                        }
                    }

                    @Override
                    public void onFailure(Call<ProfileResponse> call, Throwable t) {
                        Toast.makeText(MainActivity.this,
                                "Profile load failed",
                                Toast.LENGTH_SHORT).show();
                    }
                });
    }
}
