---
title: How to remove Gravity Forms entries after they are captured in Dataverse
sidebar_position: 21
slug: /knowledge-base/gravity-forms-remove-captured-entries
tags:
    - Knowledge base
    - DataPress
    - Gravity Forms
    - Power Automate
description: How to trash or permanently delete Gravity Forms entries once Form Capture has recorded them in Dataverse, using a small WordPress endpoint and a Power Automate flow.
---

If your forms collect sensitive information, you may not want a copy of every submission to stay in WordPress once it has been recorded in Dataverse. This article shows how to trash or permanently delete a Gravity Forms entry after it has been captured. The setup has two parts:

1. A small REST endpoint added to your WordPress site that trashes or deletes a single Gravity Forms entry.
2. A Power Automate flow that calls the endpoint once the **WordPress Form Submission** row in Dataverse is **Completed**.

Dataverse makes the decision, so you choose in the flow which forms get their entries removed.

## Prerequisites

- **Form Capture** is enabled for the form and runs **after submission**. In "before submission" mode the entry doesn't exist yet when it is captured, so Dataverse doesn't know the entry ID.
- A **WordPress Sites** record in Dataverse for your site, with the login and [application password](../../getting-started.md) of a WordPress administrator. Any user with the Gravity Forms *Delete Entries* capability also works.
- Your site is served over **HTTPS**. WordPress application passwords don't work over plain HTTP.
- Pretty permalinks are enabled. The REST API doesn't work at `/wp-json/` with **Plain** permalinks.
- A Power Automate licence that includes the premium **HTTP** connector.
- The flow's Dataverse connection can read the **Password** column of **WordPress Sites**. Add the user to the **WordPress Site Password** column security profile, or use a system administrator account.

## Step 1: Add the endpoint to WordPress

Add the following code to your child theme's `functions.php` file, or use a code snippets plugin.

```php
add_action( 'rest_api_init', function () {
    register_rest_route( 'datapress/v1', '/gf-entry', [
        'methods'             => 'POST',
        'permission_callback' => fn() => class_exists( 'GFCommon' ) && GFCommon::current_user_can_any( 'gravityforms_delete_entries' ),
        'callback'            => function ( WP_REST_Request $r ) {
            $id    = (int) $r['entry_id'];
            $trash = $r['mode'] === 'trash';
            $entry = GFAPI::get_entry( $id );
            if ( is_wp_error( $entry ) ) {
                return [ 'entry_id' => $id, 'result' => 'not_found' ];
            }
            if ( (int) $entry['form_id'] !== (int) $r['form_id'] ) {
                return new WP_Error( 'form_mismatch', 'Entry belongs to another form.', [ 'status' => 409 ] );
            }
            $done = $trash ? GFAPI::update_entry_property( $id, 'status', 'trash' ) : GFAPI::delete_entry( $id );
            if ( is_wp_error( $done ) || $done === false ) {
                return new WP_Error( 'failed', 'Entry could not be removed.', [ 'status' => 500 ] );
            }
            return [ 'entry_id' => $id, 'result' => $trash ? 'trashed' : 'deleted' ];
        },
    ] );
} );
```

The endpoint is `POST https://<your-site>/wp-json/datapress/v1/gf-entry` and takes a JSON body:

| Parameter  | Description |
|------------|-------------|
| `entry_id` | Gravity Forms entry ID. |
| `form_id`  | Gravity Forms form ID. The entry is removed only if it belongs to this form. |
| `mode`     | `trash` moves the entry to the Gravity Forms trash. Any other value, or no value, deletes the entry permanently. |

The response is `{"entry_id": 123, "result": "deleted"}`, where `result` is `deleted`, `trashed` or `not_found`.

:::warning
A permanent delete also removes the files uploaded with the entry, its notes and its meta, and can't be undone. For forms with file uploads, first enable **Include file contents** in the [Universal Capture settings](/forms/universal-capture) and verify that the uploaded files are stored in Dataverse, not just linked to WordPress. Waiting for **Completed** alone is not sufficient for link-only capture. Enable permanent deletion only after verifying the file copies, and remove entries only after the row is **Completed**.
:::

If the entry is already gone, the endpoint returns `not_found` with HTTP 200, so running the flow again is safe.

You can test the endpoint from a terminal:

```bash
curl -u 'admin:xxxx xxxx xxxx xxxx xxxx xxxx' \
  -H 'Content-Type: application/json' \
  -d '{"entry_id": 123, "form_id": 5, "mode": "trash"}' \
  https://example.com/wp-json/datapress/v1/gf-entry
```

## Step 2: Create the Power Automate flow

Create an **Automated cloud flow** with the following steps. The finished flow looks like this:

![Power Automate flow that removes captured Gravity Forms entries](../img/gf-remove-entries-flow.png)

**1. Trigger: When a row is added, modified or deleted (Microsoft Dataverse)**

- **Change type**: Added or Modified
- **Table name**: WordPress Form Submissions
- **Scope**: Organization
- **Select columns**: `statuscode`
- **Filter rows**:

  ```
  statuscode eq 763010002 and alexacrm_sourcename eq 'gravityforms' and alexacrm_formid eq 5
  ```

  `763010002` is the **Completed** status. Replace `5` with your form ID. To include several forms, use `(alexacrm_formid eq 5 or alexacrm_formid eq 7)`.

**2. List rows (Microsoft Dataverse)**: find the WordPress site the submission came from. Rename the step to `Get site`.

- **Table name**: WordPress Sites
- **Select columns**: `alexacrm_siteurl,alexacrm_login,alexacrm_password`
- **Filter rows**:

  ```
  (alexacrm_siteurl eq '@{triggerOutputs()?['body/alexacrm_site']}' or alexacrm_siteurl eq '@{triggerOutputs()?['body/alexacrm_site']}/')
  ```

