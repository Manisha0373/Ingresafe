package com.example.ingresafe;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.ingresafe.network.ApiService;
import com.example.ingresafe.network.RetrofitClient;
import com.example.ingresafe.network.model.GenericResponse;
import com.example.ingresafe.network.model.ScanHistory;
import com.example.ingresafe.network.model.ScanHistoryResponse;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HistoryActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    HistoryAdapter adapter;
    List<ScanHistory> historyList = new ArrayList<>();
    ApiService apiService;
    String token;
    TextView totalScansText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_history);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);

        totalScansText = findViewById(R.id.total_scans_label);

        recyclerView = findViewById(R.id.history_recycler_view);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        adapter = new HistoryAdapter(historyList, this::deleteScan);
        recyclerView.setAdapter(adapter);

        // ✅ CORRECT WAY
        apiService = RetrofitClient
                .getInstance()
                .create(ApiService.class);

        SharedPreferences prefs = getSharedPreferences("IngreSafePrefs", MODE_PRIVATE);
        token = "Bearer " + prefs.getString("ACCESS_TOKEN", "");
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadHistory(); // 🔥 always reload from backend
    }

    private void loadHistory() {
        apiService.getScanHistory(token).enqueue(new Callback<ScanHistoryResponse>() {
            @Override
            public void onResponse(Call<ScanHistoryResponse> call, Response<ScanHistoryResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    historyList.clear();
                    historyList.addAll(response.body().getScans());
                    adapter.notifyDataSetChanged();
                    totalScansText.setText(response.body().getTotalScans() + " total scans");
                }
            }

            @Override
            public void onFailure(Call<ScanHistoryResponse> call, Throwable t) {
                t.printStackTrace();
            }
        });
    }

    private void deleteScan(int scanId) {
        apiService.deleteScan(token, scanId).enqueue(new Callback<GenericResponse>() {
            @Override
            public void onResponse(Call<GenericResponse> call, Response<GenericResponse> response) {
                loadHistory(); // 🔥 refresh from backend
            }

            @Override
            public void onFailure(Call<GenericResponse> call, Throwable t) {
                t.printStackTrace();
            }
        });
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
