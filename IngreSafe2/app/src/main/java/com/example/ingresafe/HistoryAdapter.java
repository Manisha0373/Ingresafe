package com.example.ingresafe;

import android.content.Intent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.ingresafe.network.model.ScanHistory;

import java.util.List;

public class HistoryAdapter
        extends RecyclerView.Adapter<HistoryAdapter.HistoryViewHolder> {

    public interface OnDeleteClick {
        void onDelete(int scanId);
    }

    private final List<ScanHistory> historyList;
    private final OnDeleteClick deleteClick;

    public HistoryAdapter(List<ScanHistory> historyList,
                          OnDeleteClick deleteClick) {
        this.historyList = historyList;
        this.deleteClick = deleteClick;
    }

    @NonNull
    @Override
    public HistoryViewHolder onCreateViewHolder(
            @NonNull ViewGroup parent, int viewType) {

        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.history_item, parent, false);
        return new HistoryViewHolder(view);
    }

    @Override
    public void onBindViewHolder(
            @NonNull HistoryViewHolder holder, int position) {

        ScanHistory history = historyList.get(position);

        // 🏷 Product name
        holder.productName.setText(history.getProductName());

        // 📦 Ingredient count
        holder.productDetails.setText(
                history.getIngredientCount() + " ingredients"
        );

        // 📅 DATE HEADER (FIXES Dec 17, 2025 issue)
        holder.dateText.setText(history.getScanDate());

        // 🗑 DELETE
        holder.deleteIcon.setOnClickListener(v -> {
            int pos = holder.getAdapterPosition();
            if (pos != RecyclerView.NO_POSITION) {
                deleteClick.onDelete(
                        historyList.get(pos).getScanId()
                );
            }
        });

        // ➡️ OPEN ANALYSIS RESULT
        holder.openIcon.setOnClickListener(v -> {
            int pos = holder.getAdapterPosition();
            if (pos != RecyclerView.NO_POSITION) {

                Intent intent = new Intent(
                        v.getContext(),
                        AnalysisResultsActivity.class
                );
                intent.putExtra(
                        "SCAN_ID",
                        historyList.get(pos).getScanId()
                );
                v.getContext().startActivity(intent);
            }
        });
    }

    @Override
    public int getItemCount() {
        return historyList.size();
    }

    static class HistoryViewHolder extends RecyclerView.ViewHolder {

        TextView productName, productDetails, dateText;
        ImageView deleteIcon, openIcon;

        public HistoryViewHolder(@NonNull View itemView) {
            super(itemView);

            productName = itemView.findViewById(R.id.product_name);
            productDetails = itemView.findViewById(R.id.product_details);

            // ✅ VERY IMPORTANT
            dateText = itemView.findViewById(R.id.date_text);

            deleteIcon = itemView.findViewById(R.id.delete_icon);
            openIcon = itemView.findViewById(R.id.open_icon);
        }
    }
}
