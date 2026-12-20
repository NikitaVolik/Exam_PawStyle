# О проекте

Портал «ЛапаСтиль» представляет собой информационную систему для записи собак на услуги груминг-салона.

# База данных

Запусти MariaDB в Docker. Подключись через HeidiSQL и выполни по порядку sql/setup.sql, затем sql/optional-reviews.sql. Скрипты используют базу exam_pawstyle.

# Настройка окружения

Скопируй server/.env.example в server/.env. Заполни параметры подключения к MariaDB и JWT_SECRET. Для DB_PORT укажи порт Docker на хосте, по которому подключается HeidiSQL.

# Запуск и вход

Сервер — из корня Exam_PawStyle, после импорта SQL и настройки .env:

```
cd server
npm ci
npm run create-admin
npm run dev
```

Клиент — в новом терминале, тоже из корня Exam_PawStyle:

```
cd client
npm ci
npm run dev
```

Открой адрес, который выведет Vite. Для кода укажи экзаменационные реквизиты — Groom2027 / Demo2027!.

[ER-диаграмма](docs/er-diagram.md)

[Скриншоты](client/public/screenshots)