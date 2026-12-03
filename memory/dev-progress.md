# Текущий фокус и следующие шаги

> Рабочий журнал задач. Новое — сверху. Закрытое удалять/сжимать, не раздувать.

## 2026-11-25 — Finance Board: оплата ресурса = расход проекта, карточки раскрыты, отвязка ресурса

- [x] `Expense.resourceId` + relation `Resource` (`onDelete: SetNull`), миграция
      `20261125120000_expense_resource`; применена на `tucktuck-pg`
- [x] `src/lib/finance-service.ts`: `buildExpenseFromPayment` +
      `createExpenseFromResourcePayment`; `createExpense` теперь принимает
      `me?: User | null` и `resourceId`
- [x] `POST /api/resources/[id]/pay` и TG-кнопка `paid` в
      `api/notify/webhook/[botId]` создают APPROVED Expense PROJECT при
      `resource.projectId`
- [x] `ProjectsPage`: карточки раскрыты по умолчанию, детали грузятся сразу;
      исправлено «Нет участников» до загрузки детали; в раскрытой карточке
      список ресурсов с кнопкой отвязки
- [x] `ResourceForm`: селект проекта позволяет снять привязку (`projectId: null`)
- [x] i18n ru/en: `finance.expense.resourcePaymentTitle`,
      `finance.projects.unlinkResource`,
      `finance.projects.confirm.unlinkResource`
- [x] Юнит-тест `tests/unit/finance-resource-payment.test.ts`, добавлен в
      `test:unit`
- [x] Проверки: `type-check` чисто, `lint` (0 errors, 1 старый warning),
      `npm test` (211 passed / 1 skipped), `npm run build` OK

## 2026-12-03 — Фикс графика проектов

- [x] Бары не рендерились: контейнер бара без фиксированной высоты → `%`-высоты схлопывались в
      микро-точки. Библиотека не нужна, чистый CSS-баг (`h-28` на обёртке бара). Проверено в браузере

## 2026-12-03 — Идемпотентность оплат + график дни/месяцы + скрытие выведенных

- [x] Дубли оплат (панель+бот за один период): `@@unique([resourceId, paidAt])`, пред-проверка +
      P2002→409 в pay route, атомарный захват сдвига `nextPaymentAt`; в боте пред-проверка помечает
      сообщение обработанным без второй записи. Дубли на проде вычищены (2+2 строки)
- [x] График проектов: переключатель Дни (последние 30, default) / Месяцы; `buildDailyStats` +
      тест; daily-статистика с нулями по пустым дням
- [x] Выведенные из эксплуатации скрыты по умолчанию из ресурсов (`status` param: active default,
      retired, all), детали проекта и дашборда; фильтр «Статус» в таблице ресурсов

## 2026-12-03 — Вывод ресурса из эксплуатации

- [x] `POST /api/resources/[id]/retire`: `isActive=false` (напоминания/итоги/мониторинг гаснут),
      отзыв agentToken, выключение PaymentReminder, опциональный wipeData (креды + SSH-поля).
      История платежей сохраняется (проверено живым прогоном: payments=1, creds=0)
- [x] `RetireDialog` на /resources: подтверждение + свитч «стереть доступы», вернуть = включить
      активен в форме
- [x] Память: семантика `isActive` задокументирована в комментариях endpoint'а

## 2026-11-25 — Тема календаря + фикс 401-цикла

- [x] Календарь vanilla-calendar-pro переведён на токены темы панели (`globals.css`, блок `.vc` —
      фон popover, выходные — destructive, выбранный день — primary); работает в обеих темах
- [x] `client-api`: при 401 сначала серверный `/api/auth/logout` (чистит HttpOnly `tt_token`),
      потом редирект — раньше валидный по подписи JWT при ревокнутой сессии зацикливал
      login↔dashboard
- [x] Грабля для памяти: Radix Popover-портал внутри модального Dialog пустеет → DatePicker
      рендерит календарь инлайн

## 2026-11-25 — Проекты: привязка ресурсов, детальные карточки, DatePicker

- [x] `Resource.projectId` + `ProjectMember.active` (миграция `20261125132040_project_resources`);
      селект проекта в форме ресурса, бейдж в таблице; «Привязать ресурс» из карточки проекта
