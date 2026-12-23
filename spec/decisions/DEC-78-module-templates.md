---
title: "DEC-78 · A module defined once is a template for the next project"
description: The definition of a module any business needs is kept in business-modules/, copied into a project and adapted by answering its questions
owner: Kevin
version: "1.0"
updated: "2026-12-22"
---

# DEC-78 · A module defined once is a template for the next project

**Date:** 2026-12-22 · Extends [`DEC-30`](DEC-30-discovery-before-prds.md), which reuses the words of an industry · Decided by Kevin

Every business sells and charges, and each project defined it again from nothing.

| Decided | Why |
|---|---|
| **A template is the whole definition of a module, and the questions that adapt it** ([the form](../../business-modules/README.md)) | The questions make it useful: a client answers ten things instead of reading twenty pages |
| **It is copied, answered, and from there it is the project's**; the PRD keeps which template and version it came from | What a client approved never moves by itself |
| **They are public, in the framework, in `business-modules/`** | How a CRM works is no secret; adapting and building it is the work |
| **A template comes out of a module already defined and used**, never the other way | One written first guesses what another business needs |
| **It holds nothing of a client**: no data, name or rule | It is public |
| **First sales and finance, from OpenPEDD Cloud; then users and permissions** | Every project has them |

A template's PRD passes [`RULE-54`](../foundations/rules/definition.md#rule-54) as any other: one area, and the entities it owns.
[`specify`](../modules/specify/prd.md) offers one when a module it is about to define has it.

| Option | Discarded, and why |
|---|---|
| Only the PRD | Its entities and permissions are thought again each time |
| The definition with its code | Two things to keep. It can come later, once two projects used the same one |
| Linked, and updated by itself | It would change what a client approved |
| Private to who sells the work | The framework loses a reason to be tried |
