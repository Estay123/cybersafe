from rest_framework import generics
from .models import Game
from .serializers import GameSerializer


class GameListView(generics.ListAPIView):
    """GET /api/games/  — 所有已发布游戏"""
    serializer_class = GameSerializer

    def get_queryset(self):
        return Game.objects.filter(is_published=True)


class GameDetailView(generics.RetrieveAPIView):
    """GET /api/games/<slug>/  — 单个游戏详情"""
    serializer_class = GameSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Game.objects.filter(is_published=True)