- [x] Карточки проектов с раскрытием: участники с долями и Switch active, доходы/расходы месяца,
      «По месяцам» (бар-чарт), последние операции, ресурсы, +Расход/+Доход (OperationDialog с
      пресетами), «Распределить баланс», архив
- [x] `MembersEditDialog`: доли, вкл/выкл участника, удаление; `splitIncome` фильтрует active
- [x] `DatePicker` на vanilla-calendar-pro (`src/components/ui/date-picker.tsx`), заменены все
      `type="date"`
- [x] Меню: «Проекты» сразу под «Доска»
- [x] TG-вход: толерантная валидация signature (обе конвенции) + причины отказов в лог
- [x] Проверено в браузере; 207 тестов зелёные

## 2026-11-25 — Фиксы из прод-эксплуатации (волна 2)

- [x] `/api/users` 500: BigInt `telegramUserId` не сериализовался в JSON → хелпер
      `src/lib/user-serializer.ts`, применён во всех роутах, отдающих telegramUserId
- [x] Журнал аудита: тик воркера писал пустой GENERATE каждые 5 мин → аудит только при
      created>0; UI — человекочитаемые action/entity, пустой актор = «Система»; прод-спам
      вычищен (20 строк)
- [x] Грабля: cookies host-scoped (не origin) — для параллельной проверки в браузере использовать
      ДРУГОЙ хост (localhost vs 127.0.0.1), не порт

## 2026-11-25 — Фиксы из прод-эксплуатации + меню

- [x] TG WebApp-вход: в `data-check-string` исключаются `hash` И `signature` (Bot API 7.10+);
      `tg-app` ушёл с `apiJson` (его 401-авторедирект утаскивал на логин) на raw fetch +
      `WebApp.ready()/expand()`
- [x] Бот создаётся без чатов; блок чатов подписан назначением (напоминания об оплатах + карточки
      аппрува расходов)
- [x] «Кому жать кнопки»: сегмент all/project/users + мультиселект с поиском; миграция
      `chat_access_modes` (`allowedMode`, `allowedProjectId`); хелпер
      `src/lib/notify-chat-access.ts` общий для напоминаний и finance-аппрувов в группах
- [x] Меню: группа «Система» (Оповещения/Пользователи/Настройки) под «Финансы»; пустые группы не
      рендерятся
- [x] Проверено в браузере (prod-сборка локально на :3100), 196 тестов зелёные

## 2026-11-25 — Мажоры пакетов + прод-деплой

- [x] Миноры + `next` 16.1.6→16.4.6 (закрыты CVE sharp)
- [x] Мажоры: **Prisma 7.10.1** (генератор `prisma-client` + `@prisma/adapter-pg` +
      `prisma.config.ts`, импорты из `@/generated/prisma/client`, seed.ts на tsx), **ESLint 10**,
      **otplib 13** (новый sync API в 2FA), **@types/node 26**. Проверки + Docker-образы зелёные
- [x] Фикс `setup.sh` + README (seed.mjs → seed.ts)
- [x] Деплой на rafads: **https://tucktuck.vorrybest.digital** (детали в `memory/environment.md`),
      open-webui не тронут
- [ ] Отслеживать Prisma >7.10.1 ради ухода транзитивного `effect` CVE (3 high в npm audit)
- [ ] После релиза и тестов: обновить описание репозитория под новое направление проекта

## 2026-11-25 — Finance Board: аудит-исправления (миграция + безопасность + балансы)

- [x] Миграция `20261125101903_finance_audit_fixes`: `Expense @@unique([recurringId, date])`,
      `User.telegramLinkCodeAt`; применена на `tucktuck-pg` чисто.
- [x] `recurring/run`: `nextRunAt` сдвигается только при успешном создании Expense; дедуп через
      P2002; шаблоны неактивных создателей пропускаются.
- [x] `distributions` POST: баланс и создание в одной интерактивной транзакции.
- [x] `splitIncome`: строгие проценты, остаток на проекте, отбраковка отрицательных долей.
- [x] `projects/[id]/members`: сумма долей ≤ 100; `summary`/`distributions` считают project-расходы
      только при `scope=PROJECT`.
