package com.example.ingresafe;

import android.content.Intent;
import android.graphics.drawable.AnimatedVectorDrawable;
import android.os.Bundle;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Button;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class ScanSavedActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_scan_saved);

        ImageView animatedCheckmark = findViewById(R.id.animated_checkmark);
        Button backToHomeButton = findViewById(R.id.back_to_home_button);
        Button viewScanHistoryButton = findViewById(R.id.view_scan_history_button);

        // Start the checkmark animation
        AnimatedVectorDrawable avd = (AnimatedVectorDrawable) animatedCheckmark.getDrawable();
        avd.start();

        // Load animations
        Animation pulseOnce = AnimationUtils.loadAnimation(this, R.anim.pulse_once);
        Animation pulseInfinite = AnimationUtils.loadAnimation(this, R.anim.pulse);

        // Set a listener for the single pulse animation
        pulseOnce.setAnimationListener(new Animation.AnimationListener() {
            @Override
            public void onAnimationStart(Animation animation) {}

            @Override
            public void onAnimationEnd(Animation animation) {
                // When the single pulse ends, start the infinite pulse on both buttons
                backToHomeButton.startAnimation(pulseInfinite);
                viewScanHistoryButton.startAnimation(pulseInfinite);
            }

            @Override
            public void onAnimationRepeat(Animation animation) {}
        });

        // Start the sequence by playing the single pulse on the first button
        backToHomeButton.startAnimation(pulseOnce);

        // Set button click listeners
        backToHomeButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(ScanSavedActivity.this, MainActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            }
        });

        viewScanHistoryButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(ScanSavedActivity.this, HistoryActivity.class);
                startActivity(intent);
            }
        });
    }
}
