# First Shift at UEL (new version, in `preview/`)

A 20-minute phone game for pairs of BTEC and T Level students. It's their first day on UEL's cyber security team, with four incidents that match the session's slides. Each has two hands-on tasks (40 points) and three decisions (60 points).

| Time | Incident | Tasks | Slides |
|---|---|---|---|
| 09:00 | Password audit | Match attacks to accounts, build a strong password | 6, 7 |
| 11:00 | Account under attack | Judge sign-ins, switch on MFA, find who was tricked | 3, 5 |
| 13:00 | Campus network | Find the infected device, set the firewall rules | 7 |
| 15:00 | Data breach | Black out personal data, report to the DPO | 3, 4 |

- **Play it:** `npm start`, then open http://localhost:8126/preview/. Add `#1` to `#4` to jump to an incident.
- **Change the words or questions:** edit `preview/content.js`, then run `npm test`. The tests catch mistakes such as a question with no right answer.
- **On the day:** publish it to a web host. `npm start` on a laptop can't serve 60 phones reliably.
- Progress stays on each phone and nothing is sent anywhere. There is no sound.

---

The rest of this file describes the original game, which is still at the root.

# First Day at UEL

A 20-minute phone game for BTEC and T Level students. The student's phone becomes a new UEL student's phone for one day, while somebody tries to get into their account. Choices made in the morning change what happens in the afternoon.

| Time | Part | What students do | Security+ ideas |
|---|---|---|---|
| 08:30 | Password attack | Keep a password alive while it is being cracked | Dictionary attacks, work factor |
| 09:00 | Campus Wi-Fi | Pick the real network, check certificates | Evil twin, WPA2-Enterprise, 802.1X |
| 10:00 | Setting up MFA | Sort factors, enter a live code | Factors, TOTP, SIM swapping |
| 11:30 | Your own devices | Fix ten settings on a phone and laptop | BYOD, hardening |
| 13:00 | Inbox flood | Cut scam messages before they land | Phishing, smishing, quishing |
| 14:30 | Unexpected prompts | Refuse fake MFA prompts, read a sign-in log | MFA fatigue, impossible travel |
| 16:00 | The missing laptop | Choose actions against the clock | Incident response, data at rest |

## Running it

It is a static site with no build step and nothing to install.

    npm start     # http://localhost:8126
    npm test      # game rules, SHA-1 and TOTP against the published test vectors

Progress is saved in the browser, so a reload picks up at the same part. Nothing is sent anywhere.

## How choices carry over

- A reused, weak or leaked password means the 14:30 prompts are for the student's own account. Otherwise they help Sam, a classmate.
- Encryption, Find My Device and backup, as set at 11:30, decide what is possible at 16:00.

## Before using it in class

The eduroam, MFA and Authenticator app details come from UEL's public IT pages. Everything else is general good practice, and the certificates, people and servers are made up. Ask IT Services to check it if it will be presented as official guidance.
