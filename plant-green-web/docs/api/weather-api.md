# Plant Green — Weather API

## Overview

هذه مواصفات مقترحة لخدمات الطقس. الواجهة الحالية تعمل ببيانات mock، واختيار تقنية backend ومزوّد الطقس ما زال قرارًا مفتوحًا.

الخدمة للقراءة والتوصيات فقط: لا ترسل أوامر ري أو رش أو تحكم بالمظلات. محرك القواعد يحدد المخاطر والإجراءات؛ الذكاء الاصطناعي يضيف شرحًا وترتيبًا فقط.

## Endpoints

| Method | Endpoint | الاستخدام | الصلاحية |
|---|---|---|---|
| `GET` | `/api/farms/:farmId/weather` | الطقس الحالي وملخص المخاطر والتنبيهات | Owner, Business |
| `GET` | `/api/farms/:farmId/weather/forecast?granularity=hourly\|daily` | توقعات الطقس | Owner, Business |
| `GET` | `/api/farms/:farmId/weather/risks` | المخاطر الحالية | Owner, Business |
| `GET` | `/api/farms/:farmId/weather/recommendations?lang=ar\|en` | التوصيات والشرح | Owner, Business |
| `GET` | `/api/farms/:farmId/weather/history?from=&to=` | سجل الطقس والمخاطر | Owner, Business |
| `GET` | `/api/alerts?farmId=&type=&riskLevel=&status=` | قائمة التنبيهات مع الفلاتر | Owner, Business |
| `PATCH` | `/api/alerts/:id` | تأكيد التنبيه أو حله | Owner, Business |
| `GET` | `/api/notifications/preferences` | تفضيلات قنوات التنبيه للمستخدم | مستخدم مسجل |
| `PATCH` | `/api/notifications/preferences` | تعديل تفضيلات التنبيه | مستخدم مسجل |

> Supplier لا يملك صلاحية لهذه الخدمات. صلاحية Admin تحتاج قرارًا من مالك النظام.

## 1. الطقس الحالي

### `GET /api/farms/:farmId/weather`

**Request:** `farmId` في المسار. لا يوجد body أو query params.

**Response:**
```json
{
  "farmId": "a1b2c3d4-5e6f-7890-abcd-ef1234567890",
  "location": { "latitude": 30.0444, "longitude": 31.2357 },
  "current": {
    "tempC": 34.2,
    "feelsLikeC": 37.8,
    "humidity": 28,
    "windKmh": 14.5,
    "rainProbability": 5,
    "rainMm": 0,
    "rainDetected": false,
    "uvIndex": 8
  },
  "riskSummary": { "low": 1, "moderate": 2, "high": 1, "critical": 0 },
  "activeAlerts": 2,
  "source": "open-meteo",
  "observedAt": "2026-11-28T12:00:00+02:00",
  "fetchedAt": "2026-11-28T12:05:00+02:00",
  "validUntil": "2026-11-28T13:05:00+02:00"
}
```

**ملاحظات:**
- هذا endpoint يقرأ أحدث بيانات محفوظة؛ لا يتصل بمزوّد الطقس أثناء الطلب.
- إذا لم توجد بيانات محفوظة للمزرعة، يرجع `503 weather_unavailable` بدل أصفار.
- عند تعطل المزوّد، أبقِ آخر قراءة محفوظة وأظهر وقت تحديثها.

## 2. التوقعات

### `GET /api/farms/:farmId/weather/forecast?granularity=hourly|daily`

**Request:** `granularity` مطلوب، وقيمته `hourly` أو `daily`.

**Response — مثال يومي:**
```json
{
  "farmId": "a1b2c3d4-5e6f-7890-abcd-ef1234567890",
  "granularity": "daily",
  "items": [
    {
      "date": "2026-11-29",
      "tempMinC": 19.1,
      "tempMaxC": 33.4,
      "rainProbability": 10,
      "rainMm": 0,
      "windMaxKmh": 22,
      "uvIndexMax": 9
    }
  ],
  "source": "open-meteo",
  "fetchedAt": "2026-11-28T06:00:00+02:00"
}
```

