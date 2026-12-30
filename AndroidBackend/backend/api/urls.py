from django.urls import path
from .views import ml_predict_ingredient_risk
from .views import (
    create_account,
    login,
    reset_password,
    monthly_report,
    profile,
    update_profile,
    save_scan,
    scan_history,
     delete_scan, 
    analyze_ingredients,
    ingredient_details,
    hidden_ingredient,
    ingredient_impact,
    safer_alternatives,scan_detail,
)

urlpatterns = [
    path('create-account/', create_account),
    path('login/', login),
    path('reset-password/', reset_password),
    path('profile/', profile),
    path('profile/update/', update_profile),
    path('scan/save/', save_scan),
    path('scan/history/', scan_history), 
    path('delete-scan/', delete_scan),  
    path('ingredients/analyze/', analyze_ingredients),
    path('ingredient/details/', ingredient_details),
    path('ingredient/hidden/', hidden_ingredient),
    path('ingredient/impact/', ingredient_impact),
    path('ingredient/alternatives/', safer_alternatives),
    path('scan/detail/', scan_detail),
    path('report/monthly/', monthly_report),
    path('ml/predict-ingredient-risk/', ml_predict_ingredient_risk),


]
