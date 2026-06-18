from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, UserProgress, Badge

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'age', 'grade', 'total_points', 'streak_days')
    fieldsets = UserAdmin.fieldsets + (
        ('Профиль', {'fields': ('age', 'grade', 'avatar', 'total_points', 'streak_days')}),
    )

@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'course', 'completion_percentage', 'is_completed')

@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ('user', 'badge_type', 'earned_at')