- **Sort By**: `alexacrm_siteurl asc`
- **Row count**: 1

The submission's **Site** column (`alexacrm_site`) holds the URL of the WordPress site that sent it, without a trailing slash. The filter matches only that URL, with or without a trailing slash. If you have only one WordPress site, you can filter on `alexacrm_isdefault eq true` instead.

**(Optional) Stop when no site is found.** This step isn't shown in the screenshot above. Without it, if no WordPress Sites row matches, the **HTTP** step fails because its URI is empty, and nothing is deleted. To stop the flow cleanly instead, add a **Condition** that checks `empty(outputs('Get_site')?['body/value'])`. If it's true, end the flow with **Terminate** and correct the WordPress Sites record; if it's false, continue with the steps below.

**3. Compose**: pick the site row. Rename the step to `Site`.

- **Inputs**: `first(outputs('Get_site')?['body/value'])`

**4. HTTP**: call the endpoint.

- **Method**: POST
- **URI**: `@{outputs('Site')?['alexacrm_siteurl']}/wp-json/datapress/v1/gf-entry`. If the URL in your WordPress Sites record ends with `/`, leave the slash out before `wp-json`.
- **Headers**: `Content-Type`: `application/json`
- **Body**:

  ```json
  {
    "entry_id": "@{triggerOutputs()?['body/alexacrm_submissionid']}",
    "form_id": @{triggerOutputs()?['body/alexacrm_formid']},
    "mode": "delete"
  }
  ```

- **Authentication**: Basic
  - **Username**: `@{outputs('Site')?['alexacrm_login']}`
  - **Password**: `@{outputs('Site')?['alexacrm_password']}`

In the HTTP step's **Settings**, turn on **Secure inputs** and **Secure outputs** so the password doesn't appear in the flow run history.

Use `"mode": "trash"` if you'd rather keep entries in the Gravity Forms trash for a while. The form's [personal data retention settings](https://docs.gravityforms.com/personal-data-settings/) can empty the trash later.

**5. (Optional) Record the outcome.** Add a **Condition** on `body('HTTP')?['result']`. For example, add a note to the submission row, or notify someone when the call fails.

## Security

The endpoint can't be called anonymously. WordPress checks the `permission_callback` before running any code. A request without valid credentials gets HTTP 401, and a signed-in user without the Gravity Forms *Delete Entries* capability gets HTTP 403. A browser session alone isn't enough either: WordPress ignores login cookies on REST requests that don't include a valid nonce, so another website can't trick a signed-in administrator's browser into calling the endpoint.

The real asset to protect is the credential. The flow above uses the login stored on the **WordPress Sites** record, which is usually a full administrator. Anyone who obtains that application password controls the whole site. To limit the damage if it leaks, use a dedicated low-privilege user for this flow.

**1. Create a role that can only delete entries.** Add this to `functions.php` next to the endpoint:

```php
add_action( 'init', function () {
    if ( ! get_role( 'gf_entry_remover' ) ) {
        add_role( 'gf_entry_remover', 'Gravity Forms Entry Remover', [ 'read' => true, 'gravityforms_delete_entries' => true ] );
    }
} );
```

**2. Create the user.** In WordPress, add a new user with the **Gravity Forms Entry Remover** role. Edit the user and create an application password for it.

**3. Store the credentials in a secret.** Keep the username and application password in [Azure Key Vault](https://learn.microsoft.com/connectors/keyvault/) and read them with the **Get secret** action, or use a Power Platform [secret environment variable](https://learn.microsoft.com/power-apps/maker/data-platform/environmentvariables-azure-key-vault-secrets). In the HTTP step, use these values for **Username** and **Password**. You still need the **Get site** step for the site URL, but you can remove `alexacrm_login` and `alexacrm_password` from its **Select columns**.

This user can sign in to wp-admin, but it can't do anything except view its profile and delete form entries. If the password leaks, revoke it from the user's profile without affecting DataPress.

Also:

- Keep **Secure inputs** and **Secure outputs** turned on for every step that handles the password.
- Share the flow only with people who are allowed to delete form data.

## Test the setup

1. Submit the form on your site.
2. In Dataverse, open **WordPress Form Submissions** and wait until the row is **Completed**.
3. Check the flow run history. The HTTP step should return `deleted` or `trashed`.
4. In WordPress, open **Forms > Entries** for the form. The entry should be gone, or listed on the **Trash** tab.

## Troubleshooting

| Symptom | Cause |
|---------|-------|
| HTTP 401 | Wrong login or application password, or the site isn't on HTTPS. Some hosts strip the `Authorization` header and need a server configuration change. |
| HTTP 403 `rest_forbidden` | The WordPress user lacks the Gravity Forms *Delete Entries* capability, or Gravity Forms is inactive. |
| HTTP 404 `rest_no_route` | The snippet isn't loaded, or the site uses Plain permalinks. |
| HTTP 409 `form_mismatch` | The entry ID belongs to a different form than `form_id`. |
| `alexacrm_submissionid` is empty | Form Capture runs **before submission**. Switch it to **after submission**. |
| **Get site** returns no rows | The **URL** in the WordPress Sites record doesn't match the submission's **Site** column. Compare the two, including `http`/`https` and `www`. |
| Password is empty in the flow | The flow connection can't read the secured **Password** column. See [Prerequisites](#prerequisites). |
| The flow doesn't trigger | Check the filter. The row must reach the **Completed** status; **Failed** submissions are skipped on purpose. |
