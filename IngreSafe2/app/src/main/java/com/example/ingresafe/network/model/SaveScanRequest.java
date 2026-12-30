package com.example.ingresafe.network.model;

public class SaveScanRequest {

    private String product_name;
    private String ingredients_text;
    private int safe_count;
    private int moderate_count;
    private int dangerous_count;

    public SaveScanRequest(
            String product_name,
            String ingredients_text,
            int safe_count,
            int moderate_count,
            int dangerous_count
    ) {
        this.product_name = product_name;
        this.ingredients_text = ingredients_text;
        this.safe_count = safe_count;
        this.moderate_count = moderate_count;
        this.dangerous_count = dangerous_count;
    }
}
