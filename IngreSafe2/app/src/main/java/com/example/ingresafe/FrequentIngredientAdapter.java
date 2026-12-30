package com.example.ingresafe;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.ingresafe.network.model.FrequentIngredient;

import java.util.ArrayList;
import java.util.List;

public class FrequentIngredientAdapter
        extends RecyclerView.Adapter<FrequentIngredientAdapter.VH> {

    private final List<FrequentIngredient> list;

    public FrequentIngredientAdapter(List<FrequentIngredient> list) {
        this.list = list != null ? list : new ArrayList<>();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_frequent_ingredient, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH h, int position) {
        FrequentIngredient i = list.get(position);
        h.name.setText("• " + i.getIngredient());
        h.count.setText(i.getCount() + " times");
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    static class VH extends RecyclerView.ViewHolder {

        TextView name, count;

        VH(@NonNull View itemView) {
            super(itemView);
            name = itemView.findViewById(R.id.txt_name);
            count = itemView.findViewById(R.id.txt_count);
        }
    }
}
