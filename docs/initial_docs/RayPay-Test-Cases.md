# RayPay test cases

## How to use this document

Every feature below has a one-line description, what to test for, and a table of test cases with the expected outcome. Run a feature's cases as soon as it is built, and again before release.

- **IDs:** each case has a short ID such as `AUTH-03`. Use it in bug reports and test code.
- **Test levels:** unit and component tests run in Jest, database tests in pgTAP, end-to-end flows in Maestro, and anything marked Manual is checked by hand on a real iPhone and Android phone.
- **Amounts:** limits are 100 NGN minimum and 500,000 NGN maximum per transfer. A new account starts with 50,000 NGN.
- **Pass rule:** a case passes only when the screen shows the expected outcome and the database agrees with it.

## Foundation and design system

**What it does:** sets up the project, the light and dark look, and the shared building blocks every screen uses.

**Test for:** the app builds and checks itself, missing settings fail early, and shared components behave the same in both themes.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| FND-01 | Run lint, type check, and unit tests locally and in CI | All pass with no errors |
| FND-02 | Start the app with the Supabase URL or key missing | App stops at startup with a clear message naming the missing setting |
| FND-03 | Search the app bundle and env files for a service-role key | None found. Only the project URL and anon key are present |
| FND-04 | Switch the phone between light and dark mode | Every screen switches colours with no unreadable text |
| FND-05 | Render Button in default, pressed, disabled, and loading states | Each state looks right, and a disabled or loading button ignores taps |
| FND-06 | Render OTPInput with 6 boxes, then paste a 6-digit code | Digits fill all boxes and focus moves correctly |
| FND-07 | Type on Keypad: digits, decimal point, delete | Display updates correctly and cannot exceed 2 decimals |
| FND-08 | Force a crash in a screen | ErrorBoundary shows the fallback screen with a retry button and logs to Sentry |
| FND-09 | Turn on screen reader and open each shared component | Each has a readable label and a sensible focus order |

## Onboarding and sign-in (email code)

**What it does:** shows the welcome slides, then signs a person in with their email and a 6-digit code, with no password.

**Test for:** valid and invalid input, code handling, resend and attempt limits, session saving, and screen guards.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| AUTH-01 | Open the app for the first time | Welcome screen shows, then Sign in |
| AUTH-02 | Enter an invalid email (no @, spaces, empty) and tap Get code | Inline error shows and no email is sent |
| AUTH-03 | Enter a valid email in capital letters | Email is saved in lowercase and a code is sent |
| AUTH-04 | Enter the correct 6-digit code | Signed in, and a new user goes to Set PIN |
| AUTH-05 | Enter a wrong code | Clear error shows, the boxes clear, and the attempt is counted |
| AUTH-06 | Enter a code after it has expired (over 10 minutes) | Error says the code expired and offers Resend |
| AUTH-07 | Tap Resend before the 59-second timer ends | Button is disabled and shows the countdown |
| AUTH-08 | Tap Resend repeatedly after the timer | A new code is sent, and the old code stops working. Rapid repeated requests are refused |
| AUTH-09 | Make too many wrong attempts | Further attempts are blocked with a wait message |
| AUTH-10 | Close and reopen the app while signed in | Goes to the lock screen, not Sign in |
| AUTH-11 | Open a signed-in screen while signed out (deep link) | Redirected to Sign in |
| AUTH-12 | Expire the session (revoke it in Supabase), then use the app | App signs out cleanly and shows Sign in |
| AUTH-13 | Check the Verify screen with no internet | Error says there is no connection, and nothing crashes |
| AUTH-14 | Check the OTP email in a real inbox | Arrives within a minute, from the right sender, not in spam |

## PIN and app lock

**What it does:** makes every user set a 4-digit PIN, checked by the server, and locks the app when it is left alone.

