# Plant Green — Team Management API

## Overview

هذا الملف يلخص endpoints التي تحتاجها شاشة إدارة الفريق الحالية. الواجهة تستخدم `MockTeamService`، لذلك هذه مواصفات الربط مع backend وليست endpoints متصلة حاليًا.

- **Base path:** `/api/v1`
- **Authentication:** `Authorization: Bearer <access_token>`
- **Content-Type:** `application/json`
- **Language:** `Accept-Language: en` أو `ar`
- لا ترسل `account_id` من الواجهة؛ الخادم يحدد الحساب من المستخدم المسجل.
- المعرفات strings، والتواريخ ISO 8601 UTC.

## Endpoints

| Method | Path | الصلاحية | الاستخدام |
|---|---|---|---|
| `GET` | `/team/members` | `team.view` | جلب أعضاء الفريق |
| `GET` | `/team/roles` | `team.view` | جلب الأدوار والصلاحيات |
| `GET` | `/team/farm-options` | `team.invite` | جلب المزارع في نموذج الدعوة |
| `POST` | `/team/invitations` | `team.invite` | دعوة عضو |
| `PATCH` | `/team/members/:id` | `team.member.deactivate` | تفعيل أو تعطيل عضو |
| `POST` | `/team/invitations/:id/resend` | `team.invite` | إعادة إرسال الدعوة |
| `POST` | `/team/roles` | `roles.manage`، Owner فقط | إنشاء دور |
| `PATCH` | `/team/roles/:id` | `roles.manage`، Owner فقط | تعديل دور |
| `POST` | `/team/roles/:id/clone` | `roles.manage`، Owner فقط | نسخ دور |
| `DELETE` | `/team/roles/:id` | `roles.manage`، Owner فقط | حذف دور |

قوائم الأعضاء والأدوار والمزارع تستخدم `?page=1&limit=100`، والحد الأقصى `limit=100`. شكل استجابة القوائم:
```json
{
  "data": [],
  "meta": { "page": 1, "limit": 100, "total": 123 }
}
```

على frontend جمع كل الصفحات قبل عرض القائمة؛ إرجاع الصفحة الأولى فقط سيجعل الشاشة تعرض بيانات ناقصة.

## أشكال البيانات

### Member
```json
{
  "id": "m_123",
  "name": "Sara Ali",
  "email": "sara@example.com",
  "phone": "",
  "role_id": "role_agronomist",
  "status": "pending",
  "farm_access_mode": "selected",
  "farm_ids": ["farm_1"],
  "last_active_at": null
}
```

- `status`: `active`, `pending`, `inactive`.
- `phone`: string؛ أرسل `""` عند عدم وجود رقم.
- `last_active_at`: تاريخ ISO 8601 أو `null`.
- `farm_access_mode`: `all` أو `selected`. مع `all` تكون `farm_ids` فارغة.

### Role
```json
{
  "id": "role_agronomist",
  "name": "Agronomist",
  "name_ar": "مهندس زراعي",
  "description": "Monitors soil and crop health.",
  "description_ar": "يتابع التربة وصحة المحاصيل.",
  "is_owner": false,
  "is_custom": false,
  "permissions": ["farms.view", "soil.view", "academy.view"]
}
```

### Farm option
```json
{
  "id": "farm_1",
  "name": "North Farm",
  "name_ar": "المزرعة الشمالية"
}
```

## Request data لكل عملية

### دعوة عضو — `POST /team/invitations`
```json
{
  "name": "Sara Ali",
  "email": "sara@example.com",
  "phone": "+201001234567",
  "role_id": "role_agronomist",
  "farm_access": {
    "mode": "selected",
    "farm_ids": ["farm_1", "farm_2"]
  }
}
```

**Response:** `201 Created` مع Member DTO؛ تكون `status: "pending"` و`last_active_at: null`. أرسل دعوة بريدية بمدة انتهاء، ولا حاجة لإرجاع كائن invitation إضافي.

### تغيير حالة عضو — `PATCH /team/members/:id`
```json
{ "status": "inactive" }
```

`status` يقبل `active` أو `inactive`. الاستجابة Member DTO بعد التحديث. لا تسمح بتغيير حالة Farm Owner، وألغِ جلسات العضو عند تعطيله.

### إعادة إرسال دعوة — `POST /team/invitations/:id/resend`

لا يحتاج body. أعد `204 No Content`. يسمح فقط للدعوة بحالة `pending`؛ أبطل الرمز القديم وأنشئ رمزًا ومدة انتهاء جديدين.

### إنشاء أو تعديل أو نسخ دور

المسارات:
- إنشاء: `POST /team/roles`
- تعديل: `PATCH /team/roles/:id`
- نسخ: `POST /team/roles/:id/clone`

تستخدم العمليات الثلاث body كاملًا:
```json
{
  "name": "Greenhouse Lead",
  "name_ar": "مسؤول الصوبة",
  "description": "Soil and irrigation access.",
  "description_ar": "صلاحيات التربة والري.",
  "permissions": ["soil.view", "soil.thresholds.edit", "irrigation.manual"]
}
```

