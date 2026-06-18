"""
为独立 games app 建 5 个游戏记录。
用法（项目根目录、激活虚拟环境后）：
    python manage.py shell < seed_games_independent.py
"""
from games.models import Game

GAMES = [
    dict(slug='passwords', game_type='passwords', order=1, icon='🔐', diff='beginner', pts=50,
         title='Пароли и аутентификация', title_kz='Құпия сөздер',
         desc='Создай пароль, который не взломает ботнет.',
         desc_kz='Ботнет бұза алмайтын құпия сөз жаса.'),
    dict(slug='phishing', game_type='phishing', order=2, icon='🎣', diff='beginner', pts=50,
         title='Фишинг и мошенничество', title_kz='Фишинг және алаяқтық',
         desc='Найди все ловушки в подозрительном сообщении.',
         desc_kz='Күдікті хабарламадағы барлық тұзақты тап.'),
    dict(slug='privacy', game_type='privacy', order=3, icon='🔒', diff='beginner', pts=40,
         title='Личные данные', title_kz='Жеке деректер',
         desc='Реши, что можно публиковать, а что держать в секрете.',
         desc_kz='Нені жариялауға болатынын, нені құпия сақтау керектігін шеш.'),
    dict(slug='malware', game_type='malware', order=4, icon='🦠', diff='intermediate', pts=50,
         title='Вирусы и вредоносное ПО', title_kz='Вирустар',
         desc='Помести опасные файлы в карантин.',
         desc_kz='Қауіпті файлдарды карантинге жібер.'),
    dict(slug='social', game_type='social', order=5, icon='📱', diff='beginner', pts=40,
         title='Безопасность в соцсетях', title_kz='Әлеуметтік желі қауіпсіздігі',
         desc='Закрой опасные настройки своего профиля.',
         desc_kz='Профиліңнің қауіпті баптауларын жап.'),
]

for g in GAMES:
    obj, created = Game.objects.update_or_create(
        slug=g['slug'],
        defaults=dict(
            title=g['title'], title_kz=g['title_kz'],
            game_type=g['game_type'], description=g['desc'], description_kz=g['desc_kz'],
            icon_emoji=g['icon'], difficulty=g['diff'], points_reward=g['pts'],
            order=g['order'], config_data={}, is_published=True,
        ),
    )
    print(f"{'✅ 新建' if created else '♻ 更新'}: {obj.slug} — {obj.title}")

print(f"\n完成，共 {Game.objects.count()} 个游戏。访问 /api/games/ 验证。")
