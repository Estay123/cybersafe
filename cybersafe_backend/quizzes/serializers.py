from rest_framework import serializers
from .models import Quiz, Question, Answer, QuizAttempt, QuizAnswer

class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ('id', 'text', 'text_kz', 'order')

class AnswerWithCorrectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ('id', 'text', 'text_kz', 'is_correct', 'order')

class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ('id', 'question_type', 'text', 'text_kz', 'answers', 'order', 'points')

class QuestionWithExplanationSerializer(serializers.ModelSerializer):
    answers = AnswerWithCorrectSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ('id', 'question_type', 'text', 'text_kz', 'answers',
                  'explanation', 'explanation_kz', 'order', 'points')

class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    questions_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ('id', 'title', 'passing_score', 'time_limit_minutes',
                  'questions', 'questions_count')

    def get_questions_count(self, obj):
        return obj.questions.count()

class SubmitAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    answer_ids = serializers.ListField(child=serializers.IntegerField())

class QuizSubmitSerializer(serializers.Serializer):
    answers = SubmitAnswerSerializer(many=True)
    time_taken_seconds = serializers.IntegerField(required=False)

class QuizAttemptResultSerializer(serializers.ModelSerializer):
    percentage = serializers.ReadOnlyField()
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = QuizAttempt
        fields = ('id', 'quiz_title', 'score', 'max_score', 'percentage',
                  'passed', 'started_at', 'completed_at', 'time_taken_seconds')
