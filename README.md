# CyberSafe KZ — Образовательная платформа по кибербезопасности

Интерактивная веб-платформа для обучения подростков (10–16 лет) основам
кибербезопасности. Сочетает теоретические курсы, интерактивные игры-симуляторы,
тесты и систему рейтинга. Полностью двуязычная: **русский / казахский**.

> 儿童网络安全教育平台：课程 + 互动游戏 + 测验 + 排行榜，俄/哈双语。

---

## ✨ Возможности / 功能

- **5 курсов** по темам: пароли, фишинг, личные данные, вирусы, соцсети
  （5 门课程，每门含理论 + 测验）
- **5 интерактивных игр** (отдельный Игровой центр):
  - 🔐 Пароли — проверка надёжности пароля в реальном времени
  - 🎣 Фишинг — поиск ловушек в поддельном письме
  - 🔒 Личные данные — сортировка: публично / секрет
  - 🦠 Вирусы — карантин опасных файлов
  - 📱 Соцсети — настройка приватности профиля
- **Тесты** с автоматической проверкой и начислением очков
- **Регистрация / вход** (токен-аутентификация)
- **Таблица лидеров** — рейтинг по очкам, обновляется при прохождении тестов
- **Двуязычный интерфейс** RU / KK
- **Система XP** и прогресса

---

## 🛠 Технологии / 技术栈

**Backend:** Python · Django · Django REST Framework · SQLite
**Frontend:** React · Vite · Tailwind CSS · Framer Motion · Axios · Lucide Icons

---

## 📁 Структура проекта / 项目结构

```
cybersafe/
├── cybersafe_backend/          # Django 后端
│   ├── manage.py
│   ├── cybersafe_backend/       # 配置 settings.py / 主 urls.py
│   ├── users/                   # 用户、登录、排行榜
│   ├── courses/                 # 课程与课时
│   ├── quizzes/                 # 测验、题目、答题记录
│   ├── games/                   # 独立游戏系统
│   ├── seed_courses.py          # 灌课程数据脚本
│   ├── seed_quizzes.py          # 灌测验数据脚本
│   └── seed_games_independent.py# 灌游戏数据脚本
└── frontend/                    # React 前端
    └── src/
        ├── App.jsx              # 主应用与路由
        ├── GameCenter.jsx       # 游戏中心
        ├── MiniGames.jsx        # 5 个游戏组件
        ├── AuthPanel.jsx        # 登录/注册弹窗
        └── Leaderboard.jsx      # 排行榜
```

---

## 🚀 Запуск / 启动

> ⚠️ Backend 和 Frontend 需要**同时运行**（两个终端窗口）。

### 1. Backend (Django)

```bash
cd cybersafe_backend

# 安装依赖
pip install django djangorestframework django-cors-headers Pillow

# 数据库迁移
python manage.py migrate

# 创建管理员账号
python manage.py createsuperuser

# 灌入初始数据（课程、测验、游戏）
python manage.py shell < seed_courses.py
python manage.py shell < seed_quizzes.py
python manage.py shell < seed_games_independent.py

# 启动后端
python manage.py runserver 127.0.0.1:8008
```

后端运行在 `http://127.0.0.1:8008/`
管理后台：`http://127.0.0.1:8008/admin/`

### 2. Frontend (React + Vite)

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端运行在 `http://localhost:5173/`

> 💡 在 WSL 环境下，若浏览器打不开，可用 `npm run dev -- --host` 并访问打印的 Network 地址，
> 或使用 VS Code 的 WSL 扩展自动转发端口。

---

## 🔌 API Endpoints

### Пользователи / 用户
| Метод | URL | Описание |
|---|---|---|
| POST | `/api/users/register/` | 注册（username, email, password, password2）|
| POST | `/api/users/login/` | 登录，返回 token |
| POST | `/api/users/logout/` | 退出 |
| GET/PATCH | `/api/users/profile/` | 用户资料 |
| GET | `/api/users/leaderboard/` | 排行榜 |
| GET | `/api/users/my-progress/` | 我的进度 |

### Курсы / 课程
| Метод | URL | Описание |
|---|---|---|
| GET | `/api/courses/` | 课程列表 |
| GET | `/api/courses/{slug}/` | 课程详情 |
| GET | `/api/courses/{slug}/lessons/{slug}/` | 课时内容 |

### Тесты / 测验
| Метод | URL | Описание |
|---|---|---|
| GET | `/api/quizzes/lesson/{slug}/` | 获取课时测验 |
| POST | `/api/quizzes/{id}/submit/` | 提交答案（需登录，通过则加分）|

### Игры / 游戏
| Метод | URL | Описание |
|---|---|---|
| GET | `/api/games/` | 游戏列表 |
| GET | `/api/games/{slug}/` | 游戏详情 |

> 受保护的接口需在请求头携带：`Authorization: Token <ваш_токен>`

---

## 🎮 Структура приложения / 应用流程

- **Главная (Home)** — две точки входа:
  - **Изучать теорию** → курсы → теория → тест
  - **Начать игру** → Игровой центр → интерактивные игры
- **Рейтинг** — таблица лидеров (доступна из шапки)
- **Вход / Регистрация** — из шапки; после входа очки за тесты идут в рейтинг

---

## 📝 Дефолтный аккаунт / 默认账号

После `createsuperuser` или seed: `admin` / `admin123`（视你创建时设定）

---

## 👤 Автор / 作者

Разработано в рамках стажировки. 实习项目。
