---
title: "Learning Siemens PLC: notes from the trainee bench"
description: "S7-1200, TIA Portal and the habit of checking wiring before blaming the program."
date: 2026-11-09
tags: ["plc", "automation", "siemens"]
section: blog
featured: true
cover: "https://wkazisan.pro.bd/images/plc-hero-static.webp"
---

I trained in industrial automation at Ulterior Engineering Ltd and I am still self-learning. My main platform is the Siemens S7-1200 with TIA Portal.

## What I practise

- Ladder logic for motor start/stop, interlocking and sequencing
- Analog inputs and scaling
- HMI screens that an operator can read at a glance
- Modbus communication between devices

## The habit that matters most

Check the wiring and the field device before blaming the program. Most "PLC faults" I have chased were a loose terminal, a wrong sensor, or a supply that was not what the drawing said.

```st
// Structured Text example
IF Start_Button AND NOT Fault THEN
    Motor_Run := TRUE;
END_IF;
```
