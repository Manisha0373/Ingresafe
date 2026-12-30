package com.example.ingresafe;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.MonthlyReportResponse;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ReportActivity extends AppCompatActivity {

    private TextView txtTotalScans, txtTotalIngredients;
    private TextView txtSafe, txtModerate, txtDangerous;
    private TextView txtInsightTitle, txtInsightDesc;
    private RecyclerView rvFrequent;
    private Spinner spinnerMonth;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_report);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }

        txtTotalScans = findViewById(R.id.txt_total_scans);
        txtTotalIngredients = findViewById(R.id.txt_total_ingredients);
        txtSafe = findViewById(R.id.txt_safe);
        txtModerate = findViewById(R.id.txt_moderate);
        txtDangerous = findViewById(R.id.txt_dangerous);
        txtInsightTitle = findViewById(R.id.txt_insight_title);
        txtInsightDesc = findViewById(R.id.txt_insight_desc);

        rvFrequent = findViewById(R.id.rv_frequent);
        rvFrequent.setLayoutManager(new LinearLayoutManager(this));
        rvFrequent.setAdapter(new FrequentIngredientAdapter(null));

        spinnerMonth = findViewById(R.id.spinner_month);

        setupMonthSpinner();
    }

    private void setupMonthSpinner() {

        List<String> months = new ArrayList<>();
        Calendar cal = Calendar.getInstance();

        SimpleDateFormat apiFormat =
                new SimpleDateFormat("yyyy-MM", Locale.getDefault());
        SimpleDateFormat displayFormat =
                new SimpleDateFormat("MMMM yyyy", Locale.getDefault());

        for (int i = 0; i < 12; i++) {
            months.add(displayFormat.format(cal.getTime())
                    + "|" + apiFormat.format(cal.getTime()));
            cal.add(Calendar.MONTH, -1);
        }

        ArrayAdapter<String> adapter =
                new ArrayAdapter<>(this,
                        android.R.layout.simple_spinner_dropdown_item);

        for (String m : months) {
            adapter.add(m.split("\\|")[0]); // display text
        }

        spinnerMonth.setAdapter(adapter);

        spinnerMonth.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent,
                                       View view,
                                       int position,
                                       long id) {

                String apiMonth = months.get(position).split("\\|")[1];
                loadMonthlyReport(apiMonth);
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) { }
        });
    }

    private void loadMonthlyReport(String month) {

        SharedPreferences sp =
                getSharedPreferences("IngreSafePrefs", MODE_PRIVATE);
        String token = sp.getString("ACCESS_TOKEN", "");

        if (token.isEmpty()) {
            Toast.makeText(this, "Please login again", Toast.LENGTH_SHORT).show();
            return;
        }

        ApiService apiService =
                RetrofitClient.getInstance().create(ApiService.class);

        apiService.getMonthlyReport("Bearer " + token, month)
                .enqueue(new Callback<MonthlyReportResponse>() {

                    @Override
                    public void onResponse(Call<MonthlyReportResponse> call,
                                           Response<MonthlyReportResponse> response) {

                        if (!response.isSuccessful() || response.body() == null)
                            return;

                        MonthlyReportResponse r = response.body();

                        txtTotalScans.setText(String.valueOf(r.getTotalScans()));
                        txtTotalIngredients.setText(String.valueOf(r.getTotalIngredients()));

                        txtSafe.setText("Safe: " + r.getRiskDistribution().getSafe());
                        txtModerate.setText("Moderate: " + r.getRiskDistribution().getModerate());
                        txtDangerous.setText("Dangerous: " + r.getRiskDistribution().getDangerous());

                        rvFrequent.setAdapter(
                                new FrequentIngredientAdapter(
                                        r.getMostFrequentIngredients()
                                )
                        );

                        int dangerous = r.getRiskDistribution().getDangerous();
                        int moderate = r.getRiskDistribution().getModerate();

                        if (dangerous > 0) {
                            txtInsightTitle.setText("High Risk Alert");
                            txtInsightDesc.setText("Avoid dangerous ingredients.");
                        } else if (moderate > 10) {
                            txtInsightTitle.setText("Moderate Risk Notice");
                            txtInsightDesc.setText("Reduce moderate-risk ingredients.");
                        } else {
                            txtInsightTitle.setText("Great Job!");
                            txtInsightDesc.setText("Most scans are safe.");
                        }
                    }

                    @Override
                    public void onFailure(Call<MonthlyReportResponse> call, Throwable t) {
                        Toast.makeText(ReportActivity.this,
                                "Network error", Toast.LENGTH_SHORT).show();
                    }
                });
    }

    @Override
    public boolean onSupportNavigateUp() {
        finish();
        return true;
    }
}