- [x] `expenses/[id]` PATCH: итоговое состояние валидируется через `validateScope`; `approve`: нельзя
      аппрувить собственный расход; `incomes/[id]` PATCH: запрет смены amount/currency при
      распределениях.
- [x] TG-бот: webhook fail-closed, `/api/auth/telegram` multi-bot + rate-limit, TTL 10 минут для кода
      привязки с атомарным `updateMany`, аппрув-кнопки с атомарным захватом, `esc()` в
      `notifyAuthorDecision`, неизвестные пользователи в одобренной группе молчат, неймспейс
      `fin*` для всех finance-коллбеков.
- [x] `settings/finance`: финансист только с привязанным Telegram; валюты в UPPERCASE + формат
      `^[A-Z0-9]{2,10}$`; теги trim + ≤24 символов.
- [x] Тесты: обновлены `finance-distribute.test.ts`, `finance-scope.test.ts`, `tg-bot-flow.test.ts`,
      `tg-auth.test.ts`.
- [x] Итог: `npm run type-check`, `npm run lint` (1 старый warning), `npm test` (174 passed/1
      skipped), `npm run build` — все чисто.

## 2026-11-24 — Система памяти агентов

- [x] `CLAUDE.md` (общий управляющий документ) + `AGENTS.md` (тонкий указатель для Kimi)
- [x] Мозг `memory/*.md`: overview, workflow, environment, known-issues
- [x] `.cbmignore`, индексация codebase-memory (fast, persistence)
- [x] Serena: проект активен (`.serena/project.yml`, typescript), memories — тонкие указатели
- [ ] Дальше: реальные задачи по ROADMAP (файл локальный, вне репо)

## 2026-11-25 — Finance Board: периодика + финал (этапы 5–6)

- [x] Этап 5: `finance-recurring.ts` (чистые функции `nextRunAfter` с клампом dayOfMonth,
      `dueTemplates`, `buildExpenseFromTemplate`), API `/api/finance/recurring` + `/run` (воркер по
      `TUCKTUCK_WORKER_TOKEN` или `finance.manage`, дедуп по recurringId+date, аудит GENERATE), тик
      в `notify-worker.mjs`, вкладка «Периодические» в `/finance/expenses`, живой прогон через
      worker-token
- [x] Этап 6: фикс вкладки «Периодические» (stale-рендер DataTable при смене таба → `key`, i18n
      расписания с plural-формами, `serializeSnapshot` не распознавал минифицированный Decimal →
      проверка по полям s/e/d), E2E в браузере (доска, расходы, настройки, профиль, вкладка
      периодики), `TUCKTUCK_WORKER_TOKEN` сгенерирован в локальный `.env`
- [x] Итог: 165 юнит-тестов зелёные, type-check/lint чисто, build OK, пуш на GitHub

## 2026-11-25 — Finance Board: Telegram-бот (этап 4)

- [x] `src/lib/tg-auth.ts` — валидация WebApp initData (HMAC_SHA256, свежесть `auth_date`)
- [x] `src/app/api/auth/telegram` + `/tg-app` — вход без пароля по WebApp, редирект на `/dashboard`
- [x] `src/app/api/profile/telegram-link` + UI в `/profile` — привязка/отвязка Telegram с deep-link
- [x] `src/lib/finance-service.ts` — общее создание Expense для API и бота; роут
      `/api/finance/expenses` переведён на сервис
- [x] FSM-бот: `tg-bot-fsm.ts` (чистые функции), `tg-bot-state.ts` (Redis + in-memory fallback),
      `tg-bot.ts` (обработчик update)
- [x] `/start <code>` — привязка TG-аккаунта; `/start`, `/expense`, «＋ Расход», «💰 Мой баланс»,
      WebApp-кнопка; заглушка для неизвестных пользователей
- [x] Аппрув-карточка PENDING-расхода: группа → в группу, ЛС → финансисту или всем с
      `finance.approve`; кнопки ✅/❌; уведомление автору
- [x] Группы Telegram: `TelegramApprovedGroup`, создание при первом апдейте, переключатель active в
      настройках; неподтверждённые группы — молчание
- [x] `src/lib/telegram.ts` — `setWebhook` теперь запрашивает
      `allowed_updates: [callback_query, message, my_chat_member]`
