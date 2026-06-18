from django.contrib import admin
from .models import Game


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display = ('title', 'game_type', 'difficulty', 'points_reward', 'order', 'is_published')
    list_filter = ('game_type', 'difficulty', 'is_published')
    search_fields = ('title', 'title_kz')
    prepopulated_fields = {'slug': ('title',)}
