package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class OnboardingActivity extends AppCompatActivity {

    // ✅ SharedPreferences
    private static final String PREF_NAME = "IngreSafePrefs";
    private static final String KEY_ONBOARDING_DONE = "ONBOARDING_DONE";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_onboarding);

        Button nextButton = findViewById(R.id.next_button);
        TextView skipButton = findViewById(R.id.skip_button);

        // 👉 NEXT → Go to Step 2
        nextButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent =
                        new Intent(OnboardingActivity.this,
                                OnboardingActivityStep2.class);
                startActivity(intent);
                overridePendingTransition(
                        android.R.anim.slide_in_left,
                        android.R.anim.slide_out_right
                );
                finish();
            }
        });

        // 👉 SKIP → Mark onboarding done + go to Login
        skipButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {

                // ✅ Mark onboarding as completed
                SharedPreferences sp =
                        getSharedPreferences(PREF_NAME, MODE_PRIVATE);
                sp.edit()
                        .putBoolean(KEY_ONBOARDING_DONE, true)
                        .apply();

                // ✅ Go to Login
                Intent intent =
                        new Intent(OnboardingActivity.this,
                                LoginActivity.class);
                intent.setFlags(
                        Intent.FLAG_ACTIVITY_NEW_TASK |
                                Intent.FLAG_ACTIVITY_CLEAR_TASK
                );
                startActivity(intent);
                finish();
            }
        });
    }
}