**Test for:** PIN rules, wrong-guess lockout, Face ID with PIN fallback, locking after background, and that the PIN can never be read back.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| PIN-01 | New user finishes sign-in | Set PIN screen shows, and Home cannot be reached until a PIN exists |
| PIN-02 | Set a PIN of 1234, 1111, or 0000 | Rejected as too easy to guess |
| PIN-03 | Enter a PIN with letters or fewer than 4 digits | Cannot be submitted |
| PIN-04 | Set a PIN, then confirm it with a different one | Error shows and the user starts again |
| PIN-05 | Set a valid PIN and confirm it | Face ID opt-in appears, then Home |
| PIN-06 | Check the database after setting a PIN | Only a hash is stored. The plain PIN appears nowhere, including logs |
| PIN-07 | Try to read the PIN columns as a signed-in app user | Refused. The app cannot see the PIN hash |
| PIN-08 | Reopen the app and unlock with the right PIN | Home opens |
| PIN-09 | Enter a wrong PIN once | Dots shake, error shows, and the attempt is counted |
| PIN-10 | Enter 5 wrong PINs in a row | PIN locks for 15 minutes with a clear message. A correct PIN is also refused during the lock |
| PIN-11 | Wait out the lock, then enter the right PIN | Unlocks and the wrong-attempt counter resets |
| PIN-12 | Unlock with Face ID | Home opens without the PIN |
| PIN-13 | Cancel or fail Face ID | PIN keypad is offered as a fallback |
| PIN-14 | Use a phone with no Face ID or fingerprint set up | Face ID option is hidden and the PIN works |
| PIN-15 | Send the app to the background for longer than the lock time | App shows the lock screen on return |
| PIN-16 | Send the app to the background for a few seconds | App returns without locking |
| PIN-17 | Open the app switcher while on a money screen | Screen content is hidden in the preview |

## Home

**What it does:** shows the balance and recent activity, and updates live when money moves.

**Test for:** correct balance formatting, loading and error states, and live updates from other users.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| HOME-01 | Open Home for a new account | Balance shows ₦50,000.00 and the welcome bonus appears in activity |
| HOME-02 | Open Home while data loads | Skeleton placeholders show, then real data |
| HOME-03 | Check large and small balances (₦0.50, ₦1,234,567.89) | Formatting is correct with the ₦ sign, commas, and 2 decimals |
| HOME-04 | Another user sends you money while Home is open | Balance and activity update within seconds with no refresh |
| HOME-05 | Pull down to refresh | Latest data loads and the spinner stops |
| HOME-06 | Open Home with no internet | Last known data shows with an offline banner |
| HOME-07 | Open Home when the server returns an error | Friendly error with a retry button |
| HOME-08 | New account with no payments | Empty state message shows, not a blank list |

## Transactions

**What it does:** lists every payment in and out, opens one for its full details, and lets the user share a receipt.

**Test for:** correct direction and counterparty, paging through long lists, detail accuracy, and privacy between users.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| TXN-01 | Open the list with sent, received, top up, and bill items | Each shows the right sign, amount, name, and date, newest first |
| TXN-02 | Account with over 50 transactions: scroll to the bottom | The next page loads with no repeats or gaps |
| TXN-03 | Open one transaction | Amount, status, counterparty, date, and reference match the database |
| TXN-04 | Share a receipt | Receipt image or text opens in the share sheet with correct details |
| TXN-05 | Compare the sender's and receiver's view of one transfer | Sender sees money out, receiver sees money in, same reference |
| TXN-06 | Open a transaction ID that belongs to another user | Not found. No data leaks |
| TXN-07 | Open the list with no internet | Cached list shows with an offline banner |
| TXN-08 | Test a very long name or note | Text is cut neatly and the layout does not break |

## Recipient lookup

**What it does:** finds the person you want to pay by email and shows a masked name so you can confirm it is them.

**Test for:** correct and incorrect emails, own-account blocking, privacy, and the lookup limit.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| RCP-01 | Enter the email of an existing user | Card shows first name and initial with the avatar |
| RCP-02 | Enter an email nobody has | Message says no account found. Nothing else is revealed |
| RCP-03 | Enter your own email | Blocked with a clear message |
| RCP-04 | Enter an invalid email | Inline error before any lookup is made |
| RCP-05 | Enter the same email in capital letters or with spaces | Still finds the account |
| RCP-06 | Look up an email of a deleted account | Treated as not found |
| RCP-07 | Make more than 20 lookups in 10 minutes | Further lookups are refused with a wait message |
| RCP-08 | Inspect the lookup response | Contains only the masked name and avatar, never the full email, balance, or ID |
| RCP-09 | Deny contacts permission | Manual entry still works with a short explanation |

## Send money

**What it does:** moves money from the user's wallet to another user's, after a PIN check, as one all-or-nothing step.

