# RumourIn

A parody: LinkedIn's tone and typography, applied to office gossip.

The joke is structural, not cosmetic. Every LinkedIn convention is kept exactly —
the humblebrag announcement, "Thoughts?", the green *Open to work* frame, the
empty *Congratulate* button, the Premium paywall — and only the subject changes.
Aspiration becomes speculation. "I'm thrilled to announce" now precedes a rumour
about the pantry coffee machine.

The one idea that is actually a product rather than a gag: **Chain of custody.**
Every rumour carries its provenance — *overheard in the pantry → Rajesh → 4 family
groups → you* — and a source tier. It is the honest part of gossip, and it is the
part real social networks refuse to show.

Everything is fictional, and the site says so in a bar at the top, because a real
gossip app about real colleagues is defamation waiting to happen.

`localStorage` key `rumourin.v1` holds the rumours you post and the reactions you
click. No backend, no accounts, no network calls after load.

Run: `python3 -m http.server 8953` and open <http://127.0.0.1:8953/>.

Not affiliated with LinkedIn. No LinkedIn marks or assets are used — the wordmark
is `RumourIn` and the icon is a letter, not the `in` logo.
