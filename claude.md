# 智能 IT 學習系統 - 開發規範

## 技術架構

### 前端
- **框架**: Next.js 14 (App Router)
- **樣式**: Tailwind CSS + 自定義 CSS Variables（科技感主題）
- **狀態管理**: React Hooks + SWR（資料請求）
- **國際化**: next-intl（中/英雙語）

### 後端
- **API**: Next.js API Routes（`/app/api/`）
- **資料庫**: SQLite via `better-sqlite3`
- **ORM 擴展性**: 資料存取層封裝於 `lib/db/` 目錄，未來可替換為 PostgreSQL adapter 只需修改此層

## 資料庫 Schema

```sql
Users       - id, username, password_hash, role (admin/student), class_id, created_at
Classes     - id, name, description, created_at
Progress    - id, user_id, course_id, lesson_id, completed, completed_at
Scores      - id, user_id, quiz_id, score, max_score, submitted_at
Gamification - id, user_id, points, badges (JSON), decorations (JSON), updated_at
```

## UI 與視覺規範

### 設計風格
- **主題**: 深色科技感（Deep Space），主色 #0A0F1E，強調色 #00D4FF（青藍）
- **字體**: 系統字體 + 等寬字體強調
- **動效**: CSS transitions + Framer-style SVG 動畫

### 雙語支援
- 語言文件位於 `messages/zh.json` 與 `messages/en.json`
- 使用 `next-intl` 的 `useTranslations()` hook
- 切換按鈕位於導航欄右上角

## 圖片與圖形處理規範

### ImagePlaceholder 組件
針對需要實體圖/背景圖的位置，使用 `<ImagePlaceholder />` 組件：
```tsx
<ImagePlaceholder
  width={800}
  height={400}
  scene="Hero background: futuristic server room with blue light rays"
  className="..."
/>
```
後續用 `gemini-3-pro-image-preview` 生成真實圖片填充。

### SVG 組件規範
- 所有 UI Icon、徽章、裝飾品均為自定義 SVG React Components
- 位於 `components/icons/` 與 `components/badges/`
- 高質感設計：漸層、光暈效果、科技感風格
- 禁止使用外部圖片庫（Heroicons 等）作為核心圖標

## 目錄結構

```
/app
  /api          - 後端 API Routes
  /admin        - 管理員頁面
  /student      - 學生頁面
  /courses      - 課程頁面
  /[locale]     - i18n 路由（可選）
/components
  /icons        - SVG 圖標組件
  /badges       - SVG 徽章/裝飾組件
  /ui           - 通用 UI 組件
/lib
  /db           - 資料庫存取層（可替換 adapter）
  /auth         - 認證邏輯
/messages       - i18n 語言文件
/courses        - 課程 JSON/Markdown 資料
```

## 開發原則
1. 所有新頁面必須支援 i18n
2. API 回傳統一格式：`{ data, error, success }`
3. 積分更新必須透過 API Route，前端不直接操作資料庫
4. SVG 動畫使用純 CSS / React state 驅動，不依賴外部動畫庫
