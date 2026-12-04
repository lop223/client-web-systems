# TravelPlanner

Завершений SPA-застосунок для пошуку туристичних напрямків, перегляду актуального прогнозу погоди, формування списку бажань (Wishlist) та детального планування подорожей по днях із контролем бюджету.

## Предметна область
**Тема №5 — Travel Planner** (Лабораторна робота №12).

### Реалізований користувацький сценарій
1. **Каталог напрямків (`/destinations`):** пошук за назвою/столицею/кодом, фільтрація за регіонами, сортування, пагінація, перемикання вигляду (сітка/список), синхронізація параметрів із URL (`?q=&region=&sort=&page=`) та prefetch деталей при наведенні.
2. **Деталі напрямку (`/destinations/:code`):** повна інформація про країну, клікабельні переходи на сусідні країни, додавання у збережені та **залежний запит (Dependent Query)** для 7-денного прогнозу погоди з Open-Meteo.
3. **Збережені місця (`/saved`):** персональний Wishlist напрямків із персистенцією в `localStorage` та швидким переходом до створення подорожі.
4. **Мої подорожі (`/trips`):** список маршрутів, створення нової подорожі (React Hook Form + Zod, підтримка `?destination=CODE`), контроль бюджету та видалення з двокроковим підтвердженням.
5. **Конструктор маршруту (`/trips/:tripId`):** редагування параметрів поїздки, додавання активностей по днях (Форма №2 з Zod-валідацією), автоматичний перерахунок витрат, **Optimistic Updates** для відмітки виконання й видалення активностей, а також віджет погоди для локації.

## Посилання на deployed version
- **Live Demo:** `https://client-web-systems-zhgf.vercel.app/destinations`

## Технологічний стек
- **Core:** React 19, TypeScript, Vite
- **Routing:** React Router (`createBrowserRouter`, lazy routes + `Suspense`)
- **Server State:** TanStack Query (`useQuery`, `useMutation`, `prefetchQuery`, Dependent Queries, Optimistic Updates)
- **Client/UI State:** Zustand (`persist` middleware $\rightarrow$ `localStorage`)
- **Forms & Validation:** React Hook Form + Zod (`@hookform/resolvers`)
- **Styling:** Tailwind CSS v4 (з підтримкою темної теми `.dark`)
- **Зовнішні API:**
  - [Countries.dev API](https://countries.dev) — дані про країни світу
  - [Open-Meteo Forecast API](https://open-meteo.com) — поточна погода та прогноз на 7 днів

## Інструкція запуску локально

**Вимоги:** Node.js `22.22+` та `npm`.

```bash
# 1. Клонування репозиторію
git clone <URL_вашого_репозиторію>
cd travel-planner

# 2. Встановлення залежностей
npm install

# 3. Запуск у режимі розробки
npm run dev

# 4. Перевірка типів та лінтера
npx tsc --noEmit
npm run lint

# 5. Збірка production-бандлу
npm run build