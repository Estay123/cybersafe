from rest_framework import generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Course, Lesson
from .serializers import CourseListSerializer, CourseDetailSerializer, LessonSerializer
from users.models import UserProgress

class CourseListView(generics.ListAPIView):
    queryset = Course.objects.filter(is_published=True)
    serializer_class = CourseListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        difficulty = self.request.query_params.get('difficulty')
        if category:
            qs = qs.filter(category=category)
        if difficulty:
            qs = qs.filter(difficulty=difficulty)
        return qs

class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.filter(is_published=True)
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

@api_view(['GET'])
def lesson_detail_view(request, course_slug, lesson_slug):
    course = get_object_or_404(Course, slug=course_slug, is_published=True)
    lesson = get_object_or_404(Lesson, course=course, slug=lesson_slug, is_published=True)
    return Response(LessonSerializer(lesson).data)

@api_view(['POST'])
def mark_lesson_complete(request, course_slug, lesson_slug):
    course = get_object_or_404(Course, slug=course_slug)
    lesson = get_object_or_404(Lesson, course=course, slug=lesson_slug)
    progress, created = UserProgress.objects.get_or_create(
        user=request.user, course=course
    )
    progress.completed_lessons.add(lesson)
    points_earned = lesson.points_reward
    if progress.completion_percentage == 100 and not progress.is_completed:
        progress.is_completed = True
        progress.completed_at = timezone.now()
        points_earned += course.points_reward
    progress.points_earned += lesson.points_reward
    progress.save()
    request.user.total_points += points_earned
    request.user.save(update_fields=['total_points'])
    return Response({
        'completion_percentage': progress.completion_percentage,
        'is_completed': progress.is_completed,
        'points_earned': points_earned,
        'total_points': request.user.total_points,
    })
