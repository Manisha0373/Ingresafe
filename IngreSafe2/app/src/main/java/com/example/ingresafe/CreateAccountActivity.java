package com.example.ingresafe;

import android.content.Intent;
import android.os.Bundle;
import android.util.Patterns;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.CreateAccountRequest;
import com.example.ingresafe.network.model.CreateAccountResponse;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CreateAccountActivity extends AppCompatActivity {

    private EditText fullNameInput;
    private EditText emailInput;
    private EditText passwordInput;
    private EditText confirmPasswordInput;
    private EditText pregnancyWeekInput;
    private Button createAccountButton;
    private TextView signInLink;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_create_account);

        fullNameInput = findViewById(R.id.full_name_input);
        emailInput = findViewById(R.id.email_input);
        passwordInput = findViewById(R.id.password_input);
        confirmPasswordInput = findViewById(R.id.confirm_password_input);
        pregnancyWeekInput = findViewById(R.id.pregnancy_week_input);
        createAccountButton = findViewById(R.id.create_account_button_main);
        signInLink = findViewById(R.id.sign_in_link);

        createAccountButton.setOnClickListener(v -> createAccount());

        signInLink.setOnClickListener(v -> {
            startActivity(new Intent(this, LoginActivity.class));
            finish();
        });
    }

    private void createAccount() {

        String fullName = fullNameInput.getText().toString().trim();
        String email = emailInput.getText().toString().trim();
        String password = passwordInput.getText().toString().trim();
        String confirmPassword = confirmPasswordInput.getText().toString().trim();
        String weekStr = pregnancyWeekInput.getText().toString().trim();

        // ===== VALIDATIONS =====

        if (fullName.isEmpty()) {
            Toast.makeText(this, "Full name is required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            Toast.makeText(this, "Enter a valid email", Toast.LENGTH_SHORT).show();
            return;
        }

        if (password.length() < 6) {
            Toast.makeText(this, "Password must be at least 6 characters", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!password.equals(confirmPassword)) {
            Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
            return;
        }

        int pregnancyWeek = 0;
        if (!weekStr.isEmpty()) {
            try {
                pregnancyWeek = Integer.parseInt(weekStr);
            } catch (NumberFormatException e) {
                Toast.makeText(this, "Invalid pregnancy week", Toast.LENGTH_SHORT).show();
                return;
            }
        }

        // ===== API CALL =====

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        CreateAccountRequest request =
                new CreateAccountRequest(fullName, email, password, pregnancyWeek);

        Call<CreateAccountResponse> call = apiService.createAccount(request);

        call.enqueue(new Callback<CreateAccountResponse>() {

            @Override
            public void onResponse(
                    @NonNull Call<CreateAccountResponse> call,
                    @NonNull Response<CreateAccountResponse> response) {

                if (response.isSuccessful() && response.body() != null) {

                    CreateAccountResponse res = response.body();

                    if (res.isStatus()) {

                        Toast.makeText(
                                CreateAccountActivity.this,
                                res.getMessage(),
                                Toast.LENGTH_LONG
                        ).show();

                        startActivity(new Intent(
                                CreateAccountActivity.this,
                                LoginActivity.class));
                        finish();

                    } else {
                        Toast.makeText(
                                CreateAccountActivity.this,
                                res.getMessage(),
                                Toast.LENGTH_SHORT
                        ).show();
                    }

                } else {
                    Toast.makeText(
                            CreateAccountActivity.this,
                            "Server error : " + response.code(),
                            Toast.LENGTH_SHORT
                    ).show();
                }
            }

            @Override
            public void onFailure(
                    @NonNull Call<CreateAccountResponse> call,
                    @NonNull Throwable t) {

                Toast.makeText(
                        CreateAccountActivity.this,
                        "Network error : " + t.getMessage(),
                        Toast.LENGTH_SHORT
                ).show();
            }
        });
    }
}
