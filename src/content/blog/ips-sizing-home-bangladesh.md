---
title: "বাসার IPS sizing — কত VA, কত Ah battery লাগবে"
description: "Load shedding-এর জন্য IPS ও battery হিসাব: মোট load, VA, Ah, DoD ও backup ঘণ্টা, উদাহরণসহ।"
date: 2026-12-26
tags: ["IPS", "battery backup", "Bangladesh"]
section: blog
featured: false
---

IPS sizing-এর মূল হিসাব দুইটা: মোট load থেকে VA, আর backup ঘণ্টা থেকে battery Ah। IPS ছোট হলে trip করবে, অযথা বড় হলে টাকা নষ্ট।

## Formula

- IPS VA = মোট Load (W) ÷ PF
- Battery Ah = Load (W) × backup (ঘণ্টা) ÷ (battery V × DoD × inverter efficiency)

DoD মানে battery-র কত অংশ ব্যবহার ধরছেন। Lead-acid battery প্রতিবার পুরো discharge করলে আয়ু কমে, তাই হিসেবে DoD 0.5 ধরা ভালো।

## উদাহরণ

4 fan (75W করে) 300W + 6 LED (12W) 72W + TV 80W + router 10W = মোট 462W।

PF 0.8 ধরলে VA = 462 ÷ 0.8 = 578 VA — তাই পরের পাওয়া size, 800 VA class।

4 ঘণ্টা backup, 12V battery, DoD 0.5, efficiency 0.85 ধরলে Ah = 462 × 4 ÷ (12 × 0.5 × 0.85) = 362 Ah। বাজারে পাওয়া battery size ও দাম যাচাই করে নিবেন; বড় Ah এক battery-তে না পেলে parallel বা 24V system ভাবতে হয়।

## সাধারণ ভুল

- Fridge-এর শুধু running watt ধরা — start-এর surge current অনেক বেশি, IPS-এর surge VA যাচাই করে নিবেন
- DoD 100% ধরে হিসাব করা — কাগজে backup মিললেও battery তাড়াতাড়ি নষ্ট হবে
- Battery cable ছোট size-এর বসানো — voltage drop-এ IPS আগেই low-battery trip করতে পারে

## সাধারণ প্রশ্ন

**Ah বাড়ালে কী হয়?** একই load-এ backup ঘণ্টা বাড়ে, তবে charger-এর ক্ষমতা আর charging time মিলিয়ে দেখতে হয়।

**Tubular নাকি flat plate?** সাধারণত tubular battery backup-এর কাজে বেশিদিন টেকে বলে পরিচিত — brand ও warranty যাচাই করে নিবেন।

নিজের load বসিয়ে হিসাব করুন: [WattWise IPS/Battery Calculator](https://wattwise.asf.sale/ups-ips-battery-calculator)। লেখক সম্পর্কে: [Waiz Kuruni Ahmed Zisan](https://wkazisan.pro.bd)।
