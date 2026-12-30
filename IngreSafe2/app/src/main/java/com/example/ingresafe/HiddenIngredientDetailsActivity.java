package com.example.ingresafe;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.ingresafe.utils.JsonUtils;

import java.util.ArrayList;
import java.util.List;

public class HiddenIngredientDetailsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hidden_ingredient_details);

        // Toolbar
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);

        // RecyclerView
        RecyclerView recyclerView =
                findViewById(R.id.hidden_ingredients_recycler_view);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        List<HiddenIngredient> hiddenIngredients = new ArrayList<>();

        // Read intent data
        Intent intent = getIntent();
        String mode = intent.getStringExtra("mode");

        if ("INGREDIENT".equals(mode)) {

            // Case 1: Ingredient → Hidden names
            String ingredient =
                    intent.getStringExtra("ingredient");

            ArrayList<String> hiddenList =
                    intent.getStringArrayListExtra("hidden_list");

            if (ingredient != null && hiddenList != null) {
                for (String hidden : hiddenList) {
                    hiddenIngredients.add(
                            new HiddenIngredient(
                                    ingredient + " (Hidden as " + hidden + ")",
                                    "Moderate Risk",
                                    R.drawable.ic_ingredient_moderate
                            )
                    );
                }
            }

        } else if ("HIDDEN".equals(mode)) {

            // Case 2: Hidden name → Actual ingredient
            String hiddenName =
                    intent.getStringExtra("hidden_name");

            String actualIngredient =
                    intent.getStringExtra("actual_ingredient");

            if (hiddenName != null && actualIngredient != null) {
                hiddenIngredients.add(
                        new HiddenIngredient(
                                actualIngredient + " (Hidden as " + hiddenName + ")",
                                "Moderate Risk",
                                R.drawable.ic_ingredient_moderate
                        )
                );
            }
        }

        // Adapter
        HiddenIngredientAdapter adapter =
                new HiddenIngredientAdapter(hiddenIngredients);
        recyclerView.setAdapter(adapter);

        // Okay button
        Button okayButton = findViewById(R.id.okay_button);
        okayButton.setOnClickListener(v -> finish());
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
