from django.db import models


# ==========================================
# 🎮 完全独立的游戏模型（不挂在 Lesson 下面）
# 游戏自成一套数据，前端通过 /api/games/ 单独访问
# ==========================================
class Game(models.Model):
    GAME_TYPES = [
        ('passwords', 'Пароли и аутентификация'),
        ('phishing', 'Фишинг и мошенничество'),
        ('privacy', 'Личные данные'),
        ('malware', 'Вирусы и вредоносное ПО'),
        ('social', 'Безопасность в соцсетях'),
    ]
    DIFFICULTY_CHOICES = [
        ('beginner', 'Начинающий'),
        ('intermediate', 'Средний'),
        ('advanced', 'Продвинутый'),
    ]

    title = models.CharField(max_length=200)
    title_kz = models.CharField(max_length=200, blank=True)
    slug = models.SlugField(unique=True)
    game_type = models.CharField(max_length=30, choices=GAME_TYPES)
    description = models.TextField(blank=True)
    description_kz = models.TextField(blank=True)
    icon_emoji = models.CharField(max_length=10, default='🎮')
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='beginner')
    points_reward = models.PositiveIntegerField(default=50)
    order = models.PositiveSmallIntegerField(default=0)
    # 每个游戏的独特配置（题目内容等），前端可读可不读
    config_data = models.JSONField(default=dict, blank=True)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']
        verbose_name = 'Игра'
        verbose_name_plural = 'Игры'

    def __str__(self):
        return f'[{self.get_game_type_display()}] {self.title}'
