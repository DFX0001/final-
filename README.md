# Альфа‑версия — Первая Помощь

Папка `02` теперь содержит простую клиентскую CMS (альфа): создавать, редактировать и просматривать статьи в браузере.

Как просмотреть:

1. Откройте `c:\Users\DANIAL\OneDrive\Desktop\info_projects\02\index.html` в браузере (двойной клик), или
2. В PowerShell перейдите в папку `02` и запустите локальный сервер (если установлен Python):

```powershell
cd "c:\Users\DANIAL\OneDrive\Desktop\info_projects\02"
py -m http.server 8000
```

3. Откройте http://localhost:8000

Добавление реальных изображений:

- Для CMS: при создании статьи в редакторе можно загрузить изображение — оно будет встроено в localStorage как DataURL. Можно также положить файлы в `assets/` и использовать прямые ссылки.

Файлы и что теперь есть:

- `02/index.html` — альфа‑CMS (список статей, просмотр, редактор)
- `02/js/app.js` — клиентская логика (localStorage, Markdown через marked.js)
- `02/css/styles.css` — стили
- `02/article.html` — пример статьи (оставлен как шаблон, не обязателен)

Alpha features:

- Use `Export` (header) to download a JSON backup of current articles.
- Use `Import` (header) to upload a JSON file (array of articles) to replace current data.
- The header shows an `ALPHA` badge — this is a local alpha build.

How to test export/import:

1. Click `Export` to download `pa-articles-export.json`.
2. Click `Import` and select a JSON file (it will overwrite current local data after confirmation).

Дальше могу:

- Добавить серверную часть (Node/Express) для сохранения статей на диск или в базу.
- Экспорт/импорт статей (JSON) для миграции между устройствами.

Как открыть:

1. Двойной клик по `02/index.html` — откроется локально.
2. Рекомендуемый режим для тестирования (PowerShell):

```powershell
cd "c:\Users\DANIAL\OneDrive\Desktop\info_projects\02"
py -m http.server 8000
```

Откройте http://localhost:8000

Если хотите сохранить статьи на сервере — скажите, я добавлю примеры API и формы загрузки на бэкенд.
