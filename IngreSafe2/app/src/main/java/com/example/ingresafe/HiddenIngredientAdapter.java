package com.example.ingresafe;

import android.content.Intent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class HiddenIngredientAdapter extends RecyclerView.Adapter<HiddenIngredientAdapter.HiddenIngredientViewHolder> {

    private final List<HiddenIngredient> hiddenIngredientList;

    public HiddenIngredientAdapter(List<HiddenIngredient> hiddenIngredientList) {
        this.hiddenIngredientList = hiddenIngredientList;
    }

    @NonNull
    @Override
    public HiddenIngredientViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.list_item_hidden_ingredient, parent, false);
        return new HiddenIngredientViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull HiddenIngredientViewHolder holder, int position) {
        HiddenIngredient hiddenIngredient = hiddenIngredientList.get(position);
        holder.ingredientName.setText(hiddenIngredient.getName());
        holder.riskLevel.setText(hiddenIngredient.getRiskLevel());
        holder.riskIcon.setImageResource(hiddenIngredient.getRiskIconResId());
    }

    @Override
    public int getItemCount() {
        return hiddenIngredientList.size();
    }

    static class HiddenIngredientViewHolder extends RecyclerView.ViewHolder {
        ImageView riskIcon;
        TextView ingredientName;
        TextView riskLevel;

        public HiddenIngredientViewHolder(@NonNull View itemView) {
            super(itemView);
            riskIcon = itemView.findViewById(R.id.risk_icon);
            ingredientName = itemView.findViewById(R.id.ingredient_name);
            riskLevel = itemView.findViewById(R.id.risk_level);
        }
    }
}
