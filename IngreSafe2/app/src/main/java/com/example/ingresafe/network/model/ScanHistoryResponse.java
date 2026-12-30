package com.example.ingresafe.network.model;

import java.util.List;

public class ScanHistoryResponse {
    private boolean status;
    private int total_scans;
    private List<ScanHistory> scans;

    public boolean isStatus() {
        return status;
    }

    public int getTotalScans() {
        return total_scans;
    }

    public List<ScanHistory> getScans() {
        return scans;
    }
}
