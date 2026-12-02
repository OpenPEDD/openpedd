---
title: Team roles
description: MKT-30 · How GOV.UK, the UK's digital roles framework, Nielsen Norman Group and practitioners define the roles of a product team, from research to frontend, and who signs off what. Surveyed 2026-12-02
owner: Kevin
version: "1.0"
updated: "2026-12-02"
---

# MKT-30 · Team roles

Surveyed on 2026-12-02, from the pages each row names, read that day. Marked *unverified*: seen only
in search results.

## The sources

| Source | Names roles | Page |
|---|---|---|
| **GOV.UK Service Manual** | By craft, in a service team | *What each role does in a service team* (gov.uk/service-manual/the-team) |
| **DDaT capability framework** | By family: user-centred design, product and delivery, software development, quality assurance testing, data | understand-digital-data-roles-skills.service.gov.uk/role/… (the old ddat-capability-framework address redirects there) |
| **Nielsen Norman Group** | Disciplines, not titles: "job titles in our field are not standardized… one person may do the work of several of these areas" | *UX Disciplines Glossary*, 2026-10-23 |
| **Practitioners** | Design engineer, design systems, frontend | Vercel, *Design engineering at Vercel* (2024-03-29); Maggie Appleton, *Design engineers*; Google Design, *Why Google needs UX engineers*; Nathan Curtis, team models (2015) and *The fallacy of federated design systems* (2024); Brad Frost, *Front-of-the-front-end* (2021-02-16) |

## The roles

| Role, as the source names it | What it is | Signs off | Nearest role, and the line |
|---|---|---|---|
| **User researcher** (GOV.UK, DDaT) | "Helps your team learn about the people who will use your service"; plans and runs research with users, findings "based on data and evidence" | Not stated: owns the findings | Fewer responsibilities than a designer, research only (NN/g) |
| **Interaction designer** (GOV.UK, DDaT) · UX design (NN/g) | "Works out the best way to let users interact with services", the flow and each element | Its design decisions; a lead assures design quality across teams | GOV.UK has a first designer hired in discovery |
| **Product designer** (NN/g; an industry title) | "Designing a digital product from end to end, with attention to business goals and product strategy" | Not stated | UX design concentrated on one product; UI design is interaction plus visual design |
| **Content designer** (GOV.UK, DDaT) · UX writing (NN/g) | "Responsible for the content in your service": plans from user needs, writes plain and accessible content, reviews it for accuracy and style | Reviews content; challenges requests that do not serve users | Content design is broader than UX writing, the words in the interface (NN/g) |
| **Service designer** (GOV.UK, DDaT, NN/g) | The end-to-end journey: how people, processes, systems and touchpoints work together | Not stated | Also what happens inside the organization, which UX leaves out (NN/g) |
| **Design engineer** (Vercel, Appleton) · UX engineer (Google) | "At the intersection of design and engineering": prototypes, builds production UI, components for the system | Owns a UI end to end, with no formal sign-off | Skips the handoff and iterates in code; where it ends and frontend begins, no source fixes |
| **Design systems team** (Curtis) | A central team making "a design system as a product, serving products"; core maintainers curate what others contribute | The core maintainers approve contributions | Titles debated; a central team plus contributors from product teams |
| **Frontend developer** (DDaT) | "Designs, builds and improves website software": accessible code, progressive enhancement, prototypes, **web performance** | Feasibility of designs (GOV.UK, every developer) | Front of the front end, presentation and components; back of the front end, state and data (Frost) |
| **Accessibility specialist** (DDaT; not in the Service Manual) | Audits sites, services and documents, tests with assistive technology, coaches other roles | None formal; the head owns accessibility risk | GOV.UK makes accessibility every role's duty |
| **Test engineer** · **QA test analyst** (DDaT) · quality assurer (GOV.UK) | Builds and automates test suites in CI; designs tests against requirements and risk | Quality is the whole team's; the service owner holds it last | Engineer: automation; analyst: test design |
| **Performance analyst** (GOV.UK, DDaT) | KPIs, goals and benefits, measured from analytics, finance and feedback; owns the data's accuracy | Its measurement framework | Measures the **service**, not page speed |
| Frontend performance engineer | No source defines it; job posts only (*unverified*) | — | DDaT puts web performance in the frontend developer |
| **Product manager** · delivery manager (GOV.UK, DDaT) | Decides what to build and why; prioritizes; "accept user stories when complete". The delivery manager removes blockers and owns delivery | **The product manager accepts stories**: the only explicit sign-off in any source | Product management decides what; product design designs it (NN/g) |

## Across the sources

| Finding | Source |
|---|---|
| Roles are skills, not people: a team starts broad and grows by the service's size | GOV.UK, Service Standard point 6 |
| One person does the work of several roles | NN/g glossary |
| The government frameworks name roles by craft; industry titles (product designer, design engineer) are not standardized | DDaT · NN/g |
