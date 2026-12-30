package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.cardview.widget.CardView;

public class SettingsActivity extends AppCompatActivity {

    // ✅ SAME SharedPreferences used everywhere
    private static final String PREF_NAME = "IngreSafePrefs";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }

        Button logoutButton = findViewById(R.id.logout_button);
        logoutButton.setOnClickListener(v -> logoutUser());

        CardView aboutCard = findViewById(R.id.about_card);
        aboutCard.setOnClickListener(v ->
                startActivity(new Intent(this, AboutActivity.class)));
    }

    // ==========================
    // ✅ LOGOUT LOGIC (CORRECT)
    // ==========================
    private void logoutUser() {

        // 1️⃣ Clear SharedPreferences (JWT + user data)
        SharedPreferences sp =
                getSharedPreferences(PREF_NAME, MODE_PRIVATE);
        sp.edit().clear().apply();

        // 2️⃣ Redirect to Login
        Intent intent =
                new Intent(SettingsActivity.this, LoginActivity.class);

        // 3️⃣ Clear back stack completely
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK |
                Intent.FLAG_ACTIVITY_CLEAR_TASK);

        startActivity(intent);
        finish();
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
