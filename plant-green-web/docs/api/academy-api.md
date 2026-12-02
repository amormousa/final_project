# Plant Green Academy — Backend API

## Overview

هذه مواصفات مقترحة لـ API شاشة فيديوهات Academy. الواجهة الحالية تستخدم بيانات mock؛ لا يوجد اتصال فعلي بهذه endpoints.

تحتاج الشاشة 3 endpoints:

| Method | Endpoint | الاستخدام |
|---|---|---|
| `GET` | `/api/academy` | جلب التصنيفات والفيديوهات الظاهرة |
| `POST` | `/api/admin/academy/videos` | إضافة فيديو من لوحة الإدارة |
| `PATCH` | `/api/admin/academy/videos/:id/hide` | إخفاء فيديو أو إعادته |

## 1. جلب فيديوهات Academy

### `GET /api/academy`

- **الصلاحية:** عامة، لا تحتاج تسجيل دخول.
- **الغرض:** إرجاع التصنيفات والفيديوهات الظاهرة في طلب واحد.
- **ملاحظة:** لا ترجع الفيديوهات المخفية، ولا تحتاج إلى pagination في الإصدار الأول.

**Response:**
```json
{
  "categories": [
    { "id": 1, "name_en": "All Videos", "name_ar": "كل الفيديوهات", "count": 19 },
    { "id": 2, "name_en": "Getting Started", "name_ar": "ابدأ هنا", "count": 5 },
    { "id": 3, "name_en": "Irrigation & Canopy", "name_ar": "الري والمظلات", "count": 9 },
    { "id": 4, "name_en": "Devices & Sensors", "name_ar": "الأجهزة والحساسات", "count": 1 },
    { "id": 5, "name_en": "Weather & Climate Alerts", "name_ar": "الطقس والتنبيهات المناخية", "count": 2 },
    { "id": 6, "name_en": "Farm Cost & Pricing", "name_ar": "التكلفة والأسعار", "count": 1 },
    { "id": 7, "name_en": "Success Stories", "name_ar": "قصص نجاح المزارعين", "count": 1 }
  ],
  "videos": [
    {
      "id": 1,
      "title_en": "Setting Up Your First Farm",
      "title_ar": "إعداد أول مزرعة لك",
      "description_en": "YouTube Video",
      "description_ar": "فيديو يوتيوب",
      "video_url": "https://youtube.com/watch?v=AAAAAAAAAAA",
      "thumbnail": "https://cdn.example.com/academy/first-farm.jpg",
      "category_id": 2,
      "level": "Standard",
      "is_hidden": false
    }
  ]
}
```

**قواعد البيانات:**
- التصنيف `id: 1`، أي `All Videos`، افتراضي ويجمع عدد كل الفيديوهات الظاهرة؛ لا يُستخدم لتصنيف فيديو ولا يُخزّن كتصنيف عادي.
- `count` هو عدد الفيديوهات الظاهرة في التصنيف.
- `level` يقبل `Standard` أو `Advanced`. القيمة داخلية، ويترجم الfrontend التسمية المعروضة.
- يجب أن تحتوي كل من حقول `title` و`description` على نص عربي وإنجليزي.

## 2. إضافة فيديو من لوحة الإدارة

### `POST /api/admin/academy/videos`

- **الصلاحية:** Admin فقط؛ استخدم middleware المصادقة والصلاحيات الموجود.
- **الغرض:** إضافة فيديو جديد يظهر مباشرة في Academy.

**Request body:**
```json
{
  "title_en": "Setting Up Your First Farm",
  "title_ar": "إعداد أول مزرعة لك",
  "description_en": "YouTube Video",
  "description_ar": "فيديو يوتيوب",
  "video_url": "https://youtube.com/watch?v=AAAAAAAAAAA",
  "thumbnail": "https://cdn.example.com/academy/first-farm.jpg",
  "category_id": 2,
  "level": "Standard"
}
```

**قواعد الإنشاء:**
- حقول العنوان والوصف باللغتين مطلوبة، حتى لا تعرض الواجهة عنوانًا فارغًا عند تغيير اللغة.
- `level` يقبل `Standard` أو `Advanced`.
- يتحقق الخادم من أن `category_id` يشير إلى تصنيف موجود.
- يضبط الخادم `is_hidden` على `false` عند الإنشاء؛ لا ترسله ضمن الطلب.
- حماية endpoint مطلوبة بصلاحية Admin.

