from django.db import models

# ==========================================
# 📚 1. 核心课程大类模型 (Course)
# ==========================================
class Course(models.Model):
    DIFFICULTY_CHOICES = [
        ('beginner', 'Начинающий'),
        ('intermediate', 'Средний'),
        ('advanced', 'Продвинутый'),
    ]
    CATEGORY_CHOICES = [
        ('passwords', 'Пароли и аутентификация'),
        ('phishing', 'Фишинг и мошенничество'),
        ('privacy', 'Личные данные и конфиденциальность'),
        ('malware', 'Вирусы и вредоносное ПО'),
        ('social', 'Безопасность в соцсетях'),
    ]

    title = models.CharField(max_length=200)
    title_kz = models.CharField(max_length=200, blank=True)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    description_kz = models.TextField(blank=True)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='beginner')
    thumbnail = models.ImageField(upload_to='courses/', null=True, blank=True)
    icon_emoji = models.CharField(max_length=10, default='🔐')
    order = models.PositiveSmallIntegerField(default=0)
    points_reward = models.PositiveIntegerField(default=100)
    estimated_minutes = models.PositiveIntegerField(default=20)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']
        verbose_name = 'Курс'
        verbose_name_plural = 'Курсы'

    def __str__(self):
        return self.title

    @property
    def lessons_count(self):
        return self.lessons.count()


# ==========================================
# 🎮 2. 完全独立的外部游戏舱模型 (GameSimulation)
# ==========================================
class GameSimulation(models.Model):
    GAME_TYPES = [
        ('passwords', 'Симулятор паролей (ТТД)'),
        ('phishing', 'Детектив фишинга (Поиск улик)'),
    ]

    title = models.CharField(max_length=200, verbose_name="Название симулятора")
    game_type = models.CharField(max_length=30, choices=GAME_TYPES, verbose_name="Тип игры")
    
    # 💡 核心解耦：用 JSON 存储每一关的独特配置
    config_data = models.JSONField(
        default=dict, 
        blank=True, 
        verbose_name="Конфигурация игры (JSON)"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Игровой симулятор'
        verbose_name_plural = 'Игровые симуляторы'

    def __str__(self):
        return f"[{self.get_game_type_display()}] — {self.title}"


# ==========================================
# 📖 3. 课时理论模型 (Lesson - 纵向铺开的核心)
# ==========================================
class Lesson(models.Model):
    LESSON_TYPES = [
        ('theory', 'Теория'),
        ('video', 'Видео'),
        ('interactive', 'Интерактив'),
        ('quiz', 'Тест'),
    ]

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons')
    title = models.CharField(max_length=200)
    title_kz = models.CharField(max_length=200, blank=True)
    slug = models.SlugField()
    lesson_type = models.CharField(max_length=20, choices=LESSON_TYPES, default='theory')
    content = models.TextField()
    content_kz = models.TextField(blank=True)
    video_url = models.URLField(blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    points_reward = models.PositiveIntegerField(default=10)
    duration_minutes = models.PositiveSmallIntegerField(default=5)
    is_published = models.BooleanField(default=True)
    
    # 🎯 完美建立关联：右括号已闭合
    game_simulation = models.ForeignKey(
        GameSimulation, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='connected_lessons',
        verbose_name="Привязанная игра"
    )

    class Meta:
        ordering = ['order']
        unique_together = ('course', 'slug')
        verbose_name = 'Урок'
        verbose_name_plural = 'Уроки'

    def __str__(self):
        return f'{self.course.title} — {self.title}'