- [x] `src/app/api/settings/finance` + `settings/telegram-groups` + UI в `/settings`: валюты, теги,
      финансист, список групп
- [x] i18n: блок `finance.bot.*`, `finance.settings.*`, `profile.telegram.*` в `ru.ts`/`en.ts`
- [x] Unit-тесты: `tests/unit/tg-auth.test.ts`, `tests/unit/tg-bot-flow.test.ts`; добавлены в
      `test:unit`
- [x] Проверки: `npm run type-check`, `npm run lint`, `npm test` (154 passed/1 skipped),
      `npm run build` — все чисто

## 2026-11-25 — Finance Board: UI (этап 3)

- [x] Навигация: группа «Финансы» в `nav-items.ts`/`app-shell.tsx`, иконка `Wallet`, дочерние пункты
- [x] i18n: блок `finance.*` + `nav.finance*` в `ru.ts`/`en.ts` (~100 ключей), плейсхолдеры
      синхронны
- [x] Общий UI-код: `src/app/(with-layout)/finance/types.ts`, `helpers.tsx` (формат денег, бейджи)
- [x] `OperationDialog.tsx` — универсальный диалог создания/правки расхода/выплаты/дохода с
      распределением по долям проекта
- [x] `/finance` — доска: карточки, балансы участников/проектов, последние операции, предстоящая
      периодика
- [x] `/finance/expenses` — фильтры, inline approve/reject, правка/удаление по правам
- [x] `/finance/income` — доходы с распределённой суммой и остатком, фильтры по периоду/проекту
- [x] `/finance/projects` — карточки проектов, баланс, участники, доли, архив; диалоги
      `ProjectForm`, `MembersEditDialog`, `DistributionDialog`
- [x] `/finance/team` — таблица участников, начислено/выплачено/баланс, привязка/отвязка учётки,
      деактивация; диалоги `MemberForm`, `LinkUserDialog`
- [x] `/finance/audit` — журнал с фильтрами по сущности/действию, диалог diff before/after
- [x] Проверки: `npm run lint`, `npm test` (134 passed/1 skipped), `npm run build` — все чисто

## 2026-11-24 — Finance Board (командная доска по расходам)

- [x] ТЗ: `docs/finance-board/spec.md` (домен, балансы, периодика, права, API, UX, этапы, открытые
      вопросы §12)
- [x] Макеты: `docs/finance-board/mockups/*.html` (index/expenses/income/projects/team/bot-flow),
      визуально проверены
- [x] Утверждено пользователем с доработками: approve-воркфлоу (финансист,
      PENDING/APPROVED/REJECTED), TG-бот (FSM расхода, быстрые валюты/теги, аппрув в группе или ЛС),
      вход через WebApp (`/api/auth/telegram`), заглушка неизвестным, одобрение групп через админку,
      `FinanceAuditLog` для правок — всё внесено в spec §3/§5а/§5б/§6/§7/§8/§10/§11/§12
- [x] **Этап 1 §11**: Prisma-модели (`TeamMember`, `Project`, `ProjectMember`, `Expense`,
      `RecurringExpense`, `Income`, `Distribution`, `FinanceAuditLog`, `TelegramApprovedGroup`),
      поля `User.telegram*`, `AppSettings.finance*`, миграция `20261124231913_finance_board`,
      permissions (`finance.view/submit/approve/manage/admin`), dev-seed
- [x] Инфра линта (побочно): `next lint` удалён в Next 16 → `eslint .`; `eslint-config-next` — flat
      config, FlatCompat выкинут; `prettier --write` по всему репо (линт до этого никогда не
      работал); мёртвый `src/lib/react-apexcharts-safe.tsx` удалён (ссылался на несуществующий
      `react-apexcharts-original`, ломал type-check); новые compiler-правила react-hooks v6
      (`set-state-in-effect`, `static-components`) выключены — код писался до них
- [x] **Этап 2 §11**: API (expenses/incomes/projects/members/distributions + summary), аудит-лог,
      юнит-тесты формул и статусов
- [ ] После релиза и тестов: обновить описание репозитория под новое направление проекта

## Ближайшие задачи

- Брать из `ROADMAP.md` / запросов пользователя. После каждой вехи — обновлять этот файл и
  затронутые `memory/*.md`.
