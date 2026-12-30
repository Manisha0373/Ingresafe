package com.example.ingresafe.utils;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

public class JsonUtils {

    private static String loadJSON(Context context, String fileName) {
        try {
            InputStream is = context.getAssets().open(fileName);
            int size = is.available();
            byte[] buffer = new byte[size];
            is.read(buffer);
            is.close();
            return new String(buffer, "UTF-8");
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    // 🔹 Ingredient → Hidden names
    public static List<String> getHiddenNames(Context context, String ingredient) {
        List<String> list = new ArrayList<>();
        try {
            String json = loadJSON(context, "ingredient_to_hidden.json");
            if (json == null) return list;

            JSONObject obj = new JSONObject(json);
            ingredient = ingredient.toLowerCase().trim();

            if (obj.has(ingredient)) {
                JSONArray arr = obj.getJSONArray(ingredient);
                for (int i = 0; i < arr.length(); i++) {
                    list.add(arr.getString(i));
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return list;
    }

    // 🔹 Hidden name → Actual ingredient
    public static String getActualIngredient(Context context, String hiddenName) {
        try {
            String json = loadJSON(context, "hidden_to_ingredient.json");
            if (json == null) return null;

            JSONObject obj = new JSONObject(json);
            hiddenName = hiddenName.toLowerCase().trim();

            if (obj.has(hiddenName)) {
                return obj.getString(hiddenName);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }
}
