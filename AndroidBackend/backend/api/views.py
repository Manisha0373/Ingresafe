from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from rest_framework_simplejwt.tokens import RefreshToken
import re 
from django.contrib.auth.models import User as AuthUser

from .models import User, Scan
from datetime import datetime
from django.db.models import Sum
from collections import Counter

import os
import joblib

# ===============================
# ML MODEL LOADING (INGREDIENT RISK)
# ===============================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

INGREDIENT_MODEL = joblib.load(
    os.path.join(BASE_DIR, "ml/ingredient_risk_model.pkl")
)

INGREDIENT_VECTORIZER = joblib.load(
    os.path.join(BASE_DIR, "ml/ingredient_vectorizer.pkl")
)

RISK_ENCODER = joblib.load(
    os.path.join(BASE_DIR, "ml/risk_label_encoder.pkl")
)



SAFE_INGREDIENTS = [
    "water",
    "salt",
    "rice",
    "wheat"
]

MODERATE_INGREDIENTS = [
    "palm oil",
    "soy lecithin",
    "citric acid"
]

DANGEROUS_INGREDIENTS = [
    "sugar",
    "maltodextrin",
    "aspartame",
    "high fructose corn syrup"
]

INGREDIENT_DETAILS = {
    "water": {
        "category": "Safe",
        "description": "Water is essential for hydration and overall health.",
        "impact": "Helps maintain fluid balance during pregnancy."
    },
    "sugar": {
        "category": "Dangerous",
        "description": "Sugar is a sweetener often hidden in processed foods.",
        "impact": "High intake may increase gestational diabetes risk."
    },
    "maltodextrin": {
        "category": "Dangerous",
        "description": "Maltodextrin is a processed carbohydrate derived from starch.",
        "impact": "Rapidly raises blood sugar and should be avoided during pregnancy."
    },
    "palm oil": {
        "category": "Moderate",
        "description": "Palm oil is a vegetable oil high in saturated fats.",
        "impact": "Moderate intake is acceptable, excess may affect heart health."
    }
}


HIDDEN_INGREDIENTS = {
    "maltodextrin": {
        "hidden_name": "Sugar",
        "why_hidden": "Maltodextrin is used instead of sugar to avoid listing sugar directly on labels.",
        "risk": "Acts like sugar in the body and can spike blood glucose levels."
    },
    "high fructose corn syrup": {
        "hidden_name": "Sugar",
        "why_hidden": "Used to sweeten products cheaply without calling it sugar.",
        "risk": "Increases risk of gestational diabetes and excessive weight gain."
    },
    "aspartame": {
        "hidden_name": "Artificial Sweetener",
        "why_hidden": "Marketed as a diet-friendly ingredient instead of sugar.",
        "risk": "May cause headaches and is controversial during pregnancy."
    }
}


INGREDIENT_IMPACT = {
    "water": {
        "risk_level": "Safe",
        "impact": "Essential for hydration and fetal development.",
        "advice": "Drink adequate water daily."
    },
    "sugar": {
        "risk_level": "High",
        "impact": "Excess sugar can increase the risk of gestational diabetes.",
        "advice": "Avoid added sugars and limit intake."
    },
    "maltodextrin": {
        "risk_level": "High",
        "impact": "Rapidly raises blood sugar levels and stresses insulin response.",
        "advice": "Avoid during pregnancy, especially if diabetic."
    },
    "palm oil": {
        "risk_level": "Moderate",
        "impact": "High saturated fat may affect heart health if consumed often.",
        "advice": "Limit intake and balance with healthier fats."
    }
}