**Response (مثال):**
```json
{
  "id": 20,
  "title_en": "Setting Up Your First Farm",
  "title_ar": "إعداد أول مزرعة لك",
  "description_en": "YouTube Video",
  "description_ar": "فيديو يوتيوب",
  "video_url": "https://youtube.com/watch?v=AAAAAAAAAAA",
  "thumbnail": "https://cdn.example.com/academy/first-farm.jpg",
  "category_id": 2,
  "level": "Standard",
  "is_hidden": false
}
```

## 3. إخفاء فيديو أو استعادته

### `PATCH /api/admin/academy/videos/:id/hide`

- **الصلاحية:** Admin فقط.
- **الغرض:** إخفاء فيديو من Academy أو إعادته باستخدام endpoint نفسه.
- `id` هو معرّف الفيديو.

**Request body — إخفاء الفيديو:**
```json
{ "is_hidden": true }
```

**Request body — استعادة الفيديو:**
```json
{ "is_hidden": false }
```

**السلوك:**
- الإخفاء soft delete: لا تحذف سجل الفيديو من قاعدة البيانات.
- الفيديو المخفي لا يظهر في `GET /api/academy`.
- يمكن للوحة الإدارة عرض الفيديو المخفي واستعادته.

**Response (مثال):**
```json
{
  "id": 20,
  "is_hidden": true
}
```

## Database schema

### `academy_categories`

| Field | Type | Details |
|---|---|---|
| `id` | BIGINT | Primary key |
| `name_en` | VARCHAR | اسم التصنيف بالإنجليزية |
| `name_ar` | VARCHAR | اسم التصنيف بالعربية |

### `academy_videos`

| Field | Type | Details |
|---|---|---|
| `id` | BIGINT | Primary key |
| `title_en` | VARCHAR | عنوان الفيديو بالإنجليزية |
| `title_ar` | VARCHAR | عنوان الفيديو بالعربية |
| `description_en` | TEXT | وصف الفيديو بالإنجليزية |
| `description_ar` | TEXT | وصف الفيديو بالعربية |
| `video_url` | TEXT | رابط الفيديو |
| `thumbnail` | TEXT | رابط الصورة المصغرة |
| `category_id` | BIGINT | Foreign key إلى `academy_categories.id` |
| `level` | VARCHAR | `Standard` أو `Advanced` |
| `is_hidden` | BOOLEAN | افتراضيًا `false`؛ للإخفاء والاستعادة |
| `created_at` | TIMESTAMP | وقت الإنشاء |
| `updated_at` | TIMESTAMP | وقت آخر تحديث |

عدد الفيديوهات `count` يُحسب من الفيديوهات الظاهرة، ولا يُخزّن في جدول التصنيفات. تصنيف `All Videos` افتراضي ولا يُخزّن في `academy_categories`.

## Workflow

1. تفتح واجهة Academy وتستدعي `GET /api/academy`.
2. يضيف Admin فيديو عبر `POST /api/admin/academy/videos`؛ يُحفظ ظاهرًا ويظهر في Academy.
3. عند إخفاء فيديو، تستدعي لوحة الإدارة `PATCH .../:id/hide` مع `is_hidden: true`؛ يبقى في قاعدة البيانات ويختفي من Academy.
4. لاستعادة الفيديو، تستدعي لوحة الإدارة endpoint نفسه مع `is_hidden: false`.

## Notes for implementation

- التصنيفات الحالية: `All Videos`, `Getting Started`, `Irrigation & Canopy`, `Devices & Sensors`, `Weather & Climate Alerts`, `Farm Cost & Pricing`, `Success Stories`.
- يجب أن تبقى الفيديوهات المخفية متاحة للوحة الإدارة، لكن مستبعدة من endpoint العام.
- إذا كانت لوحة الإدارة تحتاج قائمة فيديوهاتها الخاصة، بما فيها المخفية، فيلزم توفير endpoint لجلب تلك القائمة؛ هذا endpoint غير محدد ضمن المواصفات الثلاثة أعلاه.
- نموذج بيانات Academy الحالي في الواجهة يستخدم `title` و`description` بدل الحقول الثنائية `title_en`/`title_ar` و`description_en`/`description_ar`؛ يلزم تحديثه أو إضافة mapping عند ربط API الحقيقي.
