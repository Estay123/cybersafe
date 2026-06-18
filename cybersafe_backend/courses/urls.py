from django.urls import path
from . import views

urlpatterns = [
    path('', views.CourseListView.as_view(), name='course-list'),
    path('<slug:slug>/', views.CourseDetailView.as_view(), name='course-detail'),
    path('<slug:course_slug>/lessons/<slug:lesson_slug>/', views.lesson_detail_view, name='lesson-detail'),
    path('<slug:course_slug>/lessons/<slug:lesson_slug>/complete/', views.mark_lesson_complete, name='lesson-complete'),
]
