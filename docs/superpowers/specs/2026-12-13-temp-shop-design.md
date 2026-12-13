# Temp Shop design

**Why:** compare a one-off shopping list across Coles, Woolworths and Aldi on DoorDash and Uber Eats and find the cheapest way to buy it.

**Constraint:** the apps have no public price feed and forbid scraping; the project never bypasses logins or bot protection and never implies live pricing. So prices are typed in by the user, with in-store prices plus an editable app markup as clearly labelled estimates.

**Approaches considered:** (1) typed/imported app prices plus estimates (chosen); (2) built-in prices only; (3) browser automation of a logged-in session (rejected: fragile, against terms).

**Design:** new "Temp shop" tab. List parsing and fuzzy catalogue matching, six store/app offers ranked by missing prices, minimum spend, then total (items + service fee + delivery fee), plus a split-order suggestion that is shown only when it saves money. Fees and markup are editable. State is browser-local (`smartshop-au:tempshop:v1`), separate from the fortnightly plan and its backup.

**Non-goals:** live prices, accounts, placing orders.