**Test for:** amount rules, PIN confirmation, correct balances on both sides, no double charge, no overspending, and clear failures.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| SND-01 | Send ₦1,000 with the correct PIN | Success screen shows. Sender balance drops by ₦1,000 and receiver's rises by ₦1,000 |
| SND-02 | Check the database after SND-01 | One transaction, two ledger rows (debit and credit), and balances equal the ledger totals |
| SND-03 | Enter 0, a negative number, or text | Continue stays disabled |
| SND-04 | Enter more than 2 decimals (10.555) | Extra digits are not accepted |
| SND-05 | Enter ₦99 (below the minimum) | Error says the minimum is ₦100 |
| SND-06 | Enter ₦500,001 (above the maximum) | Error says the maximum is ₦500,000 |
| SND-07 | Enter more than the balance | Error shows and no PIN prompt appears |
| SND-08 | Send exactly the full balance | Succeeds and the balance becomes ₦0.00 |
| SND-09 | Enter a wrong PIN at confirmation | Sheet shakes, no money moves, and the attempt is counted |
| SND-10 | Confirm with a PIN that is locked | Message says the PIN is locked, and no money moves |
| SND-11 | Tap Confirm twice quickly | One payment only. The button is disabled while sending |
| SND-12 | Lose the connection after tapping Confirm, then reconnect | Result screen shows the true status. Money moved once or not at all, never twice |
| SND-13 | Replay the same request with the same idempotency key | Server returns the original result with no second debit |
| SND-14 | Wait over 60 seconds after PIN confirmation, then submit | Server asks for the PIN again. No money moves |
| SND-15 | Send with an expired session | Signs out cleanly with no money moved |
| SND-16 | Send from a balance that dropped to below the amount after the screen loaded | Server refuses with a not-enough-money error. Balance stays correct |
| SND-17 | Add a note and send | Note appears on both users' transaction detail |
| SND-18 | Failure screen: tap Try again | Returns with the amount kept, and uses a fresh attempt only after a clear failure |
| SND-19 | Check the success screen text | It reads "Success" with correct spelling, amount, and recipient |
| SND-20 | Run 10 sends at once from a wallet that can afford only 3 | Exactly 3 succeed and the balance never goes below zero |

## Push notifications

**What it does:** tells the receiver on their phone when money arrives.

**Test for:** delivery, correct text, tapping through safely, and permission handling.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| PSH-01 | Receive a transfer while the app is closed | Notification shows the sender's name and amount |
| PSH-02 | Receive a transfer while the app is open | Balance updates, and no duplicate alert annoys the user |
| PSH-03 | Tap a notification while signed in | Lock screen first, then the transaction detail |
| PSH-04 | Tap a notification while signed out | Sign in first, then Home |
| PSH-05 | Deny notification permission | App works normally with no crash or repeated prompts |
| PSH-06 | Use an invalid or old push token | Token is removed and no error reaches the user |
| PSH-07 | Send money from account A to account B | Sender gets no "you received" alert |

## Top up

**What it does:** adds pretend money to the wallet from a demo card.

**Test for:** amount rules, correct balance and ledger, and no double credit.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| TUP-01 | Top up ₦5,000 from the demo card with the correct PIN | Success screen shows and the balance rises by ₦5,000 |
| TUP-02 | Check the database after TUP-01 | One top-up transaction and one credit ledger row. Balance equals the ledger total |
| TUP-03 | Enter 0, a negative number, or over ₦500,000 | Rejected with a clear message |
| TUP-04 | Tap Confirm twice quickly | Credited once only |
| TUP-05 | Lose the connection mid-request, then retry | Credited once only |
| TUP-06 | Check the transactions list after a top up | New "Top up" item appears at the top with a plus sign |
| TUP-07 | Look at the screen for real card fields | None exist. The card is clearly marked as a demo |

## Pay bills

**What it does:** pays demo bills such as airtime or electricity from the wallet and shows a demo token.

**Test for:** provider and account checks, amount rules, correct debit and ledger, and clear failure messages.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| BIL-01 | Open Pay bills | Active providers show by category. Inactive ones are hidden |
| BIL-02 | Pay ₦2,000 airtime with a valid phone number and the correct PIN | Success with a demo token or receipt. Balance drops by ₦2,000 |
| BIL-03 | Check the database after BIL-02 | One bill transaction, one bill record, and one debit ledger row |
| BIL-04 | Enter an invalid phone, meter, or account number | Inline error specific to that provider |
| BIL-05 | Pay more than the balance | Rejected before the PIN prompt, and the server refuses it too |
| BIL-06 | Enter a wrong PIN | No payment is made and the attempt is counted |
| BIL-07 | Tap Confirm twice quickly | Paid once only |
| BIL-08 | Pay with a provider that was switched off after the screen loaded | Server refuses with a clear message and no money moves |
| BIL-09 | Check the transaction detail for a bill | Shows provider, account reference, token, and amount |

## Profile

**What it does:** lets the user manage their name, avatar, language, PIN, Face ID, and read FAQ and legal pages.

