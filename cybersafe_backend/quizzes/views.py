from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status, permissions
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Quiz, Question, Answer, QuizAttempt, QuizAnswer
from .serializers import (QuizSerializer, QuizSubmitSerializer,
                          QuizAttemptResultSerializer, QuestionWithExplanationSerializer)

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def quiz_detail_view(request, lesson_slug):
    quiz = get_object_or_404(Quiz, lesson__slug=lesson_slug)
    return Response(QuizSerializer(quiz).data)

@api_view(['POST'])
def submit_quiz_view(request, quiz_id):
    quiz = get_object_or_404(Quiz, id=quiz_id)
    serializer = QuizSubmitSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    attempt = QuizAttempt.objects.create(
        user=request.user,
        quiz=quiz,
        time_taken_seconds=serializer.validated_data.get('time_taken_seconds'),
    )

    total_score = 0
    max_score = 0
    results = []

    for answer_data in serializer.validated_data['answers']:
        question = get_object_or_404(Question, id=answer_data['question_id'], quiz=quiz)
        selected_ids = answer_data['answer_ids']
        selected_answers = Answer.objects.filter(id__in=selected_ids, question=question)
        correct_answers = question.answers.filter(is_correct=True)
        correct_ids = set(correct_answers.values_list('id', flat=True))
        is_correct = set(selected_ids) == correct_ids
        points_earned = question.points if is_correct else 0
        total_score += points_earned
        max_score += question.points

        quiz_answer = QuizAnswer.objects.create(
            attempt=attempt, question=question,
            is_correct=is_correct, points_earned=points_earned,
        )
        quiz_answer.selected_answers.set(selected_answers)
        results.append({
            'question_id': question.id,
            'is_correct': is_correct,
            'points_earned': points_earned,
            'explanation': question.explanation,
            'correct_answer_ids': list(correct_ids),
        })

    passed = max_score > 0 and (total_score / max_score * 100) >= quiz.passing_score
    attempt.score = total_score
    attempt.max_score = max_score
    attempt.passed = passed
    attempt.completed_at = timezone.now()
    attempt.save()

    if passed:
        request.user.total_points += total_score
        request.user.save(update_fields=['total_points'])

    return Response({
        'attempt': QuizAttemptResultSerializer(attempt).data,
        'results': results,
        'passed': passed,
    }, status=status.HTTP_201_CREATED)

@api_view(['GET'])
def my_attempts_view(request):
    attempts = QuizAttempt.objects.filter(
        user=request.user, completed_at__isnull=False
    ).order_by('-completed_at')[:20]
    return Response(QuizAttemptResultSerializer(attempts, many=True).data)
