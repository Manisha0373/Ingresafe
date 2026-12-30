package com.example.ingresafe;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

import com.example.ingresafe.utils.JsonUtils;

import java.util.ArrayList;
import java.util.List;

public class FindHiddenIngredientsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_find_hidden_ingredients);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);

        EditText ingredientInput = findViewById(R.id.ingredient_input);
        Button goButton = findViewById(R.id.go_button);

        goButton.setOnClickListener(v -> {

            String input = ingredientInput
                    .getText()
                    .toString()
                    .trim()
                    .toLowerCase();

            if (input.isEmpty()) {
                Toast.makeText(
                        this,
                        "Enter ingredient name",
                        Toast.LENGTH_SHORT
                ).show();
                return;
            }

            // 🔹 1) Ingredient → Hidden names
            List<String> hiddenList =
                    JsonUtils.getHiddenNames(this, input);

            if (!hiddenList.isEmpty()) {
                Intent intent = new Intent(
                        FindHiddenIngredientsActivity.this,
                        HiddenIngredientDetailsActivity.class
                );
                intent.putStringArrayListExtra(
                        "hidden_list",
                        new ArrayList<>(hiddenList)
                );
                intent.putExtra("mode", "INGREDIENT");
                intent.putExtra("ingredient", input);
                startActivity(intent);
                return;
            }

            // 🔹 2) Hidden name → Actual ingredient
            String actualIngredient =
                    JsonUtils.getActualIngredient(this, input);

            if (actualIngredient != null) {
                Intent intent = new Intent(
                        FindHiddenIngredientsActivity.this,
                        HiddenIngredientDetailsActivity.class
                );
                intent.putExtra("mode", "HIDDEN");
                intent.putExtra("hidden_name", input);
                intent.putExtra("actual_ingredient", actualIngredient);
                startActivity(intent);
                return;
            }

            Toast.makeText(
                    this,
                    "No hidden ingredient found",
                    Toast.LENGTH_SHORT
            ).show();
        });
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