**Test for:** changes saving correctly, PIN change and reset rules, language switching, and sign-out.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| PRF-01 | Open Profile | Name, avatar, and verified email show correctly |
| PRF-02 | Edit name and avatar | Changes save, show in Profile, and the new name shows for recipients |
| PRF-03 | Try to edit the email or the PIN columns directly through the API | Refused |
| PRF-04 | Change language | All screen text changes and the choice is remembered after a restart |
| PRF-05 | Check currency and dates after changing language | Amounts still show ₦ correctly and dates match the language |
| PRF-06 | Change PIN with the correct current PIN | New PIN works and the old one stops working |
| PRF-07 | Change PIN with a wrong current PIN | Refused and the attempt is counted |
| PRF-08 | Tap Forgot PIN | User is signed out, verifies by email code, then sets a new PIN |
| PRF-09 | Try to reset the PIN with a session that did not just sign in by code | Server refuses |
| PRF-10 | Turn the Face ID toggle off, then on | Setting is saved and unlock follows it |
| PRF-11 | Open FAQ, Terms, and Privacy | Pages open and the back button works |
| PRF-12 | Log out | Session and local data are cleared, and Sign in shows |

## Delete account

**What it does:** closes the user's account, removes their personal details, and keeps payment records intact.

**Test for:** PIN confirmation, anonymising, sign-out, and that other users' history is not broken.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| DEL-01 | Tap Delete account | A warning explains what happens and asks for the PIN |
| DEL-02 | Cancel at the warning | Nothing changes |
| DEL-03 | Confirm with a wrong PIN | Refused and the account stays |
| DEL-04 | Confirm with the correct PIN | Account is closed and the app signs out and clears local data |
| DEL-05 | Check the database | Name, avatar, PIN hash, and push tokens are cleared, the email is replaced, and the deleted time is set |
| DEL-06 | Check the ledger and wallets afterwards | Records are intact and totals still match |
| DEL-07 | A friend opens an old transaction with the deleted user | Transaction still shows, with a neutral name such as "Deleted user" |
| DEL-08 | Try to send money to the deleted account | Treated as not found |
| DEL-09 | Sign in again with the deleted email | Refused or starts as a brand new account, as decided |

## Safety, offline, and Coming soon screens

**What it does:** warns on unlocked phones, copes with a lost connection, and shows a friendly placeholder for features that are not built yet.

**Test for:** the warning appears without blocking use, offline behaviour never loses or repeats money actions, and placeholders do not crash.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| SAF-01 | Open the app on a jailbroken or rooted test phone | Warning banner shows, a Sentry event with no personal data is logged, and the app still works |
| SAF-02 | Open the app on a normal phone | No warning |
| SAF-03 | On a rooted phone, try to send money | Server still enforces the PIN and limits. Nothing is trusted from the phone |
| OFF-01 | Turn off the internet while using the app | Offline banner appears and the app does not crash |
| OFF-02 | Try to send, top up, or pay a bill while offline | Action is blocked with a clear message. Nothing is queued silently |
| OFF-03 | Turn the internet back on | Banner disappears and data refreshes |
| OFF-04 | Switch between Wi-Fi and mobile data mid-send | Result screen shows the true status and money moves at most once |
| CMS-01 | Tap Scan, Chat, or Cards | Same Coming soon screen shows with a back or home action |
| CMS-02 | Open the Coming soon screen in dark mode and with a large font | Looks right and text is readable |

## Backend security and money integrity

**What it does:** makes sure the database itself refuses anything unsafe, whatever the app sends.

**Test for:** each user sees only their own data, the app cannot change money directly, and the books always balance.

| ID | Test case | Expected outcome |
| --- | --- | --- |
| SEC-01 | User A reads user B's wallet, transactions, and ledger | Nothing returned |
| SEC-02 | Read any table without signing in | Nothing returned |
| SEC-03 | Signed-in app user changes a wallet balance directly | Refused |
| SEC-04 | Signed-in app user inserts a transaction or ledger row directly | Refused |
| SEC-05 | Signed-in app user reads the PIN hash columns | Refused |
| SEC-06 | Call a money function with no session | Refused |
| SEC-07 | Call `transfer_money` with a negative or huge amount | Refused with an invalid amount error |
| SEC-08 | Call `transfer_money` without first verifying the PIN | Refused with a PIN required error |
| SEC-09 | Two transfers in opposite directions at the same time | Both finish with no deadlock and correct balances |
| SEC-10 | Run the ledger check query after every test run | Returns zero rows. Every wallet balance equals its ledger total |
| SEC-11 | Check the app bundle and logs for secrets, PINs, codes, or tokens | None found |
| SEC-12 | Check Sentry events from a failed sign-in and a failed send | No emails, names, or amounts attached |
| SEC-13 | Restore a backup to a test project | Data restores and the app works against it |
