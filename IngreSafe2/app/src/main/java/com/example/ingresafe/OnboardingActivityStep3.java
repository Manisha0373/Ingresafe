package com.example.ingresafe;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;

import androidx.appcompat.app.AppCompatActivity;

public class OnboardingActivityStep3 extends AppCompatActivity {

    private static final String PREF_NAME = "IngreSafePrefs";
    private static final String KEY_ONBOARDING_DONE = "ONBOARDING_DONE";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_onboarding_step3);

        Button getStartedButton =
                findViewById(R.id.get_started_button);

        getStartedButton.setOnClickListener(v -> {

            // ✅ MARK ONBOARDING AS COMPLETED
            SharedPreferences sp =
                    getSharedPreferences(PREF_NAME, MODE_PRIVATE);
            sp.edit()
                    .putBoolean(KEY_ONBOARDING_DONE, true)
                    .apply();

            // ➡️ GO TO LOGIN
            Intent intent =
                    new Intent(this, LoginActivity.class);
            intent.setFlags(
                    Intent.FLAG_ACTIVITY_NEW_TASK |
                            Intent.FLAG_ACTIVITY_CLEAR_TASK
            );
            startActivity(intent);
            finish();
        });
    }
}
