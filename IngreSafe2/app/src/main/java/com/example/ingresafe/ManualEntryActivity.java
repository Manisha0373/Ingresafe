package com.example.ingresafe;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

public class ManualEntryActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manual_entry);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        getSupportActionBar().setDisplayShowHomeEnabled(true);

        EditText ingredientsInput = findViewById(R.id.ingredients_input);
        Button analyzeButton = findViewById(R.id.analyze_button);

        analyzeButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {

                String ingredients =
                        ingredientsInput.getText().toString().trim();

                if (ingredients.isEmpty()) {
                    Toast.makeText(
                            ManualEntryActivity.this,
                            "Please enter ingredients",
                            Toast.LENGTH_SHORT
                    ).show();
                    return;
                }

                Intent intent = new Intent(
                        ManualEntryActivity.this,
                        ReviewIngredientsActivity.class
                );

                // ✅ CORRECT CONSTANT USAGE
                intent.putExtra(
                        ReviewIngredientsActivity.EXTRA_INGREDIENTS_TEXT,
                        ingredients
                );

                startActivity(intent);
            }
        });
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
