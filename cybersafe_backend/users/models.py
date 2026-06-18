from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    GRADE_CHOICES = [(i, f'{i} класс') for i in range(4, 12)]
    
    age = models.PositiveSmallIntegerField(null=True, blank=True)
    grade = models.PositiveSmallIntegerField(choices=GRADE_CHOICES, null=True, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    total_points = models.PositiveIntegerField(default=0)
    streak_days = models.PositiveIntegerField(default=0)
    last_active = models.DateField(null=True, blank=True)
    
    class Meta:
        verbose_name = 'Пользователь'
        verbose_name_plural = 'Пользователи'

    def __str__(self):
        return self.username

class UserProgress(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='progress')
    course = models.ForeignKey('courses.Course', on_delete=models.CASCADE)
    completed_lessons = models.ManyToManyField('courses.Lesson', blank=True)
    is_completed = models.BooleanField(default=False)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    points_earned = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ('user', 'course')
        verbose_name = 'Прогресс пользователя'

    def __str__(self):
        return f'{self.user.username} — {self.course.title}'

    @property
    def completion_percentage(self):
        total = self.course.lessons.count()
        if total == 0:
            return 0
        return int((self.completed_lessons.count() / total) * 100)

class Badge(models.Model):
    BADGE_TYPES = [
        ('first_lesson', 'Первый урок'),
        ('course_complete', 'Курс пройден'),
        ('quiz_master', 'Мастер тестов'),
        ('streak_7', '7 дней подряд'),
        ('all_courses', 'Все курсы'),
    ]
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='badges')
    badge_type = models.CharField(max_length=50, choices=BADGE_TYPES)
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'badge_type')
        verbose_name = 'Значок'
