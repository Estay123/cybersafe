from django.urls import path
from . import views

urlpatterns = [
    path('lesson/<slug:lesson_slug>/', views.quiz_detail_view, name='quiz-detail'),
    path('<int:quiz_id>/submit/', views.submit_quiz_view, name='quiz-submit'),
    path('my-attempts/', views.my_attempts_view, name='my-attempts'),
]
