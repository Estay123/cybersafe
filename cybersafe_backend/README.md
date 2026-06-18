# CyberSafe KZ — Backend (Django)

Образовательная платформа по кибербезопасности для подростков 10–16 лет.

## Быстрый старт

```bash
pip install django djangorestframework django-cors-headers Pillow
python manage.py migrate
python manage.py seed_data        # загрузить 5 курсов с тестами
python manage.py createsuperuser  # создать администратора
python manage.py runserver
```

Открой: http://127.0.0.1:8000/admin/  
Логин по умолчанию: `admin` / `admin123`

---

## Структура проекта

```
cybersafe_backend/
├── cybersafe_backend/   # Настройки, главный urls.py
├── users/               # Пользователи, прогресс, значки
├── courses/             # Курсы и уроки
└── quizzes/             # Тесты и результаты
```

---

## API Endpoints

### Авторизация
| Метод | URL | Описание |
|---|---|---|
| POST | `/api/users/register/` | Регистрация |
| POST | `/api/users/login/` | Вход, возвращает token |
| POST | `/api/users/logout/` | Выход |
| GET/PATCH | `/api/users/profile/` | Профиль пользователя |
| GET | `/api/users/leaderboard/` | Таблица лидеров |
| GET | `/api/users/my-progress/` | Мой прогресс и значки |

### Курсы
| Метод | URL | Описание |
|---|---|---|
| GET | `/api/courses/` | Список всех курсов |
| GET | `/api/courses/?category=passwords` | Фильтрация по теме |
| GET | `/api/courses/{slug}/` | Детали курса |
| GET | `/api/courses/{slug}/lessons/{slug}/` | Контент урока |
| POST | `/api/courses/{slug}/lessons/{slug}/complete/` | Отметить урок выполненным |

### Тесты
| Метод | URL | Описание |
|---|---|---|
| GET | `/api/quizzes/lesson/{slug}/` | Получить тест для урока |
| POST | `/api/quizzes/{id}/submit/` | Отправить ответы |
| GET | `/api/quizzes/my-attempts/` | История попыток |

---

## Аутентификация

Все защищённые запросы требуют заголовок:
```
Authorization: Token <ваш_токен>
```

---

## 5 курсов в базе данных

| # | Курс | Уроков | Тест |
|---|---|---|---|
| 1 | 🔐 Пароли и аутентификация | 3 | ✅ |
| 2 | 🎣 Фишинг и мошенничество | 3 | ✅ |
| 3 | 🛡️ Личные данные и конфиденциальность | 2 | ✅ |
| 4 | 🦠 Вирусы и вредоносное ПО | 2 | ✅ |
| 5 | 📱 Безопасность в соцсетях | 2 | ✅ |

---

## Модели данных

- **CustomUser** — пользователь с очками, streak, значками
- **Course** — курс (поддержка казахского языка: `title_kz`)
- **Lesson** — урок (theory / video / interactive / quiz)
- **Quiz / Question / Answer** — система тестирования
- **UserProgress** — прогресс по курсам, completion %
- **QuizAttempt** — история попыток с детальными результатами
- **Badge** — система достижений
