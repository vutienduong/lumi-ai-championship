## 4. UX Wireframes (ASCII)

### 4.1. Main Dashboard – Persona Switcher

```text
+-------------------------------------------------------------+
|  Lumi  ✦ AI Life & Work Companion                           |
+-------------------------------------------------------------+
| [ Profile ]                                   [ Logout ]    |
+-------------------------------------------------------------+
| Mode:  (●) Lead    (○) Care    (○) Shop                     |
+-------------------------------------------------------------+
| Lumi Lead – Today’s Briefing                               |
|-------------------------------------------------------------|
|  • 3 PRs merged, 1 open with high risk                     |
|  • Incident: Staging outage resolved in 2h                 |
|  • Sprint: Velocity trending ↑ 12% last 7 days             |
|                                                             |
| [ View PR Risks ]   [ Prepare 1:1s ]   [ Generate Summary ] |
+-------------------------------------------------------------+
| Quick switch: "Hey Lumi, switch to Care mode"              |
+-------------------------------------------------------------+
```

---

### 4.2. Lumi Lead – PR Risk View

```text
+-------------------------------------------------------------+
| Lumi Lead – PR Risk Overview                                |
+-------------------------------------------------------------+
| [ Upload PR File ]  [ Paste Diff ]                          |
+-------------------------------------------------------------+
| PR #1287 – Refactor payment webhook                         |
| Risk: HIGH    [View Suggestions]                            |
|-------------------------------------------------------------|
| - Large changes in critical flow                            |
| - Missing tests for failure paths                           |
| - New external dependency not mocked                        |
+-------------------------------------------------------------+
| PR #1290 – Add logging to cron job                          |
| Risk: LOW                                                   |
+-------------------------------------------------------------+
| [ Generate Daily Briefing ]                                 |
+-------------------------------------------------------------+
```

---

### 4.3. Lumi Care – Voice Session

```text
+-------------------------------------------------------------+
| Lumi Care – Talk to Your Future Self                        |
+-------------------------------------------------------------+
| Mode:  (○) Lead   (●) Care   (○) Shop                       |
+-------------------------------------------------------------+
| How are you feeling today, Mikel?                           |
|                                                             |
|  [● Recording… 00:37 ]                                      |
|   "I'm overwhelmed with work and side projects..."          |
|                                                             |
|  Lumi (Future You):                                         |
|  --------------------------------------------------------   |
|  "I hear that you're carrying a lot right now.              |
|   Let's unpack what's truly essential this week..."         |
|  --------------------------------------------------------   |
|                                                             |
| [ Save Session ] [ View Mood Trend ]                        |
+-------------------------------------------------------------+
```

---

### 4.4. Lumi Shop – Shopping Request

```text
+-------------------------------------------------------------+
| Lumi Shop – Smart Gift & Outfit Finder                      |
+-------------------------------------------------------------+
| Mode:  (○) Lead   (○) Care   (●) Shop                       |
+-------------------------------------------------------------+
| What do you want to find today?                             |
| [ Gift for my wife, 30, loves books & coffee, budget $80 ]  |
| [  Generate Suggestions  ]                                  |
+-------------------------------------------------------------+
| Suggestions:                                                |
| 1) "Coffee & Book Night" bundle – $75                       |
|    - Artisan coffee beans                                   |
|    - Hardcover novel (romance/drama)                        |
|    - Handwritten note template                              |
|    [View Details] [Open Store]                              |
|                                                             |
| 2) Personalized mug + Kindle gift card – $70                |
|    [View Details] [Open Store]                              |
+-------------------------------------------------------------+
| [ See My Past Requests ]                                    |
+-------------------------------------------------------------+
```