---
title: "PLC basics — Siemens S7-1200 দিয়ে শুরু"
description: "PLC কী, input/output, scan cycle, ladder logic-এর মূল ধারণা বাংলায়।"
date: 2026-12-26
tags: ["PLC","Siemens","automation"]
lang: bn
section: blog
featured: false
---

PLC (Programmable Logic Controller) হলো industrial machine control-এর computer। Sensor থেকে input নিয়ে, program অনুযায়ী সিদ্ধান্ত নিয়ে motor/valve-এ output দেয়।

## Scan cycle

1. Input পড়া
2. Program execute করা
3. Output update করা

এই cycle প্রতি সেকেন্ডে বহুবার ঘোরে।

## Ladder logic

Relay circuit-এর মতো করে আঁকা program। Contact = শর্ত, coil = output। Start-Stop motor circuit ladder-এ সবচেয়ে পরিচিত উদাহরণ।

## সাধারণ প্রশ্ন

**কোন PLC দিয়ে শুরু করব?** Siemens S7-1200 + TIA Portal বাংলাদেশে প্রচলিত, শেখার resource বেশি।

**PLC আর microcontroller-এর পার্থক্য?** PLC industrial পরিবেশের জন্য তৈরি — noise, temperature সহ্য করে, 24V signal ব্যবহার করে।

Motor current হিসাব: [wattwise.asf.sale](https://wattwise.asf.sale) — WattWise calculator। লেখক: আহম্মেদ জিসান ([Waiz Kuruni Ahmed Zisan](https://wkazisan.pro.bd))।
