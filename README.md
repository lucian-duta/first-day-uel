# First Shift at UEL

**Play it: https://lucian-duta.github.io/first-day-uel/**

A 20-minute phone game for pairs of BTEC and T Level students. It's their first day on UEL's cyber security team, with four incidents that match the session's slides. Each has two hands-on tasks (40 points) and three decisions (60 points).

| Time | Incident | Tasks | Slides |
|---|---|---|---|
| 09:00 | Password audit | Match attacks to accounts, build a strong password | 6, 7 |
| 11:00 | Account under attack | Judge sign-ins, switch on MFA, find who was tricked | 3, 5 |
| 13:00 | Campus network | Find the infected device, set the firewall rules | 7 |
| 15:00 | Data breach | Black out personal data, report to the DPO | 3, 4 |

- **Jump to an incident:** add `#1` to `#4` to the link.
- **Run it locally:** `npm start`, then open http://localhost:8126.
- **Change the words or questions:** edit `js/content.js`, then run `npm test` and push. The tests catch mistakes such as a question with no right answer.
- **On the day:** use the link above. `npm start` on a laptop can't serve 60 phones reliably.
- Progress stays on each phone and nothing is sent anywhere. There is no sound.

It's a simulation of common security practice in large organisations. It contains no real people, data or internal procedures, and isn't official UEL guidance.

An earlier version of the game is saved under the git tag `original-game`.
