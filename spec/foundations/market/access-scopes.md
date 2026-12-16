---
title: Access scopes
description: MKT-41 · How Dataverse and HubSpot say how far a role reaches, and whose a row is, and what one real spec did without it. Surveyed 2026-12-16
owner: Kevin
version: "1.0"
updated: "2026-12-16"
---

# MKT-41 · Access scopes

Surveyed on 2026-12-16, from each product's own docs, read that day.

| Product | Every row | A group's | One's own | None | Whose a row is | Several roles | Source |
|---|---|---|---|---|---|---|---|
| **Microsoft Dataverse** | Organization | Business unit, and the ones under it (Parent: Child) | User | None | Two columns at once: its owner, a user or a team, and its **Owning Business Unit** | Cumulative | `learn.microsoft.com/power-platform/admin/security-roles-privileges`, `/admin/wp-security-cds` |
| **HubSpot** | All | Their team's | Theirs | None | An owner, and the owner's teams | — | `knowledge.hubspot.com/settings/hubspot-user-permissions-guide` |

| Finding | From |
|---|---|
| Four scopes are the common set: all, the group's, one's own and none. They are set per role and per action | Both |
| A row has a person **and** a group: one column cannot say both | Dataverse |
| A person in several groups holds a role in each of them | Dataverse |
| Rows nobody owns are a case of their own: HubSpot adds them to *theirs* or *their team's* with a checkbox | HubSpot |
| A spec written with OpenPEDD, of a product with three areas, had to make up a fourth value, `area`, for *only the areas where the person holds that role*. Its matrix was drawn with those cells as a *no*, and nothing said so | That spec, read on 2026-12-16 |
