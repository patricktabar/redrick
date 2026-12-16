---
slug: /
title: Introduction
sidebar_position: 1
---

Redrick is a React design system written for two readers: the person building the interface, and the agent
building it with them.

## What it is

- **105 families**, each a namespace of parts: `Dialog.Root`, `Dialog.Panel`, `Dialog.Close`.
- **Behaviour from React Aria.** Focus, keyboard, composition and ARIA come from it; we do not re-implement them.
- **Plain CSS with `--rdk-*` variables** and `data-*` state, not a utility class at every call site.
- **DTCG tokens** compiled by Style Dictionary: colour, space, radius, type, motion, elevation.

## How it is read

The prose you are reading is served two more ways: Storybook renders it beside the stories, and the MCP server
answers questions from it. That is why the guides live in one folder and are not rewritten per surface.

## Install

```bash
npm i @patricktabar/redrick-react @patricktabar/redrick-tokens @patricktabar/redrick-themes
npx -y @patricktabar/redrick-agents init
```

The second command writes `AGENTS.md` and `DESIGN.md` into your repository — what an agent reads before it
writes a component.
