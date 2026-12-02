---
title: Ninja Forms
sidebar_position: 6
premium: true
slug: /addons/ninja
tags:
    - Ninja Forms
    - DataPress
---

<p class="lead">Use Ninja Forms to manage your organization data</p>

## Introduction

export const Highlight = ({children, color}) => (
  <span
    style={{
      backgroundColor: color,
      borderRadius: '2px',
      color: '#fff',
      padding: '0.2rem',
    }}>
    {children}
  </span>
);

<Highlight color="#567bbf">Premium feature! This feature is available in the addon to the premium extension.</Highlight>

Our plugin supports Ninja Forms. So you can use it instead of HTML or Power Apps forms

When you create a form you need to map fields to the Dataverse columns. Please follow these steps:

1. Open `Emails & Actions` tab.
2. Click `Add new action`.
3. Choose `Send to Dataverse` step.
4. Choose necessary table in the table dropdown.
5. Map the Ninja form fields to the crm table columns. 


When you have created the form, clicked the `Done` button and got back to the Forms tab, you can see the shortcode how to create a page with this form.

## Lookup Fields
To work with lookup columns you can choose the `Dataverse Lookup` column.

To select a view, you need to open the `Dataverse Lookup` column settings and choose necessary table and view.

If you want to set a default value for Dataverse Lookup just type its id:
```php
   98837486-742e-ed22-9db1-00224893bd2f
```

Also you can use fetchXML filter:
```twig
   <filter>
		<condition attribute="address1_city" operator="eq" value="Sydney" />
   </filter>
```

## Universal Capture

Universal Capture is an alternative submission method. Instead of writing records directly to Dataverse tables, it sends submissions to a dedicated capture table for processing in the background. Use it when you need reliable data collection and automation across several tables. Read [Form Submission Methods](/forms/forms-general) to compare it with Send To Dataverse.

Universal Capture is a premium feature.

To use it, add the form action in **Emails & Actions**:

1. Open the `Emails & Actions` tab.
2. Click `Add new action`.
3. Choose `Dataverse Form Capture` instead of `Send to Dataverse`.
4. Map the Ninja Forms fields to the capture columns.
5. Click `Done`, then copy the shortcode from the Forms tab.

:::note
Universal Capture routes data through an intermediary table, so it is less suitable for direct record updates. Use `Send to Dataverse` for editing existing records.
:::