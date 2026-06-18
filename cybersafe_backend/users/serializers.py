from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import CustomUser, UserProgress, Badge

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ('username', 'email', 'password', 'password2', 'age', 'grade')

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Пароли не совпадают'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        user = CustomUser.objects.create_user(**validated_data)
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(**data)
        if not user:
            raise serializers.ValidationError('Неверный логин или пароль')
        data['user'] = user
        return data

class UserProfileSerializer(serializers.ModelSerializer):
    badges_count = serializers.SerializerMethodField()
    completed_courses = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ('id', 'username', 'email', 'age', 'grade', 'total_points',
                  'streak_days', 'avatar', 'badges_count', 'completed_courses')
        read_only_fields = ('total_points', 'streak_days')

    def get_badges_count(self, obj):
        return obj.badges.count()

    def get_completed_courses(self, obj):
        return obj.progress.filter(is_completed=True).count()

class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ('badge_type', 'earned_at')

class UserProgressSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_slug = serializers.CharField(source='course.slug', read_only=True)
    completion_percentage = serializers.ReadOnlyField()

    class Meta:
        model = UserProgress
        fields = ('course_title', 'course_slug', 'completion_percentage',
                  'is_completed', 'points_earned', 'started_at', 'completed_at')
