# Warmup checklist: To-Do List Web App

Full brief: [Warm_Up_Brief_ToDo_Web_App.pdf](Warm_Up_Brief_ToDo_Web_App.pdf) (issued 9 Dec 2026).

**What:** build and deploy a simple to-do list app with user accounts, from an empty repo to a live public HTTPS URL. The judges score how well we build, secure and ship it, not the number of features.

**When:** 7 days, starting once the proposal is in and every member has finished the learning.

## Required (a feature that doesn't work on the live URL counts as missing)

**Accounts**
- [ ] Sign up with email (or username) and password
- [ ] Log in and log out
- [ ] Session survives a page refresh until logout or expiry
- [ ] Signed-out visitors can't reach any list data and are sent to login
- [ ] Clear errors for wrong credentials, duplicate accounts and empty fields

**Lists**
- [ ] Create a list with a name
- [ ] Rename a list
- [ ] Delete a list, with a confirmation step
- [ ] Each user sees all their own lists and only their own

**Items**
- [ ] Add an item
- [ ] Edit an item's text
- [ ] Mark done and mark not done again
- [ ] Done items look different (struck through or moved down)
- [ ] Delete an item
- [ ] Each list shows its count of open items

**Data and security**
- [ ] Lists and items are stored on the server
- [ ] The same data appears from another browser or device
- [ ] No user can read or change another user's data, even by editing URLs or API requests
- [ ] Passwords are never stored in plain text
- [ ] No secrets or API keys in the repo
- [ ] HTTPS everywhere

**Quality**
- [ ] Works on a phone and on a desktop
- [ ] A first-time user can sign up, create a list and tick off an item without instructions
- [ ] Another developer can run it locally from the README
- [ ] Stays up through judging

Any host, stack and database are allowed, including managed auth (Clerk, Auth0, Supabase, Firebase Auth).

## Stretch goals (only once everything above works)

Due dates with overdue highlighting · drag-and-drop reordering · All/Open/Done filter and "clear completed" · password reset or Google/GitHub sign-in · sharing a list · CI tests on every push · full keyboard and screen-reader support · dark mode

## Deliverables (no live URL means the entry isn't judged)

- [ ] Live URL
- [ ] Repository link (shared with the judges if private)
- [ ] README: what we built, stack and hosting, how to run locally, known issues
- [ ] Test account with at least one list holding both done and open items
- [ ] Optional: demo video, 3 minutes or less