**قواعد:** اليومي يرجع 7 نقاط، والساعي يرجع 24 نقطة. إذا لم تتوفر بيانات كافية، يرجع `503 weather_unavailable` بدل قائمة ناقصة. قيمة غير صالحة لـ`granularity` ترجع `400 invalid_granularity`.

## 3. المخاطر الحالية

### `GET /api/farms/:farmId/weather/risks`

**Request:** `farmId` في المسار. لا يوجد body أو query params.

**Response:**
```json
{
  "farmId": "a1b2c3d4-5e6f-7890-abcd-ef1234567890",
  "items": [
    {
      "id": "8f3e0000-0000-4000-8000-000000000001",
      "type": "heat_stress",
      "level": "high",
      "probability": 82,
      "confidence": "high",
      "expectedStart": "2026-11-28T13:00:00+02:00",
      "expectedEnd": "2026-11-28T17:00:00+02:00",
      "zoneId": "zone-2",
      "cropId": "tomato",
      "ruleId": "heat-stress.high",
      "inputs": { "tempC": 41.5, "humidity": 15 }
    }
  ],
  "evaluatedAt": "2026-11-28T12:05:00+02:00"
}
```

قائمة `items` الفارغة تعني عدم وجود مخاطر حاليًا، وليست خطأ. هذا endpoint يقرأ نتائج محرك القواعد ولا يشغله أثناء الطلب.

## 4. التوصيات

### `GET /api/farms/:farmId/weather/recommendations?lang=ar|en`

**Request:** `lang` اختياري، يقبل `ar` أو `en`، والافتراضي `ar`.

**Response:**
```json
{
  "farmId": "a1b2c3d4-5e6f-7890-abcd-ef1234567890",
  "items": [
    {
      "id": "rec-01",
      "riskIds": ["8f3e0000-0000-4000-8000-000000000001"],
      "priority": 1,
      "actionKeys": [
        "weather.actions.increaseShadeNet",
        "weather.actions.checkSoilMoisture"
      ],
      "explanation": "درجات الحرارة مرتفعة والرطوبة منخفضة على محصول الطماطم.",
      "lang": "ar",
      "cropId": "tomato",
      "stageId": "flowering",
      "validUntil": "2026-11-28T17:00:00+02:00",
      "origin": "rules+ai"
    }
  ]
}
```

إذا تعطل شرح الذكاء الاصطناعي، أرجع التوصيات المعتمدة على القواعد مع `origin: "rules"` وشرح نصي بديل. لا تجعل فشل AI يمنع ظهور التوصية.

## 5. سجل الطقس

### `GET /api/farms/:farmId/weather/history?from=&to=`

**Request:** تاريخا `from` و`to` بصيغة `YYYY-MM-DD`، شاملان. أقصى فترة مسموحة 90 يومًا.

**Response:**
```json
{
  "farmId": "a1b2c3d4-5e6f-7890-abcd-ef1234567890",
  "range": { "from": "2026-09-01", "to": "2026-11-28" },
  "daily": [
    { "date": "2026-09-01", "tempAvgC": 29.4, "rainMm": 0, "humidityAvg": 41 }
  ],
  "riskHistory": [
    { "date": "2026-09-03", "type": "heat_stress", "level": "moderate" }
  ]
}
```

فترة أطول من 90 يومًا ترجع `400 range_too_large`. إذا لم توجد بيانات في الفترة، أرجع `200` مع قائمتين فارغتين.

## 6. التنبيهات

### `GET /api/alerts?farmId=&type=&riskLevel=&status=`

**Request query params:**
- مطلوب: `farmId`.
- اختياري: `type`, `riskLevel`, `status`, `page`, `pageSize`.
- `riskLevel`: `low`, `moderate`, `high`, `critical`.
- `status`: `open`, `acked`, `resolved`.