- `POST` ونسخ الدور يرجعان `201 Created` مع Role DTO جديد.
- `PATCH` يرجع `200 OK` مع Role DTO بعد التعديل.
- استخدم `permissions` كما وصلت؛ هي مجموعة الصلاحيات النهائية. لا تتوقع `template_ids`.
- في النسخ، body يحتوي الدور الجديد كاملًا، وليس الاسم فقط.
- الخادم يحدد `is_custom`، ولا يسمح بتعديل أو حذف Farm Owner.

### حذف دور — `DELETE /team/roles/:id`

لا يحتاج body. أعد `204 No Content`. إذا كان الدور مستخدمًا من أعضاء، أعد `409 ROLE_IN_USE` ولا تنقل الأعضاء تلقائيًا.

## التحقق والصلاحيات

- تحقق من الصلاحيات ونطاق الحساب في backend لكل طلب؛ إخفاء الأزرار في الواجهة ليس حماية.
- لا تسمح بدعوة Farm Owner أو تعديل/حذف دوره أو تغيير حالة مالكه.
- الاسم مطلوب، بعد إزالة المسافات طوله 2–80 حرفًا للعضو و2–60 حرفًا للدور.
- البريد مطلوب وصالح، يحفظ lowercase، وفريد داخل الحساب دون اعتبار حالة الأحرف.
- الهاتف اختياري؛ إذا أُرسل، تحقّق من صيغة E.164.
- الدور يجب أن يكون موجودًا في حساب المستخدم وألا يكون دور المالك.
- `farm_access.mode` إما `all` أو `selected`. مع `selected` يجب إرسال مزرعة واحدة على الأقل، وأن تكون ضمن حساب المستخدم ونطاق صلاحياته.
- أسماء الأدوار فريدة داخل الحساب دون اعتبار حالة الأحرف.
- ارفض مفاتيح الصلاحيات غير المعروفة، وارفض الصلاحيات المخصصة للمالك في الأدوار المخصصة.
- تغييرات الدور ونطاق المزارع تسري مباشرة؛ أبطِل أي permission cache.

مفاتيح الصلاحيات الحالية:
```text
farms.view, farms.edit, farms.profile.edit, farms.delete,
zones.view, zones.edit, soil.view, soil.export, soil.thresholds.edit,
devices.view, irrigation.manual, irrigation.schedule.edit, irrigation.ai.approve,
ai.assistant, ai.diagnosis, planner.edit, reports.view, reports.export,
subs.view, subs.manage, payment.methods, insurance.view, insurance.apply,
store.browse, store.checkout, orders.view, orders.cancel, returns.request,
academy.view, team.view, team.invite, team.member.edit, team.member.deactivate,
roles.manage, settings.view, settings.edit
```

المفاتيح المخصصة للمالك حسب الواجهة: `farms.delete`, `payment.methods`, `team.member.edit`, `team.member.deactivate`, `roles.manage`.

## الأخطاء

شكل الخطأ المتوقع من الواجهة:
```json
{
  "code": "ROLE_IN_USE",
  "message": "Role is assigned to members.",
  "details": {}
}
```

| HTTP | `code` | السبب |
|---|---|---|
| `400` أو `422` | `INVALID_NAME` | اسم مفقود أو غير صالح |
| `400` أو `422` | `INVALID_EMAIL` | بريد غير صالح |
| `409` | `DUPLICATE_EMAIL` | البريد مستخدم في الحساب |
| `422` | `INVALID_ROLE` | دور غير موجود أو هو دور المالك |
| `422` | `INVALID_FARM_ACCESS` | نطاق مزارع غير صالح أو فارغ |
| `409` | `ROLE_NAME_TAKEN` | اسم الدور مستخدم |
| `409` | `ROLE_IN_USE` | الدور مرتبط بأعضاء |
| `403` | `OWNER_ROLE_PROTECTED` | محاولة تعديل المالك أو دوره |
| `404` | `MEMBER_NOT_FOUND` | العضو غير موجود في الحساب |
| `404` | `ROLE_NOT_FOUND` | الدور غير موجود في الحساب |
| `409` | `INVITATION_NOT_PENDING` | الدعوة ليست بحالة pending |
| `401` | — | تسجيل الدخول مفقود أو منتهي |
| `403` | — | المستخدم لا يملك الصلاحية المطلوبة |
| `5xx` | `SERVICE_UNAVAILABLE` | عطل مؤقت بالخادم |

استخدم `404` بدل كشف وجود عضو أو دور في حساب آخر. خطأ الصلاحية أو نطاق المزرعة يكون `403`.

## ما لا يشمله هذا الملف

الشاشة الحالية لا تستدعي summary أو audit log أو permission catalog أو member activity أو ownership transfer أو invitation acceptance. كما أنها تجلب البيانات ثم تطبق البحث والفلاتر محليًا. يمكن إضافة هذه APIs لاحقًا دون أن تكون شرطًا لربط endpoints أعلاه.
