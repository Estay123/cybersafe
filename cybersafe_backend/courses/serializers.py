from rest_framework import serializers
from .models import Course, Lesson
# 🟢 跨应用引入：直接抓取你健全的 quizzes 模型
from quizzes.models import Quiz, Question, Answer

# ==========================================
# 🎮 QUIZ 嵌套数据管道（解构你专业的三层测验架构）
# ==========================================

class QuizAnswerSerializer(serializers.ModelSerializer):
    """最底层：解析每个题目的多语言选项"""
    class Meta:
        model = Answer
        fields = ('id', 'text', 'text_kz', 'is_correct', 'order')


class QuizQuestionSerializer(serializers.ModelSerializer):
    """中间层：解析题干，并嵌套选项列表 (answers)"""
    # 利用 Question 模型里定义的 related_name='answers' 抓取选项
    answers = QuizAnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = (
            'id', 'question_type', 'text', 'text_kz', 
            'explanation', 'explanation_kz', 'order', 'points', 'answers'
        )


class LessonQuizSerializer(serializers.ModelSerializer):
    """顶层：解析整个测验，并嵌套题目列表 (questions)"""
    # 利用 Quiz 模型里定义的 related_name='questions' 抓取题目
    questions = QuizQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ('id', 'title', 'passing_score', 'time_limit_minutes', 'questions')


# ==========================================
# 📚 COURSE & LESSON 核心序列化器（对齐你原有的所有逻辑）
# ==========================================

class LessonSerializer(serializers.ModelSerializer):
    # 🎯 核心联动：直接利用 quizzes.Quiz 中绑定的 related_name='quiz' 反向抓取测验数据
    # 如果测验不存在（某些课没有测验），DRF 会极其聪明地返回 null，绝对不会报错
    quiz = LessonQuizSerializer(read_only=True)

    class Meta:
        model = Lesson
        # 🟢 在你原有的元组末尾，完美挂载 'quiz' 节点
        fields = ('id', 'title', 'title_kz', 'slug', 'lesson_type',
                  'content', 'content_kz', 'video_url', 'order',
                  'points_reward', 'duration_minutes', 'quiz')


class LessonListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ('id', 'title', 'title_kz', 'slug', 'lesson_type',
                  'order', 'points_reward', 'duration_minutes')


class CourseListSerializer(serializers.ModelSerializer):
    lessons_count = serializers.ReadOnlyField()

    class Meta:
        model = Course
        fields = ('id', 'title', 'title_kz', 'slug', 'description',
                  'description_kz', 'category', 'difficulty', 'icon_emoji',
                  'lessons_count', 'points_reward', 'estimated_minutes', 'thumbnail')


class CourseDetailSerializer(serializers.ModelSerializer):
    lessons = LessonListSerializer(many=True, read_only=True)
    lessons_count = serializers.ReadOnlyField()

    class Meta:
        model = Course
        fields = ('id', 'title', 'title_kz', 'slug', 'description',
                  'description_kz', 'category', 'difficulty', 'icon_emoji',
                  'lessons', 'lessons_count', 'points_reward', 'estimated_minutes',
                  'thumbnail', 'created_at')