**Response:**
```json
{
  "items": [
    {
      "id": "alert-77",
      "farmId": "a1b2c3d4-5e6f-7890-abcd-ef1234567890",
      "zoneId": "zone-2",
      "type": "weather_heat_stress",
      "riskLevel": "high",
      "severity": "warning",
      "status": "open",
      "raisedAt": "2026-11-28T11:00:00+02:00",
      "expectedAt": "2026-11-28T13:00:00+02:00",
      "affected": { "zoneIds": ["zone-2"], "cropIds": ["tomato"] },
      "actionKeys": ["weather.actions.increaseShadeNet"],
      "assessmentId": "8f3e0000-0000-4000-8000-000000000001",
      "origin": "rules"
    }
  ],
  "total": 4,
  "page": 1,
  "pageSize": 20
}
```

### `PATCH /api/alerts/:id`

**Request body:** لتأكيد التنبيه استخدم `acked`، ولإنهائه استخدم `resolved`.
```json
{ "status": "acked" }
```

**Response:** التنبيه بعد التحديث، بنفس بنية عنصر التنبيه أعلاه. عند الحل، أضف `resolvedAt`.

الانتقالات المسموحة: `open` إلى `acked` أو `resolved`، و`acked` إلى `resolved`. لا تسمح بإعادة `resolved` إلى `open`؛ أرجع `409 invalid_transition`.

## 7. تفضيلات الإشعارات

### `GET /api/notifications/preferences`

**Request:** لا يوجد. يرجع تفضيلات المستخدم المسجل دخوله فقط.

**Response:**
```json
{
  "items": [
    { "channel": "in_app", "minLevel": "low", "consentedAt": null },
    { "channel": "push", "minLevel": "moderate", "consentedAt": "2026-10-01T09:00:00+02:00" },
    { "channel": "email", "minLevel": "high", "consentedAt": "2026-10-01T09:00:00+02:00" },
    { "channel": "sms", "minLevel": "critical", "consentedAt": null }
  ]
}
```

### `PATCH /api/notifications/preferences`

**Request body:** يمكن إرسال القنوات التي تغيرت فقط.
```json
{
  "items": [
    { "channel": "push", "minLevel": "high" }
  ]
}
```

**Response:** تفضيلات المستخدم بعد التحديث، بنفس بنية استجابة `GET`.

**قواعد:** يلزم تسجيل موافقة صريحة قبل تفعيل email أو SMS. لا يمكن تعطيل تنبيهات `in_app` الحرجة أو ضبط حدها فوق `low`.

## الأخطاء المشتركة

أعد الأخطاء بصيغة Problem Details موحدة:
```json
{
  "code": "weather_unavailable",
  "message": "No weather data has been fetched for this farm yet.",
  "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-01"
}
```

| HTTP | `code` | السبب |
|---|---|---|
| `400` | `invalid_granularity` | `granularity` ليست `hourly` أو `daily` |
| `400` | `range_too_large` | فترة السجل أطول من 90 يومًا |
| `400` | `farm_id_required` | `farmId` غير موجود في طلب التنبيهات |
| `400` | `consent_required` | تفعيل email أو SMS دون موافقة صريحة |
| `400` | `critical_in_app_required` | محاولة تعطيل تنبيهات in-app الحرجة |
| `404` | `farm_not_found` | المزرعة غير موجودة أو ليست ضمن مؤسسة المستخدم |
| `404` | `alert_not_found` | التنبيه غير موجود |
| `409` | `invalid_transition` | انتقال حالة التنبيه غير مسموح |
| `503` | `weather_unavailable` | لا توجد قراءة أو توقعات محفوظة بعد |

## البيانات الأساسية

