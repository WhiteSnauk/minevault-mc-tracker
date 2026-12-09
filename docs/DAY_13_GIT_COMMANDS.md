# Пошаговая шпаргалка Git / GitHub для сдачи Дня 13

Так как локальная сборка на вашем ПК сейчас находится в папке `D:\Games\minevault-mc-tracker-main` (или в склонированном репозитории `https://github.com/WhiteSnauk/minevault-mc-tracker`), выполните следующие команды в терминале (Git Bash или CMD) в корне проекта, **делая скриншоты на указанных шагах** для вставки в отчёт `docs/reports/day-13-report.docx`.

---

## Шаг 1. Проверка исходного состояния репозитория (Задание 1)

Если папка скачана ZIP-архивом без `.git`, сначала подключите её к вашему GitHub-репозиторию (либо работайте внутри уже склонированной папки `git clone ...`):

```bash
git status
git branch -a
git log --oneline --graph --all
git remote -v
git tag
```

> 📸 **Скриншот 1:** сделайте скриншот вывода этих команд для раздела 4 отчёта.

*(Если в папке ещё нет `.git`, инициализируйте и привяжите ваш репозиторий:)*
```bash
git init -b main
git remote add origin https://github.com/WhiteSnauk/minevault-mc-tracker.git
git add .
git commit -m "chore: initial MineVault codebase baseline"
```

---

## Шаг 2. Организация веток Git Flow (Задание 3)

Создаём ветку разработки `develop` и две функциональные ветки:

```bash
# 1. Основная ветка разработки
git switch -c develop
git push -u origin main
git push -u origin develop

# 2. Первая функциональная ветка (пример реального улучшения/документации)
git switch -c feature/release-docs
git add docs/GIT_WORKFLOW.md docs/RELEASE_NOTES.md CHANGELOG.md
git commit -m "docs(release): add Git workflow, release notes, and changelog"
git push -u origin feature/release-docs

# 3. Вторая функциональная ветка (подготовка к v1.0.0 и CI)
git switch develop
git switch -c feature/release-config-v1
git add package.json config/appConfig.js .github/workflows/tests.yml
git commit -m "chore(release): bump version to 1.0.0 and update CI workflow"
git push -u origin feature/release-config-v1
```

Проверяем дерево веток:
```bash
git branch -a
```

> 📸 **Скриншот 2:** список веток `git branch -a`.

---

## Шаг 3. Создание Pull Request и Code Review (Задание 4)

1. Откройте на GitHub ваш репозиторий `WhiteSnauk/minevault-mc-tracker`.
2. Нажмите **Compare & pull request** для ветки `feature/release-docs` -> база **`develop`**.
3. Вставьте описание PR (цель, список файлов, результаты `npm run test:run` и `npm run build`, возможные риски — готовый текст уже есть в отчёте `day-13-report.docx`).
4. Перейдите на вкладку **Files changed**, оставьте комментарий Code Review (например: *«Проверена структура CHANGELOG и соответствие документации требованиям SemVer»*), подтвердите проверку и нажмите **Merge pull request**.
5. То же самое сделайте для `feature/release-config-v1` -> `develop` (либо слейте через `git merge` после PR).

> 📸 **Скриншот 3:** открытый / смерженный Pull Request на GitHub с комментарием Code Review.

---

## Шаг 4. Создание и разрешение учебного конфликта Git (Задание 5)

```bash
# Обновляем develop
git switch develop
git pull origin develop

# Ветка A меняет строку в docs/RELEASE_NOTES.md (или временную учебную строку)
git switch -c feature/conflict-branch-a
```
Откройте первую строку `docs/RELEASE_NOTES.md` и замените заголовок на:
`# Release Notes — MineVault v1.0.0 (Локальная редакция)`
Зафиксируйте коммит:
```bash
git add docs/RELEASE_NOTES.md
git commit -m "docs(release): update title variant A for conflict demo"

# Возвращаемся в develop и создаём ветку B от того же состояния!
git switch develop
git switch -c feature/conflict-branch-b
```
Откройте ту же первую строку `docs/RELEASE_NOTES.md` и замените её на:
`# Release Notes — MineVault v1.0.0 (Stable Desktop Edition)`
Зафиксируйте коммит:
```bash
git add docs/RELEASE_NOTES.md
git commit -m "docs(release): update title variant B for conflict demo"

# Сливаем ветку A в текущую ветку B и получаем конфликт!
git merge feature/conflict-branch-a
```

В терминале появится `CONFLICT (content): Merge conflict in docs/RELEASE_NOTES.md`.
Откройте `docs/RELEASE_NOTES.md` в редакторе — увидите маркеры:
```text
<<<<<<< HEAD
# Release Notes — MineVault v1.0.0 (Stable Desktop Edition)
=======
# Release Notes — MineVault v1.0.0 (Локальная редакция)
>>>>>>> feature/conflict-branch-a
```

> 📸 **Скриншот 4:** файл с маркерами конфликта `<<<<<<< HEAD` и вывод `git merge` в консоли.

Удалите служебные маркеры (`<<<<<<<`, `=======`, `>>>>>>>`) и оставьте итоговый согласованный вариант:
`# Release Notes — MineVault v1.0.0 (Стабильный локальный релиз)`

Затем завершите слияние:
```bash
git add docs/RELEASE_NOTES.md
git commit -m "merge: resolve release notes title conflict between branch A and B"
```

> 📸 **Скриншот 5:** разрешённый файл без маркеров и вывод `git log --oneline --graph --all -n 10`.

---

## Шаг 5. Релизная ветка, тег `v1.0.0` и GitHub Release (Задания 6, 7, 8)

```bash
# Сливаем develop в ветку release/1.0.0 и затем в main
git switch develop
git merge feature/conflict-branch-b
git switch -c release/1.0.0
npm run test:run
npm run lint
npm run build

# Переходим в main и принимаем релиз
git switch main
git merge --no-ff release/1.0.0 -m "release: merge v1.0.0 into main"
git push origin main

# Создаём аннотированный тег v1.0.0
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# Проверяем тег
git tag
git show v1.0.0
```

> 📸 **Скриншот 6:** вывод `git tag` и `git show v1.0.0`.

На GitHub откройте раздел **Releases -> Draft a new release**:
* **Choose a tag:** `v1.0.0`
* **Release title:** `MineVault v1.0.0 — Первый стабильный локальный релиз`
* **Description:** скопируйте текст из `docs/RELEASE_NOTES.md`
* Нажмите **Publish release**.

> 📸 **Скриншот 7:** опубликованный GitHub Release `v1.0.0`.  
> 📸 **Скриншот 8:** работающее локально приложение `http://localhost:3000`.