SAFER_ALTERNATIVES = {
    "maltodextrin": [
        {
            "alternative": "Stevia",
            "reason": "Natural sweetener with minimal impact on blood sugar."
        },
        {
            "alternative": "Dates powder",
            "reason": "Natural source of sweetness with fiber and nutrients."
        }
    ],
    "sugar": [
        {
            "alternative": "Honey (small amounts)",
            "reason": "Natural sweetener with antioxidants."
        },
        {
            "alternative": "Jaggery",
            "reason": "Less processed and contains trace minerals."
        }
    ],
    "palm oil": [
        {
            "alternative": "Olive oil",
            "reason": "Heart-healthy fats and antioxidants."
        },
        {
            "alternative": "Sunflower oil",
            "reason": "Lower saturated fat content."
        }
    ]
}
# -------------------------
# CREATE ACCOUNT (SIGNUP)
# -------------------------
@api_view(['POST'])
@permission_classes([AllowAny])  # 🔥 VERY IMPORTANT
def create_account(request):
    print("🔥 RAW REQUEST.DATA =", request.data)

    full_name = request.data.get('full_name')
    email = request.data.get('email')
    password = request.data.get('password')
    pregnancy_week = request.data.get('pregnancy_week')

    # ✅ Basic validation
    if not full_name or not email or not password:
        return Response({
            "status": False,
            "message": "Required fields missing"
        }, status=400)

    # 🔐 PASSWORD STRENGTH VALIDATION (IMPORTANT)
    password_regex = r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$'
    if not re.match(password_regex, password):
        return Response({
            "status": False,
            "message": (
                "Password must be at least 8 characters long and include "
                "uppercase, lowercase, number, and special character"
            )
        }, status=400)

    # ✅ Pregnancy week validation (OPTIONAL but must be valid)
    if pregnancy_week not in [None, ""]:
        try:
            pregnancy_week = int(pregnancy_week)
            if pregnancy_week < 1 or pregnancy_week > 42:
                return Response({
                    "status": False,
                    "message": "Pregnancy week must be between 1 and 42"
                }, status=400)
        except ValueError:
            return Response({
                "status": False,
                "message": "Invalid pregnancy week"
            }, status=400)
    else:
        pregnancy_week = None

    # ✅ Check if user already exists
    if User.objects.filter(email=email).exists() or AuthUser.objects.filter(username=email).exists():
        return Response({
            "status": False,
            "message": "Email already registered"
        }, status=409)

    # ✅ Create Django auth user (JWT uses this)
    auth_user = AuthUser.objects.create_user(
        username=email,
        email=email,
        password=password
    )

    # ✅ Create custom user profile
    user = User.objects.create(
        full_name=full_name,
        email=email,
        password=auth_user.password,  # hashed password
        pregnancy_week=pregnancy_week
    )

    return Response({
        "status": True,
        "message": "Account created successfully",
        "user_id": user.id
    }, status=201)


# -------------------------
# RESET PASSWORD
# -------------------------
@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({
            "status": False,
            "message": "Email and new password are required"
        }, status=400)

    # 1. Validate Password Strength (Using same regex as signup)
    password_regex = r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$'
    if not re.match(password_regex, password):
        return Response({
            "status": False,
            "message": (
                "Password must be at least 8 characters long and include "
                "uppercase, lowercase, number, and special character"
            )
        }, status=400)

    # 2. Check if user exists (Django Auth User)
    try:
        auth_user = AuthUser.objects.get(username=email)
    except AuthUser.DoesNotExist:
        return Response({
            "status": False,
            "message": "Email not registered"
        }, status=404)

    # 3. Update Django Auth User Password
    auth_user.set_password(password)
    auth_user.save()

    # 4. Update Custom User Password (if stored separately)
    try:
        user = User.objects.get(email=email)
        user.password = auth_user.password # Keep them in sync (hashed)
        user.save()
    except User.DoesNotExist:
        pass # Should not happen if data is consistent

    return Response({
        "status": True,
        "message": "Password reset successful"
    }, status=200)



# -------------------------
# LOGIN (JWT TOKEN)
# -------------------------
@api_view(['POST'])
@permission_classes([AllowAny])  # ✅ VERY IMPORTANT
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({
            "status": False,
            "message": "Email and password required"
        }, status=400)

    # authenticate using Django auth user
    try:
        auth_user = AuthUser.objects.get(username=email)
    except AuthUser.DoesNotExist:
        return Response({
            "status": False,
            "message": "User not found"
        }, status=401)

    if not auth_user.check_password(password):
        return Response({
            "status": False,
            "message": "Invalid password"
        }, status=401)

    # generate JWT token
    refresh = RefreshToken.for_user(auth_user)

    # fetch custom user profile
    user = User.objects.get(email=email)

    return Response({
        "status": True,
        "message": "Login successful",
        "access_token": str(refresh.access_token),
        "user_id": user.id,
        "full_name": user.full_name,
        "pregnancy_week": user.pregnancy_week
    }, status=200)


