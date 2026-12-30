package com.example.ingresafe.network.model;

public class ScanHistory {
    private int scan_id;
    private String product_name;
    private int ingredient_count;
    private String scan_date;

    public int getScanId() {
        return scan_id;
    }

    public String getProductName() {
        return product_name;
    }

    public int getIngredientCount() {
        return ingredient_count;
    }

    public String getScanDate() {
        return scan_date;
    }
}
