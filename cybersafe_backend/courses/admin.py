from django.contrib import admin
from .models import Course, Lesson

class LessonInline(admin.StackedInline):
    model = Lesson
    extra = 0
    fields = ('title', 'title_kz', 'slug', 'lesson_type', 'content', 'order', 'points_reward', 'duration_minutes', 'is_published')
    prepopulated_fields = {'slug': ('title',)}

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'difficulty', 'is_published', 'order', 'lessons_count')
    list_filter = ('category', 'difficulty', 'is_published')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [LessonInline]

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'course', 'lesson_type', 'order', 'is_published')
    list_filter = ('lesson_type', 'is_published', 'course')
