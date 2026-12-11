# First shift: design

Status: rebuilt on 11 December 2026 after feedback. All four incidents are in `preview/` in the same format and need trying on real phones and with students. The original game is still at the root. See the README for the final list of tasks.

## Why
The session teaches BTEC and T Level computing students the security measures a university takes. The first version cast them as a student under attack. Its password game was confusing (good choices still cracked) and most other parts were tap-the-answer screens.

## What it is
Students have just joined UEL's cyber security team. Pairs share one phone and work together, with no roles or passing rules. About 20 minutes of play (assumed, not confirmed), then a short debrief.

| Incident | What they do | Slides |
|---|---|---|
| 1. Password audit | Match attacks to made-up staff accounts, then build a password and attack it | 6, 7 |
| 2. Account under attack | Judge sign-ins one by one, switch on MFA, find who was tricked | 3, 5 |
| 3. Campus network | Read the evidence, quarantine the infected device, set and test firewall rules, three decisions | 7 |
| 4. Data breach | Find the personal data, build the report to the DPO | 3, 4 |

## Rules
- Clear goal first, no timers, and a practice go where the action is new.
- Each incident: brief, one hands-on task (40 points), three scored decisions with reasons (60 points). This replaces the earlier "no quiz screens" rule.
- Serious tone, no sound. It will be played by about 60 people at once, so it must be published to a web host, not run from a laptop.
- Nothing bad happens without the reason being shown.
- Mistakes carry forward: an attacker let in during 2 is the one who steals the files in 4.
- Anything slide 8 lists as unconfirmed at UEL is labelled as simulated.
- Ends with a shift report matching the slides and two questions for pairs.

- Passwords: teach long, mixed and random. Symbols and numbers must matter, because that is what we tell people. (Feedback on the first version, which only rewarded words.)

## Approaches considered
- Two phones with split information: most talking, but needs set-up. Rejected.
- One laptop: most impressive, but needs laptops. Rejected.
- **One shared phone, no roles: chosen.** Simplest to run.

## How
Static site, no server. Ordinary page elements, with no canvas or sound. Replaces the seven current parts once the preview is approved.
