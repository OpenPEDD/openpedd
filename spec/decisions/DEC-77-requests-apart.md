---
title: "DEC-77 · A request comes before the cycle, and has no branch"
description: Requests and developments are two things - the request is kept in the Cloud or an issue, and its branch is cut only when it is taken
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-77 · A request comes before the cycle, and has no branch

**Date:** 2026-12-22 · Amends [`DEC-23`](DEC-23-request-is-a-change.md): a request is no longer a change branch · Decided by Kevin

| Decided | Why |
|---|---|
| **A request and a development are two things** ([`ENT-25`](../foundations/domain/request.md), [`ENT-06`](../foundations/domain/change.md)) | Clients ask for more than is taken: each ask left a branch, and repeated ones were seen late |
| **A request is `draft`, `confirmed`, `agreed`, `declined` or `withdrawn`** | The names of [`DEC-27`](DEC-27-request-agreed.md): `accepted` is a requirement's. Whoever asks knows whose turn it is |
| **It lives in OpenPEDD Cloud, or in an issue**, and never changes the spec | What nobody took must not show in the repo |
| **Agreed, it brings one development, several, or joins one**, until that one's `build` starts ([`ARCH-21`](../foundations/architecture/requests.md#agreed)) | Work is cut by what can be delivered, not by how it was asked |
| **Its definition is copied once to the branch, and from there the branch counts** | Two copies kept equal drift: what `DEC-23` avoided stays avoided |
| **The conversation proposes to split, join or leave apart; whoever asks decides** | They know whether two asks are one |
| **Requests that have a branch end as they began** | Nothing in progress moves |

**What `DEC-23` got right stays:** once it is work, there is one place, with one ID.

**Discarded:** a branch from the first message, kept out of sight, which still numbers and fills the repo; the request's text kept beside
the branch and synced, which is the second list; an ID shared by both, since one request may bring several developments.
