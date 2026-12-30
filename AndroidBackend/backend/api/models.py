from django.db import models


class User(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)

    pregnancy_week = models.IntegerField(null=True, blank=True)

    # User-editable profile fields
    allergies = models.TextField(null=True, blank=True)
    profile_pic = models.ImageField(upload_to='profile/', null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class Scan(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    product_name = models.CharField(max_length=255, null=True, blank=True)
    ingredients_text = models.TextField()
    total_ingredients = models.IntegerField(default=0)


    safe_count = models.IntegerField(default=0)
    moderate_count = models.IntegerField(default=0)
    dangerous_count = models.IntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.created_at}"
