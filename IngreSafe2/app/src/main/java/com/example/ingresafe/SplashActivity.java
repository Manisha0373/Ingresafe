package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class SplashActivity extends AppCompatActivity {

    private static final int SPLASH_TIME_OUT = 2000;

    // ✅ SharedPreferences
    private static final String PREF_NAME = "IngreSafePrefs";
    private static final String KEY_ONBOARDING_DONE = "ONBOARDING_DONE";
    private static final String KEY_TOKEN = "ACCESS_TOKEN";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);

        ImageView logo = findViewById(R.id.imageView);
        Animation zoomAnimation =
                AnimationUtils.loadAnimation(this, R.anim.zoom_in_out);
        logo.startAnimation(zoomAnimation);

        new Handler().postDelayed(() -> {

            SharedPreferences sp =
                    getSharedPreferences(PREF_NAME, MODE_PRIVATE);

            boolean onboardingDone =
                    sp.getBoolean(KEY_ONBOARDING_DONE, false);

            String token =
                    sp.getString(KEY_TOKEN, "");

            Intent intent;

            if (!onboardingDone) {
                // 🔥 FIRST TIME → SHOW ONBOARDING
                intent = new Intent(this, OnboardingActivity.class);

            } else if (!token.isEmpty()) {
                // 🔐 LOGGED IN → GO TO MAIN
                intent = new Intent(this, MainActivity.class);

            } else {
                // 👤 NOT LOGGED IN → LOGIN
                intent = new Intent(this, LoginActivity.class);
            }

            startActivity(intent);
            finish();

        }, SPLASH_TIME_OUT);
    }
}
