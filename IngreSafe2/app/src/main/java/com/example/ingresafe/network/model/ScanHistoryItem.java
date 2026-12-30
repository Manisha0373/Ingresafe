package com.example.ingresafe.network.model;

public class ScanHistoryItem {
    private String product_name;
    private String scan_date;
    private int ingredient_count;

    public String getProductName() {
        return product_name;
    }

    public String getScanDate() {
        return scan_date;
    }

    public int getIngredientCount() {
        return ingredient_count;
    }
}
