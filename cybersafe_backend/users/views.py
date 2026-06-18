from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.utils import timezone
from .models import CustomUser, UserProgress, Badge
from .serializers import (RegisterSerializer, LoginSerializer,
                          UserProfileSerializer, BadgeSerializer, UserProgressSerializer)

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': UserProfileSerializer(user).data
        }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']
    token, _ = Token.objects.get_or_create(user=user)
    user.last_active = timezone.now().date()
    user.save(update_fields=['last_active'])
    return Response({
        'token': token.key,
        'user': UserProfileSerializer(user).data
    })

@api_view(['POST'])
def logout_view(request):
    request.user.auth_token.delete()
    return Response({'detail': 'Вы вышли из системы'})

@api_view(['GET', 'PATCH'])
def profile_view(request):
    if request.method == 'GET':
        return Response(UserProfileSerializer(request.user).data)
    serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)

@api_view(['GET'])
def leaderboard_view(request):
    top_users = CustomUser.objects.order_by('-total_points')[:10]
    data = [
        {
            'rank': i + 1,
            'username': u.username,
            'total_points': u.total_points,
            'completed_courses': u.progress.filter(is_completed=True).count(),
        }
        for i, u in enumerate(top_users)
    ]
    return Response(data)

@api_view(['GET'])
def my_progress_view(request):
    progress = UserProgress.objects.filter(user=request.user).select_related('course')
    badges = Badge.objects.filter(user=request.user)
    return Response({
        'progress': UserProgressSerializer(progress, many=True).data,
        'badges': BadgeSerializer(badges, many=True).data,
        'total_points': request.user.total_points,
        'streak_days': request.user.streak_days,
    })
