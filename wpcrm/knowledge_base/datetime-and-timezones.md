---
title: Date/Time and Timezone Handling
sidebar_position: 10
tags:
  - DateTime
  - Timezone
  - Twig
  - Forms
---

# Date/Time and Timezone Handling

Dataverse is a multi-timezone system. The plugin automatically converts dates and times between Dataverse (UTC) and the viewer's timezone.

## Understanding Dataverse datetime behaviors

Dataverse stores dates in UTC but marks each column with a **behavior** that determines how they should be interpreted:

| Behavior | Format | Meaning | Example |
|----------|--------|---------|---------|
| **UserLocal** | DateAndTime | A moment in time (UTC) → convert to viewer's timezone | `scheduledstart` appointment, `createdon` |
| **UserLocal** | DateOnly | Midnight in the user's timezone (UTC) → show as calendar date | Birthday, anniversary |
| **TimeZoneIndependent** | Any | A fixed clock time → never convert | Office hours, recurring time |
| **DateOnly** | DateOnly | A calendar date → never convert | Holiday date |

**Example:** An appointment scheduled for `2026-07-01T09:00:00Z` (UserLocal, DateAndTime):
- In London (GMT+1): 10:00
- In New York (EDT-4): 05:00
- In Sydney (AEST+10): 19:00

## Viewer timezone resolution

The plugin determines the viewer's timezone in this order:

1. **Override:** Explicit timezone passed to a function (e.g., `datetime(record, 'attr', 'Europe/London')`)
2. **User:** Timezone set in the user's WordPress profile
3. **Browser:** Browser timezone (requires `ICDS_BROWSER_TIMEZONE` setting and the cookie)
4. **Site:** Site timezone (always available as fallback)

The resolved timezone is available as `{{ viewer.timezone }}` and `{{ viewer.timezone_source }}`.

## Twig examples

### Display datetime in viewer's timezone

```twig
{# UserLocal DateAndTime: automatically uses viewer's timezone #}
Meeting: {{ record.scheduledstart|date('d M Y H:i') }}

{# Explicitly show timezone #}
Times shown in {{ viewer.timezone }}
```

### Display date and time separately

```twig
{% set start = datetime(record, 'scheduledstart') %}
<strong>Date:</strong> {{ start|date('d F Y') }}<br>
<strong>Time:</strong> {{ start|date('H:i') }}
```

### Force a specific timezone

```twig
{# Always show in Sydney time #}
{{ datetime(record, 'scheduledstart', 'Australia/Sydney')|date('d M Y H:i') }}
```

### Query dates in viewer's timezone

```twig
{# Get UTC boundaries for viewer's local "today" #}
{% set today = viewer_range('today') %}

{% fetchxml collection="appointments" %}
<fetch>
  <entity name="appointment">
    <attribute name="subject" /><attribute name="scheduledstart" />
    <filter>
      <condition attribute="scheduledstart" operator="ge" value="{{ today.start }}" />
      <condition attribute="scheduledstart" operator="lt" value="{{ today.end }}" />
    </filter>
  </entity>
</fetch>
{% endfetchxml %}

Appointments today:
{% for appt in appointments %}
  - {{ appt.subject }}: {{ datetime(appt, 'scheduledstart')|date('H:i') }}
{% endfor %}
```

### Use link-entity columns

```twig
{# Owner's creation time #}
Created by {{ record.ownerid.name }} on {{ datetime(record, 'owner.createdon')|date('d M Y') }}
```

### For cached pages

```twig
{# Use local_time_tag() so the browser can re-render with its timezone #}
{{ local_time_tag(record, 'scheduledstart') }}
```

## Form datetime bindings

Forms can bind to datetime columns using special syntax:

| Binding | Binds to | Behavior |
|---------|----------|----------|
| `attr` | Full datetime or date (DateOnly format) | Date and time together |
| `attr:date` | Date part only | Date picker or date input |
| `attr:time` | Time part only | Time picker or time input |

Examples:

```twig
{# Bind entire datetime #}
{% form entity="appointment" name="Appointment" mode="edit" record=record.id %}
  <input type="date" name="scheduledstart" value="{{ datetime(record, 'scheduledstart')|date('Y-m-d') }}">
{% endform %}

{# Bind date and time separately #}
{% form entity="appointment" name="Appointment" mode="edit" record=record.id %}
  <input type="date" name="scheduledstart:date" value="{{ datetime(record, 'scheduledstart')|date('Y-m-d') }}">
  <input type="time" name="scheduledstart:time" value="{{ datetime(record, 'scheduledstart')|date('H:i') }}">
{% endform %}
```

When submitted:
- Full datetime: Both date and time are merged in the viewer's timezone.
- Date only: Time part from the existing value is preserved (or 00:00 on create).
- Time only: Date part from the existing value is preserved (or today in the viewer's timezone on create).

## Timezone sources and precedence

The plugin uses a hierarchy to determine the timezone:

```
Browser (if enabled + cookie)
  ↓
User profile (if set)
  ↓
Site setting (fallback)
```

You can see which source was used:

```twig
Timezone: {{ viewer.timezone }}
Source: {{ viewer.timezone_source }}
{# source: "browser", "user", "site", or "override" #}
```

## Common timezone issues

### "The time is off by an hour"

This usually happens around daylight-saving transitions. The plugin handles DST automatically, but make sure:

- The viewer's timezone is correct (check `{{ viewer.timezone }}`)
- The column's behavior is set correctly in Dataverse (check the column's Format / DateTimeBehavior)
- You're using the `datetime()` function for UserLocal columns (not raw `|date` filter)

### "The date is a day off"

This can happen when:

- The viewer's timezone differs from UTC by several hours
- Dataverse stores midnight in a different day than the viewer expects

This is correct behavior. For example, 2026-06-30 at midnight in Sydney (UTC+10) is stored as 2026-06-29T14:00:00Z in UTC.

### "My form update is in the wrong time"

Make sure:

- The form uses the new binding syntax (`attr:date`, `attr:time`) if you're updating date and time separately
- The timezone passed to the form is the same as displayed (usually automatic)

## Breaking changes from previous versions

- Pseudo-attributes (`_local`, `_utc`, `_local_date`, etc.) are removed. Use `datetime()` function instead.
- `ICDS_DATETIME_MODE` setting is removed.
- Filters `convert_timezone`, `timezone_offset`, `convert_to_utc`, `convert_from_utc` now **return** values instead of echoing them.
- `site.timezone` and `user.timezone` output format changed (now IANA IDs or ±HH:MM).
- Form binding suffixes (`__$dateonly`, `__$timeonly`, `_time`) are deprecated. Use `attr:date` and `attr:time` instead.

## Browser timezone (cached pages)

For visitor-facing sites with full-page caching, enable `ICDS_BROWSER_TIMEZONE` and use `local_time_tag()`:

```twig
{# Renders a <time> element that shows in the browser's timezone #}
{{ local_time_tag(record, 'scheduledstart') }}
```

The server renders the display text. The browser's JavaScript re-renders it if the browser timezone cookie is available, so cached pages always show the correct time.

## See also

- [Twig Templates](../twig.md#datetime-functions)
- [Entity Binding](../binding.md)
- [Configuration](../configuration.md#timezone-settings)