# -------------------------
# PROFILE (JWT PROTECTED)
# -------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    auth_user = request.user

    try:
        user = User.objects.get(email=auth_user.email)
    except User.DoesNotExist:
        return Response({"status": False, "message": "Profile not found"}, status=404)

    profile_pic_url = None
    if user.profile_pic:
        profile_pic_url = request.build_absolute_uri(user.profile_pic.url)

    return Response({
        "status": True,
        "full_name": user.full_name,
        "email": user.email,
        "pregnancy_week": user.pregnancy_week,
        "allergies": user.allergies,
        "profile_pic": profile_pic_url
    })
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    auth_user = request.user

    try:
        user = User.objects.get(email=auth_user.email)
    except User.DoesNotExist:
        return Response({"status": False, "message": "Profile not found"}, status=404)

    if 'full_name' in request.data:
        user.full_name = request.data.get('full_name')

    if 'pregnancy_week' in request.data:
        user.pregnancy_week = request.data.get('pregnancy_week')

    if 'allergies' in request.data:
        user.allergies = request.data.get('allergies')

    if 'profile_pic' in request.FILES:
        user.profile_pic = request.FILES['profile_pic']

    user.save()

    return Response({
        "status": True,
        "message": "Profile updated successfully"
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_scan(request):
    auth_user = request.user

    try:
        user = User.objects.get(email=auth_user.email)
    except User.DoesNotExist:
        return Response({
            "status": False,
            "message": "User profile not found"
        }, status=404)

    product_name = request.data.get('product_name')
    ingredients_text = request.data.get('ingredients_text')

    safe_count = request.data.get('safe_count', 0)
    moderate_count = request.data.get('moderate_count', 0)
    dangerous_count = request.data.get('dangerous_count', 0)

    # ✅ VALIDATION
    if not ingredients_text:
        return Response({
            "status": False,
            "message": "Ingredients are required"
        }, status=400)

    # ✅ INGREDIENT COUNT LOGIC
    ingredient_list = [
        i.strip() for i in ingredients_text.split(',')
        if i.strip()
    ]
    total_ingredients = len(ingredient_list)

    # ✅ SAVE SCAN
    scan = Scan.objects.create(
        user=user,
        product_name=product_name,
        ingredients_text=ingredients_text,
        total_ingredients=total_ingredients,  # 👈 IMPORTANT
        safe_count=safe_count,
        moderate_count=moderate_count,
        dangerous_count=dangerous_count
    )

    return Response({
        "status": True,
        "message": "Scan saved successfully",
        "scan_id": scan.id,
        "ingredient_count": total_ingredients
    }, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def scan_history(request):
    try:
        user = User.objects.get(email=request.user.email)
    except User.DoesNotExist:
        return Response({
            "status": False,
            "message": "User profile not found"
        }, status=404)

    scans = Scan.objects.filter(user=user).order_by('-created_at')

    data = []
    for scan in scans:
        data.append({
            "scan_id": scan.id,
            "product_name": scan.product_name,
            "ingredient_count": scan.total_ingredients,
            "scan_date": scan.created_at.strftime("%b %d, %Y")
        })

    return Response({
        "status": True,
        "total_scans": scans.count(),
        "scans": data
    }, status=200)



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_ingredients(request):
    ingredients_text = request.data.get('ingredients_text')

    if not ingredients_text:
        return Response({
            "status": False,
            "message": "Ingredients text is required"
        })

    ingredients = [i.strip().lower() for i in ingredients_text.split(",")]

    results = []
    safe_count = 0
    moderate_count = 0
    dangerous_count = 0

    for ingredient in ingredients:
        if ingredient in DANGEROUS_INGREDIENTS:
            category = "Dangerous"
            dangerous_count += 1
        elif ingredient in MODERATE_INGREDIENTS:
            category = "Moderate"
            moderate_count += 1
        else:
            category = "Safe"
            safe_count += 1

        results.append({
            "ingredient": ingredient,
            "category": category
        })

    return Response({
        "status": True,
        "safe_count": safe_count,
        "moderate_count": moderate_count,
        "dangerous_count": dangerous_count,
        "ingredients": results
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ingredient_details(request):
    ingredient = request.query_params.get('ingredient')

    if not ingredient:
        return Response({
            "status": False,
            "message": "Ingredient name is required"
        })

    ingredient_key = ingredient.lower()

    if ingredient_key not in INGREDIENT_DETAILS:
        return Response({
            "status": False,
            "message": "Ingredient details not found"
        })

    details = INGREDIENT_DETAILS[ingredient_key]

    return Response({
        "status": True,
        "ingredient": ingredient_key,
        "category": details["category"],
        "description": details["description"],
        "impact": details["impact"]
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def hidden_ingredient(request):
    ingredient = request.query_params.get('ingredient')

    if not ingredient:
        return Response({
            "status": False,
            "message": "Ingredient name is required"
        })

    key = ingredient.lower()

    if key not in HIDDEN_INGREDIENTS:
        return Response({
            "status": False,
            "message": "No hidden ingredient information found"
        })

    hidden = HIDDEN_INGREDIENTS[key]

    return Response({
        "status": True,
        "ingredient": key,
        "hidden_as": hidden["hidden_name"],
        "why_hidden": hidden["why_hidden"],
        "risk": hidden["risk"]
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ingredient_impact(request):
    ingredient = request.query_params.get('ingredient')

    if not ingredient:
        return Response({
            "status": False,
            "message": "Ingredient name is required"
        })

    key = ingredient.lower()

    if key not in INGREDIENT_IMPACT:
        return Response({
            "status": False,
            "message": "Impact information not found"
        })

    impact = INGREDIENT_IMPACT[key]

    return Response({
        "status": True,
        "ingredient": key,
        "risk_level": impact["risk_level"],
        "impact": impact["impact"],
        "advice": impact["advice"]
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def safer_alternatives(request):
    ingredient = request.query_params.get('ingredient')

    if not ingredient:
        return Response({
            "status": False,
            "message": "Ingredient name is required"
        })

    key = ingredient.lower()

    if key not in SAFER_ALTERNATIVES:
        return Response({
            "status": False,
            "message": "No safer alternatives found"
        })

    return Response({
        "status": True,
        "ingredient": key,
        "alternatives": SAFER_ALTERNATIVES[key]
    })

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_scan(request):
    scan_id = request.query_params.get('scan_id')

    if not scan_id:
        return Response({
            "status": False,
            "message": "scan_id is required"
        }, status=400)

    try:
        scan = Scan.objects.get(
            id=scan_id,
            user__email=request.user.email
        )
    except Scan.DoesNotExist:
        return Response({
            "status": False,
            "message": "Scan not found or not authorized"
        }, status=404)

    scan.delete()

    return Response({
        "status": True,
        "message": "Scan deleted successfully"
    }, status=200)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def scan_detail(request):
    scan_id = request.query_params.get('scan_id')

    if not scan_id:
        return Response({
            "status": False,
            "message": "scan_id is required"
        }, status=400)

    try:
        scan = Scan.objects.get(
            id=scan_id,
            user__email=request.user.email
        )
    except Scan.DoesNotExist:
        return Response({
            "status": False,
            "message": "Scan not found"
        }, status=404)

    return Response({
        "status": True,
        "product_name": scan.product_name,
        "ingredients_text": scan.ingredients_text,
        "safe_count": scan.safe_count,
        "moderate_count": scan.moderate_count,
        "dangerous_count": scan.dangerous_count
    }, status=200)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def monthly_report(request):

    # 🔐 Logged-in user
    auth_user = request.user

    try:
        user = User.objects.get(email=auth_user.email)
    except User.DoesNotExist:
        return Response({
            "status": False,
            "message": "User profile not found"
        }, status=404)

    # 📅 Get month from query param
    month_param = request.query_params.get('month')  # ex: 2026-01

    if month_param:
        try:
            year, month = map(int, month_param.split('-'))
        except ValueError:
            return Response({
                "status": False,
                "message": "Invalid month format. Use YYYY-MM"
            }, status=400)
    else:
        # ✅ If month not provided → current month
        now = datetime.now()
        year = now.year
        month = now.month

    # 📆 Filter scans by month
    scans = Scan.objects.filter(
        user=user,
        created_at__year=year,
        created_at__month=month
    )

    # 1️⃣ Total scans
    total_scans = scans.count()

    # 2️⃣ Total ingredients
    total_ingredients = scans.aggregate(
        total=Sum('total_ingredients')
    )['total'] or 0

    # 3️⃣ Risk distribution
    risk_data = scans.aggregate(
        safe=Sum('safe_count'),
        moderate=Sum('moderate_count'),
        dangerous=Sum('dangerous_count')
    )

    safe_count = risk_data['safe'] or 0
    moderate_count = risk_data['moderate'] or 0
    dangerous_count = risk_data['dangerous'] or 0

    # 4️⃣ Most frequent ingredients
    ingredient_counter = Counter()

    for scan in scans:
        if scan.ingredients_text:
            ingredients = [
                i.strip().lower()
                for i in scan.ingredients_text.split(',')
                if i.strip()
            ]
            ingredient_counter.update(ingredients)

    top_ingredients = [
        {
            "ingredient": name,
            "count": count
        }
        for name, count in ingredient_counter.most_common(5)
    ]

    # 📦 Final response
    return Response({
        "status": True,
        "month": f"{year}-{str(month).zfill(2)}",
        "total_scans": total_scans,
        "total_ingredients": total_ingredients,
        "risk_distribution": {
            "safe": safe_count,
            "moderate": moderate_count,
            "dangerous": dangerous_count
        },
        "most_frequent_ingredients": top_ingredients
    }, status=200)

# ===============================
# ML INGREDIENT RISK PREDICTION
# ===============================
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ml_predict_ingredient_risk(request):
    """
    Input  : ingredient name
    Output : ONLY risk value from dataset
    """

    ingredient = request.data.get('ingredient')

    if not ingredient:
        return Response({
            "status": False,
            "message": "Ingredient is required"
        }, status=400)

    ingredient = ingredient.lower().strip()

    vec = INGREDIENT_VECTORIZER.transform([ingredient])
    pred = INGREDIENT_MODEL.predict(vec)

    risk_value = RISK_ENCODER.inverse_transform(pred)[0]

    return Response({
        "status": True,
        "ingredient": ingredient,
        "risk_level": risk_value
    }, status=200)
