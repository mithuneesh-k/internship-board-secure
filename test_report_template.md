# Test report: secure integration

## Automated tests
```
(paste the npm test summary: tests, pass, fail)
```

## Manual checks in the browser
| Case | Steps | Expected | Result |
|---|---|---|---|
| Slow network | DevTools > Network > Slow 3G, reload | "Loading internships..." then cards | |
| API down | Stop the server, reload | Error message with Retry; Retry works after restart | |
| Empty result | Search "zzz" | Empty state with a way back | |
| Client validation | Submit an empty form | Errors next to fields, focus on the first | |
| Server validation | Remove `novalidate` checks in DevTools and send bad data | 400 details shown next to fields | |
| Duplicate | Apply twice with the same email | 409 message, no second row | |
| Closed role | Try a closed internship | Apply button disabled; API answers 409 | |
| Rate limit | Send 6 applications quickly | 429 message | |
| Keyboard | Apply using only the keyboard | Works; focus returns after closing | |

## Problems found and fixed
-