| الكيان | أهم البيانات |
|---|---|
| Weather snapshot | `farmId`, `tempC`, `feelsLikeC`, `humidity`, `windKmh`, `rainMm`, `rainProbability`, `uvIndex`, `source`, `observedAt`, `fetchedAt`, `validUntil` |
| Forecast point | `farmId`, `granularity`, `forecastAt`, درجات الحرارة، المطر، الرطوبة، الرياح، UV |
| Risk assessment | `farmId`, `zoneId`, `cropId`, `type`, `level`, `probability`, `confidence`, `ruleId`, `inputs`, `expectedStart`, `expectedEnd` |
| Alert | `farmId`, `type`, `riskLevel`, `severity`, `status`, `assessmentId`, `raisedAt`, `resolvedAt`, `actionKeys`, `origin` |
| Recommendation | `farmId`, `riskIds`, `priority`, `actionKeys`, `explanation`, `validUntil`, `origin` |
| Notification preference | `userId`, `channel`, `minLevel`, `consentedAt` |
| Notification log | `userId`, `alertId`, `channel`, `status`, `sentAt`, `error` |

القيم الأساسية:
- `granularity`: `hourly`, `daily`
- مستوى الخطر: `low`, `moderate`, `high`, `critical`
- حالة التنبيه: `open`, `acked`, `resolved`
- قناة الإشعار: `in_app`, `push`, `email`, `sms`
- مصدر التوصية: `rules`, `rules+ai`

## التحديثات الخلفية

لا تشغّل مزود الطقس أو محرك المخاطر أثناء طلبات HTTP. استخدم مهام مجدولة:

1. **Weather Fetcher:** يجلب القراءة ويحفظها؛ عند فشل المزوّد يحتفظ بآخر قراءة ويسجل الخطأ.
2. **Forecast Updater:** يحدث 24 توقعًا ساعيًا و7 توقعات يومية.
3. **Risk Analyzer:** يشغل محرك القواعد ويحفظ نتائج المخاطر.
4. **Alert Generator / Resolver:** ينشئ التنبيهات للمخاطر الجديدة ويحل التنبيهات التي انتهت أسبابها.
5. **Recommendation Explainer:** يضيف شرح AI بعد القواعد؛ عند الفشل يستخدم شرحًا بديلًا قائمًا على القواعد.
6. **Notification Dispatcher:** يرسل التنبيهات إلى القنوات المسموح بها ويسجل محاولات الإرسال.

## قواعد التنفيذ والأمان

- كل قراءة وكتابة مرتبطة بمزرعة ومؤسسة المستخدم؛ لا تسمح بقراءة بيانات مؤسسة أخرى عبر تخمين `farmId`.
- استخدم مصادقة وصلاحيات المنصة الحالية، ولا تنشئ آلية تسجيل دخول جديدة لهذه الخدمة.
- استجابة مزود الطقس والذكاء الاصطناعي لا تتحكم مباشرة بالمزرعة. محرك القواعد وحده يحدد مستوى الخطر والإجراءات.
- مفاتيح مزود الطقس وAI تحفظ في backend secrets، ولا ترسل للواجهة.
- التواريخ بصيغة ISO 8601 مع منطقة زمنية، مثل `2026-11-28T14:00:00+02:00`.
- حقول الوحدات تحمل الوحدة في اسمها، مثل `tempC`, `windKmh`, `rainMm`.

## نقاط تحتاج قرارًا

- اختيار تقنية backend ومزوّد الطقس وAI.
- صلاحيات Admin على بيانات الطقس.
- حدود قواعد المخاطر ومتى تزال حالة placeholder.
- مزودو push/email/SMS وشروط الموافقة على الإشعارات.
- توحيد رد الصلاحيات: مواصفات farm تقترح `404` للمزرعة غير المتاحة، بينما تحديث التنبيه يذكر `403` للمؤسسة غير المصرح بها؛ يُفضّل اعتماد `404` في الحالتين لتجنب كشف وجود بيانات مؤسسة أخرى.
