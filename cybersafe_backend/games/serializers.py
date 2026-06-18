from rest_framework import serializers
from .models import Game


class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = (
            'id', 'title', 'title_kz', 'slug', 'game_type',
            'description', 'description_kz', 'icon_emoji', 'difficulty',
            'points_reward', 'order', 'config_data',
        )
