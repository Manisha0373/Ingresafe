package com.example.ingresafe;

import android.os.Bundle;
import android.util.Patterns;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.ResetPasswordRequest;
import com.example.ingresafe.network.model.ResetPasswordResponse;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ForgotPasswordActivity extends AppCompatActivity {

    private EditText emailInput, newPasswordInput, confirmPasswordInput;
    private Button resetPasswordButton;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);

        emailInput = findViewById(R.id.email_input);
        newPasswordInput = findViewById(R.id.new_password_input);
        confirmPasswordInput = findViewById(R.id.confirm_password_input);
        resetPasswordButton = findViewById(R.id.reset_password_button);

        resetPasswordButton.setOnClickListener(v -> handleResetPassword());
    }

    private void handleResetPassword() {
        String email = emailInput.getText().toString().trim();
        String password = newPasswordInput.getText().toString().trim();
        String confirmPassword = confirmPasswordInput.getText().toString().trim();

        if (email.isEmpty()) {
            Toast.makeText(this, "Email is required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            Toast.makeText(this, "Please enter a valid email address", Toast.LENGTH_SHORT).show();
            return;
        }

        if (password.isEmpty()) {
            Toast.makeText(this, "New password is required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (password.length() < 8) {
            Toast.makeText(this, "Password must be at least 8 characters", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!password.equals(confirmPassword)) {
            Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
            return;
        }

        // Call API
        ApiService apiService = RetrofitClient.getInstance().create(ApiService.class);
        ResetPasswordRequest request = new ResetPasswordRequest(email, password);

        apiService.resetPassword(request).enqueue(new Callback<ResetPasswordResponse>() {
            @Override
            public void onResponse(@NonNull Call<ResetPasswordResponse> call, @NonNull Response<ResetPasswordResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    Toast.makeText(ForgotPasswordActivity.this, "Password reset successful! Please login.", Toast.LENGTH_LONG).show();
                    finish(); // Go back to login
                } else {
                    String msg = "Reset failed";
                    // Try to parse error message from errorBody if request failed (4xx/5xx)
                    if (!response.isSuccessful() && response.errorBody() != null) {
                        try {
                            String errorStr = response.errorBody().string();
                            // Simple parsing to extract "message" if strictly JSON, 
                            // but usually for debug sending the raw string or a generic message is better.
                            // Let's rely on a utility or just show "Check email/password rules" for now,
                            // OR try to find the message field.
                            // Since we don't have a JSON parser instance handy here easily without adding GSON code,
                            // we will just hint the user.
                            // Actually, let's maintain the format assuming the server sends JSON.
                            if (errorStr.contains("message")) {
                                // A hacky way to extract message without full JSON parsing for quick debug
                                // Assuming {"status": false, "message": "Reason..."}
                                int msgIndex = errorStr.indexOf("\"message\":\"");
                                if (msgIndex != -1) {
                                    int start = msgIndex + 11;
                                    int end = errorStr.indexOf("\"", start);
                                    if (end != -1) {
                                        msg = errorStr.substring(start, end);
                                    }
                                }
                            }
                        } catch (Exception e) {
                            e.printStackTrace();
                        }
                    } else if (response.body() != null && response.body().getMessage() != null) {
                        // Logic for 200 OK but status: false
                        msg = response.body().getMessage();
                    }
                    Toast.makeText(ForgotPasswordActivity.this, "Error: " + msg, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<ResetPasswordResponse> call, @NonNull Throwable t) {
                Toast.makeText(ForgotPasswordActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
