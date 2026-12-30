<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

Use the uploaded transparent Ludu King crest as the single source for app branding; derive PWA and favicon PNGs from it so the installed icon and in-app identity stay consistent.

Keep dashboard swipe recognition separate from data logic and exclude charts, controls, vertical scrolling and browser edges to prevent accidental navigation.
Use AnimatedNumber for count-up presentation only; calculations always use unanimated source values.
Player participation switches update only is_irregular through the authenticated client; existing admin-only RLS enforces access and preserves history.

Read accounting and result lists with fetchAllRows and a unique stable order so the Data API row cap never truncates matches, fines, dues or rankings.

- Matches, results, expenses and payments are readable/insertable only by emails in public.group_members (is_group_member()); why: magic-link sign-in lets any email create an account.

Dashboard record caching is browser-session-only, revalidates on return, and is cleared on sign-out; why: navigation should be fast without sharing private records between accounts.
