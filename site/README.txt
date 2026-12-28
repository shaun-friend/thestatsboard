THE STATS BOARD - RELEASE NOTES
================================
How releases are controlled
- Every change gets a version. The same version and a one-line summary go in three places: the header at the top of _worker.js (VERSION, BUILD_DATE and the changelog), this file, and the zip file name.
- To check what is live, open /version on the site (JSON: version, build date, PROD or DEV) or read the version on any page: a footer on the welcome, links and link builder pages, and a small stamp on every other page. Every page also sends an X-Stats-Board-Version header.
- Version numbers (from v3.4) are major.minor.patch. A new feature or visible change raises the minor number (v3.4 to v3.5). A fix, wording change or tidy-up with no new feature raises the patch number (v3.4.1). A big change to how the site works, or a break with earlier behaviour (for example becoming a multi-club service), raises the major number (v4.0). Earlier versions keep their old names; v33 counts as v3.3.
- Dates are always UK format, DD-MMM-YYYY (for example 03-Nov-2026).
- Keep the previous zip. To roll back, redeploy it and check /version shows the old number.
- Test on DEV first (PIN protected), compare /version on both sites, then deploy the same zip to PROD.

Parked ideas (not built; move a line to the release table when it ships). Tidied 02-Dec-2026: finished items removed.
- Quieter test runs (idea 18-Dec-2026, banked by the owner as number 9; nothing built): the release build repeats many near-identical checks; trim the repeats so a build and the CI run are quicker without losing coverage.
- Club sponsors on the TV (idea 26-Nov-2026, parked by the owner: not now): the data side is built (v3.8x: a Club sponsors section and a description for each sponsor). Showing club sponsors on a TV page or an all-club slide is not built.
- Shorter links (idea 14-Nov-2026, follows v3.29 Our teams; nothing built): now that Admin holds each team's number, league and name, a link could be just /?team=11039&view=fixtures&layout=tv, with the competition, division, team name and friendly name looked up from the Our teams list. The long links keep working. A later step could stop honouring friendlyName in a link at all, so names are only ever set in Admin and every link stays short.
- Club-name addresses for several clubs (idea 14-Nov-2026, the eventual address the owner wants; nothing built): thestatsboard.co.uk/<name> (for example /ivybridge) opens that club's own site, with its own Our teams list, colours, PIN and settings. v3.29 stores the team list inside the club's own settings record, and every page reads it through one lookup, so this can be added without reworking the pages. To settle later: whether the name in the address is the club or a team, how a club signs up, one PIN and settings record per club, and what the bare address shows.
- Screen status page and named screens (idea 17-Nov-2026, parked by the owner: not needed for now): per-screen links such as /ivybridge/tv/bar, a Screens list in Admin and a green/amber/red status from a heartbeat carried on the rotator's existing 2-minute self-check request, stored in Analytics Engine. Quick setup (v3.38.0) already lets a screen carry a name.
- More statistics: close games (decided by 7 points or fewer), points per game against the league average, season pace (labelled as a rough guide), home/away split of points scored.
- Standard dashboard in portrait on an iPad: it fits the screen but the stat boxes and results list are tight.
- Offline support: show the last page if the device loses its connection.
- Venues: some are unreadable because the RFU site shows its robot check.
- Head-to-head beyond the current season: the RFU previousMatch call is empty, but full-matches with season and team ID returns a team's whole season, so history can be worked out from past seasons (probe round 3, 06-Nov-2026). Not built.
- Team statistics from the RFU API (probe, 06-Nov-2026; not used on any live page yet): teamComparisonStats (wins, points, tries, penalties, conversions, drop goals, last-4 form for both teams) and leagueStats (league-wide records, fortress, travellers, bonus-point %). Cautions: try counts are only complete when the club records match events (check points = tries x 5 + conversions x 2 + penalties x 3 + drop goals x 3 before showing them); teamStats tries differ from teamComparisonStats and show tries against as 0, so do not use teamStats tries; some player names are masked. Not covered by the API: venues and squads. The seasons isCurrent flag is not reliable (derive the season from the start and end dates).
- Security and hardening, to do in future (agreed 10-Nov-2026, after the v3.14 build): (a) replace the static PIN-hash cookie with a random expiring session token (the club cookie is currently a fixed unsalted SHA-256 of the PIN, so a captured cookie could be cracked offline if the PIN is short) and add a lockout or throttle on wrong PINs (today only a 1.2 s delay); (b) check and limit the values taken from the address before they reach the RFU (team, competition, division, season: random values skip the stored copies and could get the site blocked by the RFU) and cap the number of different lookups per visitor; (c) send the usual browser security headers (anti-framing, content-type checking, a content security policy); (d) owner actions, not code: use a long PIN or passphrase for the club and test PINs, turn on Cloudflare bot protection and a free rate-limiting rule on /club-unlock, set a billing alert if the Workers Paid plan is ever used, keep the API token read-only and rotate it if someone leaves, keep the GitHub repo private with two-step login on GitHub and Cloudflare, and before resale give each club its own PIN and settings and confirm the RFU data terms allow a paid product.
- Design rule (07-Nov-2026): the service may be resold, so nothing club-specific goes into the code; settings belong to a club (club:<id> in KV). Club name and colour stay per-link (&club=, &colour=) or come from the team itself, never a site-wide default. Before reselling, confirm the RFU feed terms allow a paid product.
- Ivybridge-specific items to revisit one by one before any resale (audit 07-Nov-2026): (a) several pages fall back to the Ivybridge 1XV (team 11039, competition 1699, division 75791) when a link has no team= (about eight places; another club should get the team picker); (b) DONE in v3.29: the team list (names, colours, leagues, IDs) is now edited in Admin under Our teams, and the list in the code is only the starting default; (c) names: the "Ivybridge RFC - Match Centre" heading, the "Ivybridge 2nd XV" to "The Vandals" rule, the default team name "Ivybridge"; (d) the PROD and DEV site addresses and the single CLUB_PIN; (e) the welcome page wording ("a personal project, free of charge") and the calendar file ID suffix @thestatsboard; (f) the TV club-name guess (team name trimmed, RFC added), which suits most clubs but not all (override with &club=).
- Decided against (02-Dec-2026): Around the league, all of today's games. Clubs enter scores hours after the game, so most games would still read as unfinished well into the evening; the results-only strip stays.
- Admin settings page (PIN protected) so settings can be changed without editing code:
    - Set the current season (instead of it being changed in the code each year).
    - Team list (IDs per team), venue overrides, notice banner, feature switches, rating thresholds, TV refresh and rotation timings, cache length and clear-cache, change PIN, version and environment panel.
    - Needs a small Cloudflare KV store attached to the project (set up once), as Pages code cannot save to itself.

Release table (newest first; dates are UK DD-MMM-YYYY and recorded from v22f)
Version | Date        | Zip file                                    | Rolls back to
v3.99.19 | 28-Dec-2026 | RFU_Club_Dashboard_v3.99.19_previewtop.zip | v3.99.18
v3.99.18 | 28-Dec-2026 | RFU_Club_Dashboard_v3.99.18_emptysessiontidy.zip | v3.99.17
v3.99.17 | 27-Dec-2026 | RFU_Club_Dashboard_v3.99.17_emptysessionlayout.zip | v3.99.16
v3.99.16 | 27-Dec-2026 | RFU_Club_Dashboard_v3.99.16_sociallinks.zip | v3.99.15
v3.99.15 | 27-Dec-2026 | RFU_Club_Dashboard_v3.99.15_emptysession.zip | v3.99.14
v3.99.14 | 22-Dec-2026 | RFU_Club_Dashboard_v3.99.14_backupbutton.zip | v3.99.13
v3.99.13 | 22-Dec-2026 | RFU_Club_Dashboard_v3.99.13_backup.zip | v3.99.12
v3.99.12 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.12_historycheck.zip | v3.99.11
v3.99.11 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.11_stripnames.zip | v3.99.10
v3.99.10 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.10_sixscores.zip | v3.99.9
v3.99.9 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.9_pastmeet00.zip | v3.99.8
v3.99.8 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.8_weekendscores.zip | v3.99.7
v3.99.7 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.7_sortgames.zip | v3.99.6
v3.99.6 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.6_addagegroup.zip | v3.99.5
v3.99.5 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.5_alltoday.zip | v3.99.4
v3.99.4 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.4_boysgirls.zip | v3.99.3
v3.99.3 | 20-Dec-2026 | RFU_Club_Dashboard_v3.99.3_typedopposition.zip | v3.99.2
v3.99.2 | 19-Dec-2026 | RFU_Club_Dashboard_v3.99.2_scorerdivider.zip | v3.99.1
v3.99.1 | 19-Dec-2026 | RFU_Club_Dashboard_v3.99.1_scorernames.zip | v3.99.0
v3.99.0 | 18-Dec-2026 | RFU_Club_Dashboard_v3.99.0_topscorers.zip | v3.98.6
v3.98.6 | 18-Dec-2026 | RFU_Club_Dashboard_v3.98.6_scorerprobe.zip | v3.98.5
v3.98.5 | 15-Dec-2026 | RFU_Club_Dashboard_v3.98.5_oppname.zip | v3.98.4
v3.98.4 | 15-Dec-2026 | RFU_Club_Dashboard_v3.98.4_oppheader.zip | v3.98.3
v3.98.3 | 15-Dec-2026 | RFU_Club_Dashboard_v3.98.3_foldready.zip | v3.98.2
v3.98.2 | 15-Dec-2026 | RFU_Club_Dashboard_v3.98.2_nosavebar.zip | v3.98.1
v3.98.1 | 15-Dec-2026 | RFU_Club_Dashboard_v3.98.1_tidyclear.zip | v3.98.0
v3.98.0 | 14-Dec-2026 | RFU_Club_Dashboard_v3.98.0_clearcounts.zip | v3.97.5
v3.97.5 | 13-Dec-2026 | RFU_Club_Dashboard_v3.97.5_newdate.zip | v3.97.4
v3.97.4 | 13-Dec-2026 | RFU_Club_Dashboard_v3.97.4_fullnames.zip | v3.97.3
v3.97.3 | 13-Dec-2026 | RFU_Club_Dashboard_v3.97.3_oneline.zip | v3.97.2
v3.97.2 | 13-Dec-2026 | RFU_Club_Dashboard_v3.97.2_quickpick.zip | v3.97.1
v3.97.1 | 13-Dec-2026 | RFU_Club_Dashboard_v3.97.1_tidylists.zip | v3.97.0
v3.97.0 | 13-Dec-2026 | RFU_Club_Dashboard_v3.97.0_easyalloc.zip | v3.96.3
v3.96.3 | 12-Dec-2026 | RFU_Club_Dashboard_v3.96.3_dangerwhy.zip | v3.96.2
v3.96.2 | 12-Dec-2026 | RFU_Club_Dashboard_v3.96.2_softbands.zip | v3.96.1
v3.96.1 | 12-Dec-2026 | RFU_Club_Dashboard_v3.96.1_pillfit.zip | v3.96.0
v3.96.0 | 09-Dec-2026 | RFU_Club_Dashboard_v3.96.0_wherefrom.zip | v3.95.6
v3.95.6 | 06-Dec-2026 | RFU_Club_Dashboard_v3.95.6_savedday.zip | v3.95.5
v3.95.5 | 05-Dec-2026 | RFU_Club_Dashboard_v3.95.5_roundpills.zip | v3.95.4
v3.95.4 | 04-Dec-2026 | RFU_Club_Dashboard_v3.95.4_onemeeting.zip | v3.95.3
v3.95.3 | 04-Dec-2026 | RFU_Club_Dashboard_v3.95.3_listsday.zip | v3.95.2
v3.95.2 | 03-Dec-2026 | RFU_Club_Dashboard_v3.95.2_roomsline.zip | v3.95.1
v3.95.1 | 03-Dec-2026 | RFU_Club_Dashboard_v3.95.1_sharedquiet.zip | v3.95.0
v3.95.0 | 03-Dec-2026 | RFU_Club_Dashboard_v3.95.0_sharedpitch.zip | v3.94.1
v3.94.1 | 03-Dec-2026 | RFU_Club_Dashboard_v3.94.1_fixturecentre.zip | v3.94.0
v3.94.0 | 30-Nov-2026 | RFU_Club_Dashboard_v3.94.0_auditmore.zip | v3.93.0
v3.93.0 | 30-Nov-2026 | RFU_Club_Dashboard_v3.93.0_d1syncback.zip | v3.92.0
v3.92.0 | 30-Nov-2026 | RFU_Club_Dashboard_v3.92.0_d1sponsors.zip | v3.91.0
v3.91.0 | 30-Nov-2026 | RFU_Club_Dashboard_v3.91.0_d1pitch.zip | v3.90.1
v3.90.1 | 30-Nov-2026 | RFU_Club_Dashboard_v3.90.1_auditfilters.zip | v3.90.0
v3.90.0 | 30-Nov-2026 | RFU_Club_Dashboard_v3.90.0_d1messages.zip | v3.89.0
v3.89.0 | 30-Nov-2026 | RFU_Club_Dashboard_v3.89.0_d1counters.zip | v3.88.0
v3.88.0 | 29-Nov-2026 | RFU_Club_Dashboard_v3.88.0_auditsection.zip | v3.87.1
v3.87.1 | 29-Nov-2026 | RFU_Club_Dashboard_v3.87.1_auditcollapse.zip | v3.87.0
v3.87.0 | 29-Nov-2026 | RFU_Club_Dashboard_v3.87.0_auditlog.zip | v3.86.3
v3.86.3 | 29-Nov-2026 | RFU_Club_Dashboard_v3.86.3_settingsgroups.zip | v3.86.2
v3.86.2 | 29-Nov-2026 | RFU_Club_Dashboard_v3.86.2_settingstabs.zip | v3.86.1
v3.86.1 | 29-Nov-2026 | RFU_Club_Dashboard_v3.86.1_pitchsettings.zip | v3.86.0
v3.86.0 | 29-Nov-2026 | RFU_Club_Dashboard_v3.86.0_safeguarding.zip | v3.85.4
v3.85.4 | 29-Nov-2026 | RFU_Club_Dashboard_v3.85.4_addstep.zip | v3.85.3
v3.85.3 | 29-Nov-2026 | RFU_Club_Dashboard_v3.85.3_logofix.zip | v3.85.2
v3.85.2 | 29-Nov-2026 | RFU_Club_Dashboard_v3.85.2_pitchadmin.zip | v3.85.1
v3.85.1 | 29-Nov-2026 | RFU_Club_Dashboard_v3.85.1_zerodraw.zip | v3.85.0
v3.85.0 | 29-Nov-2026 | RFU_Club_Dashboard_v3.85.0_clublogo.zip | v3.84.7
v3.84.7 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.7_setuplast.zip | v3.84.6
v3.84.6 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.6_clubname.zip | v3.84.5
v3.84.5 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.5_instructions.zip | v3.84.4
v3.84.4 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.4_locations.zip | v3.84.3
v3.84.3 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.3_ground_map.zip | v3.84.2
v3.84.2 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.2_message_boxes.zip | v3.84.1
v3.84.1 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.1_phone_messages.zip | v3.84.0
v3.84.0 | 29-Nov-2026 | RFU_Club_Dashboard_v3.84.0_system_settings.zip | v3.83.13
v3.83.13 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.13_save_now.zip | v3.83.12
v3.83.12 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.12_cache_2min.zip | v3.83.11
v3.83.11 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.11_pitch_hour.zip | v3.83.10
v3.83.10 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.10_pitch_cache.zip | v3.83.9
v3.83.9 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.9_pitch_writes.zip | v3.83.8
v3.83.8 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.8_pitch_save.zip | v3.83.7
v3.83.7 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.7_pitch_days.zip | v3.83.6
v3.83.6 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.6_pitch_autolive.zip | v3.83.5
v3.83.5 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.5_pitch_flow.zip | v3.83.4
v3.83.4 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.4_pin_numpad.zip | v3.83.3
v3.83.3 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.3_pitch_steps_clear.zip | v3.83.2
v3.83.2 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.2_pitch_footer.zip | v3.83.1
v3.83.1 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.1_pitch_lists_clubs.zip | v3.83.0
v3.83.0 | 28-Nov-2026 | RFU_Club_Dashboard_v3.83.0_pitch_allocation_table.zip | v3.82.0
v3.82.0 | 28-Nov-2026 | RFU_Club_Dashboard_v3.82.0_pitch_allocation.zip | v3.81.5
v3.81.5 | 28-Nov-2026 | RFU_Club_Dashboard_v3.81.5_dots_progress_dates.zip | v3.81.4
v3.81.4 | 28-Nov-2026 | RFU_Club_Dashboard_v3.81.4_snow_footer.zip | v3.81.3
v3.81.3 | 28-Nov-2026 | RFU_Club_Dashboard_v3.81.3_logo_change_shows.zip | v3.81.2
v3.81.2 | 28-Nov-2026 | RFU_Club_Dashboard_v3.81.2_snowflake_snow_only.zip | v3.81.1
v3.81.1 | 28-Nov-2026 | RFU_Club_Dashboard_v3.81.1_snowflake_no_bar.zip | v3.81.0
v3.81.0 | 28-Nov-2026 | RFU_Club_Dashboard_v3.81.0_snowflake_theme.zip | v3.80.1
v3.80.1 | 28-Nov-2026 | RFU_Club_Dashboard_v3.80.1_walkover_last.zip | v3.80.0
v3.80.0 | 27-Nov-2026 | RFU_Club_Dashboard_v3.80.0_notice_bar.zip | v3.79.1
v3.79.1 | 27-Nov-2026 | RFU_Club_Dashboard_v3.79.1_crest_tile_fix.zip | v3.79.0
v3.79.0 | 27-Nov-2026 | RFU_Club_Dashboard_v3.79.0_crest_tile.zip | v3.78.2
v3.78.2 | 27-Nov-2026 | RFU_Club_Dashboard_v3.78.2_current_chip.zip | v3.78.1
v3.78.1 | 27-Nov-2026 | RFU_Club_Dashboard_v3.78.1_club_row_rename.zip | v3.78.0
v3.78.0 | 27-Nov-2026 | RFU_Club_Dashboard_v3.78.0_club_sponsors_compact.zip | v3.77.2
v3.77.2 | 27-Nov-2026 | RFU_Club_Dashboard_v3.77.2_new_club_sponsor.zip | v3.77.1
v3.77.1 | 27-Nov-2026 | RFU_Club_Dashboard_v3.77.1_logo_upload_fix.zip | v3.77.0
v3.77.0 | 27-Nov-2026 | RFU_Club_Dashboard_v3.77.0_club_sponsors.zip | v3.76.3
v3.76.3 | 27-Nov-2026 | RFU_Club_Dashboard_v3.76.3_games_off_buttons.zip | v3.76.2
v3.76.2 | 27-Nov-2026 | RFU_Club_Dashboard_v3.76.2_games_called_off_notice.zip | v3.76.1
v3.76.1 | 27-Nov-2026 | RFU_Club_Dashboard_v3.76.1_games_called_off_cache.zip | v3.76.0
v3.76.0 | 27-Nov-2026 | RFU_Club_Dashboard_v3.76.0_games_called_off.zip | v3.75.0
v3.75.0 | 27-Nov-2026 | RFU_Club_Dashboard_v3.75.0_sponsor_not_current.zip | v3.74.0
v3.74.0 | 26-Nov-2026 | RFU_Club_Dashboard_v3.74.0_sponsors_tv_page.zip | v3.73.0
v3.73.0 | 26-Nov-2026 | RFU_Club_Dashboard_v3.73.0_sponsors_hub_refresh.zip | v3.72.0
v3.72.0 | 26-Nov-2026 | RFU_Club_Dashboard_v3.72.0_past_meetings.zip | v3.71.0
v3.71.0 | 26-Nov-2026 | RFU_Club_Dashboard_v3.71.0_players_sponsors_hub.zip | v3.70.0
v3.70.0 | 25-Nov-2026 | RFU_Club_Dashboard_v3.70.0_simpler_players_page.zip | v3.69.1
v3.69.1 | 25-Nov-2026 | RFU_Club_Dashboard_v3.69.1_sponsored_players_csv.zip | v3.69.0
v3.69.0 | 25-Nov-2026 | RFU_Club_Dashboard_v3.69.0_all_sponsored_players.zip | v3.68.0
v3.68.0 | 25-Nov-2026 | RFU_Club_Dashboard_v3.68.0_two_sponsors.zip | v3.67.5
v3.67.5 | 25-Nov-2026 | RFU_Club_Dashboard_v3.67.5_match_stats_footer.zip | v3.67.4
v3.67.4 | 25-Nov-2026 | RFU_Club_Dashboard_v3.67.4_names_not_clipped.zip | v3.67.3
v3.67.3 | 25-Nov-2026 | RFU_Club_Dashboard_v3.67.3_white_logo_tiles.zip | v3.67.2
v3.67.2 | 25-Nov-2026 | RFU_Club_Dashboard_v3.67.2_match_day_footer_gap.zip | v3.67.1
v3.67.1 | 25-Nov-2026 | RFU_Club_Dashboard_v3.67.1_sponsor_tiles_fill.zip | v3.67.0
v3.67.0 | 25-Nov-2026 | RFU_Club_Dashboard_v3.67.0_match_day_sponsor_panel.zip | v3.66.2
v3.66.2 | 25-Nov-2026 | RFU_Club_Dashboard_v3.66.2_equal_logo_tiles.zip | v3.66.1
v3.66.1 | 25-Nov-2026 | RFU_Club_Dashboard_v3.66.1_match_day_fit.zip | v3.66.0
v3.66.0 | 25-Nov-2026 | RFU_Club_Dashboard_v3.66.0_sponsor_bar_static.zip | v3.65.0
v3.65.0 | 25-Nov-2026 | RFU_Club_Dashboard_v3.65.0_match_day_sponsor_bar.zip | v3.64.0
v3.64.0 | 23-Nov-2026 | RFU_Club_Dashboard_v3.64.0_logo_total_size.zip | v3.63.1
v3.63.1 | 23-Nov-2026 | RFU_Club_Dashboard_v3.63.1_usage_storage_fix.zip | v3.63.0
v3.63.0 | 23-Nov-2026 | RFU_Club_Dashboard_v3.63.0_usage_kv_storage.zip | v3.62.0
v3.62.0 | 23-Nov-2026 | RFU_Club_Dashboard_v3.62.0_logos_in_list.zip | v3.61.2
v3.61.2 | 23-Nov-2026 | RFU_Club_Dashboard_v3.61.2_no_match_day_logos.zip | v3.61.1
v3.61.1 | 23-Nov-2026 | RFU_Club_Dashboard_v3.61.1_logo_button_layout.zip | v3.61.0
v3.61.0 | 23-Nov-2026 | RFU_Club_Dashboard_v3.61.0_logo_tiles_match_day.zip | v3.60.3
v3.60.3 | 23-Nov-2026 | RFU_Club_Dashboard_v3.60.3_sponsor_logos_on_open.zip | v3.60.2
v3.60.2 | 23-Nov-2026 | RFU_Club_Dashboard_v3.60.2_sponsor_logo_cards.zip | v3.60.1
v3.60.1 | 23-Nov-2026 | RFU_Club_Dashboard_v3.60.1_sponsor_logos_ci_fix.zip | v3.60.0
v3.60.0 | 23-Nov-2026 | RFU_Club_Dashboard_v3.60.0_sponsor_logos.zip | v3.59.7
v3.59.7 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.7_match_day_check_fix.zip | v3.59.6
v3.59.6 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.6_match_day_check_header.zip | v3.59.5
v3.59.5 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.5_match_day_played_sheet.zip | v3.59.4
v3.59.4 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.4_match_day_tools.zip | v3.59.3
v3.59.3 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.3_match_day_tidy_names.zip | v3.59.2
v3.59.2 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.2_match_day_names.zip | v3.59.1
v3.59.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.1_match_day_preview.zip | v3.59.0
v3.59.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.59.0_match_day_tv.zip | v3.58.1
v3.58.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.58.1_no_polling.zip | v3.58.0
v3.58.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.58.0_refresh_scores.zip | v3.57.2
v3.57.2 | 22-Nov-2026 | RFU_Club_Dashboard_v3.57.2_banner_colour.zip | v3.57.1
v3.57.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.57.1_laptop_scrollbar.zip | v3.57.0
v3.57.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.57.0_laptop_app_view.zip | v3.56.4
v3.56.4 | 22-Nov-2026 | RFU_Club_Dashboard_v3.56.4_win_bonus10.zip | v3.56.3
v3.56.3 | 22-Nov-2026 | RFU_Club_Dashboard_v3.56.3_win_history_less.zip | v3.56.2
v3.56.2 | 22-Nov-2026 | RFU_Club_Dashboard_v3.56.2_games_list_badge.zip | v3.56.1
v3.56.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.56.1_win_history.zip | v3.56.0
v3.56.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.56.0_win_bonus_games.zip | v3.55.2
v3.55.2 | 22-Nov-2026 | RFU_Club_Dashboard_v3.55.2_matchday_divider.zip | v3.55.1
v3.55.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.55.1_win_cap_form.zip | v3.55.0
v3.55.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.55.0_danger_position.zip | v3.54.1
v3.54.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.54.1_win_buildup_cache.zip | v3.54.0
v3.54.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.54.0_danger_players.zip | v3.53.3
v3.53.3 | 22-Nov-2026 | RFU_Club_Dashboard_v3.53.3_opposition_check_side.zip | v3.53.2
v3.53.2 | 22-Nov-2026 | RFU_Club_Dashboard_v3.53.2_tv_board_colour.zip | v3.53.1
v3.53.1 | 22-Nov-2026 | RFU_Club_Dashboard_v3.53.1_team_colour_fix.zip | v3.53.0
v3.53.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.53.0_opposition_check.zip | v3.52.0
v3.52.0 | 22-Nov-2026 | RFU_Club_Dashboard_v3.52.0_win_buildup.zip | v3.51.4
v3.51.4 | 22-Nov-2026 | RFU_Club_Dashboard_v3.51.4_report_jump_links_fix.zip | v3.51.3
v3.51.3 | 21-Nov-2026 | RFU_Club_Dashboard_v3.51.3_menu_one_sponsor_entry.zip | v3.51.2
v3.51.2 | 21-Nov-2026 | RFU_Club_Dashboard_v3.51.2_sponsors_no_players_filter.zip | v3.51.1
v3.51.1 | 21-Nov-2026 | RFU_Club_Dashboard_v3.51.1_players_sponsored_filter.zip | v3.51.0
v3.51.0 | 21-Nov-2026 | RFU_Club_Dashboard_v3.51.0_sponsor_layout.zip | v3.50.3
v3.50.3 | 21-Nov-2026 | RFU_Club_Dashboard_v3.50.3_matchday_bigger_gap.zip | v3.50.2
v3.50.2 | 21-Nov-2026 | RFU_Club_Dashboard_v3.50.2_matchday_no_subs_heading.zip | v3.50.1
v3.50.1 | 21-Nov-2026 | RFU_Club_Dashboard_v3.50.1_matchday_team_box.zip | v3.50.0
v3.50.0 | 20-Nov-2026 | RFU_Club_Dashboard_v3.50.0_sponsor_backup.zip | v3.49.5
v3.49.5 | 20-Nov-2026 | RFU_Club_Dashboard_v3.49.5_matchday_day_label.zip | v3.49.4
v3.49.4 | 20-Nov-2026 | RFU_Club_Dashboard_v3.49.4_team_v_team.zip | v3.49.3
v3.49.3 | 20-Nov-2026 | RFU_Club_Dashboard_v3.49.3_matchday_never_cut.zip | v3.49.2
v3.49.2 | 20-Nov-2026 | RFU_Club_Dashboard_v3.49.2_matchday_sponsor_width.zip | v3.49.1
v3.49.1 | 20-Nov-2026 | RFU_Club_Dashboard_v3.49.1_overview_tv.zip | v3.49.0
v3.49.0 | 20-Nov-2026 | RFU_Club_Dashboard_v3.49.0_admin_menu_overview.zip | v3.48.1
v3.48.1 | 20-Nov-2026 | RFU_Club_Dashboard_v3.48.1_teams_crests.zip | v3.48.0
v3.48.0 | 20-Nov-2026 | RFU_Club_Dashboard_v3.48.0_sponsor_list.zip | v3.47.3
v3.47.3 | 20-Nov-2026 | RFU_Club_Dashboard_v3.47.3_subs_line.zip | v3.47.2
v3.47.2 | 20-Nov-2026 | RFU_Club_Dashboard_v3.47.2_subs_heading.zip | v3.47.1
v3.47.1 | 20-Nov-2026 | RFU_Club_Dashboard_v3.47.1_one_match_day.zip | v3.47.0
v3.47.0 | 20-Nov-2026 | RFU_Club_Dashboard_v3.47.0_match_day_combined.zip | v3.46.6
v3.46.6 | 20-Nov-2026 | RFU_Club_Dashboard_v3.46.6_match_day_shirts.zip | v3.46.5
v3.46.5 | 20-Nov-2026 | RFU_Club_Dashboard_v3.46.5_match_day_season.zip | v3.46.4
v3.46.4 | 20-Nov-2026 | RFU_Club_Dashboard_v3.46.4_match_day_diag.zip | v3.46.3
v3.46.3 | 20-Nov-2026 | RFU_Club_Dashboard_v3.46.3_tv_days_tidy.zip | v3.46.2
v3.46.2 | 20-Nov-2026 | RFU_Club_Dashboard_v3.46.2_match_day_arrows.zip | v3.46.1
v3.46.1 | 20-Nov-2026 | RFU_Club_Dashboard_v3.46.1_match_day_early.zip | v3.46.0
v3.46.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.46.0_match_day.zip | v3.45.1
v3.45.1 | 19-Nov-2026 | RFU_Club_Dashboard_v3.45.1_sponsor_tabs.zip | v3.45.0
v3.45.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.45.0_tv_days.zip | v3.44.2
v3.44.2 | 19-Nov-2026 | RFU_Club_Dashboard_v3.44.2_sponsor_open_fix.zip | v3.44.1
v3.44.1 | 19-Nov-2026 | RFU_Club_Dashboard_v3.44.1_players_name.zip | v3.44.0
v3.44.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.44.0_sponsor_players.zip | v3.43.3
v3.43.3 | 19-Nov-2026 | RFU_Club_Dashboard_v3.43.3_one_sponsor_per_player.zip | v3.43.2
v3.43.2 | 19-Nov-2026 | RFU_Club_Dashboard_v3.43.2_scan_own_team.zip | v3.43.1
v3.43.1 | 19-Nov-2026 | RFU_Club_Dashboard_v3.43.1_players_compact.zip | v3.43.0
v3.43.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.43.0_current_players.zip | v3.42.2
v3.42.2 | 19-Nov-2026 | RFU_Club_Dashboard_v3.42.2_probe_census.zip | v3.42.1
v3.42.1 | 19-Nov-2026 | RFU_Club_Dashboard_v3.42.1_probe_spec_check.zip | v3.42.0
v3.42.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.42.0_player_sponsors.zip | v3.41.0
v3.41.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.41.0_sponsors_list.zip | v3.40.4
v3.40.4 | 19-Nov-2026 | RFU_Club_Dashboard_v3.40.4_probe_copy.zip | v3.40.3
v3.40.3 | 19-Nov-2026 | RFU_Club_Dashboard_v3.40.3_usage_footer.zip | v3.40.2
v3.40.2 | 19-Nov-2026 | RFU_Club_Dashboard_v3.40.2_cloudflare_split.zip | v3.40.1
v3.40.1 | 19-Nov-2026 | RFU_Club_Dashboard_v3.40.1_probe_id_check.zip | v3.40.0
v3.40.0 | 19-Nov-2026 | RFU_Club_Dashboard_v3.40.0_cloudflare_limits.zip | v3.39.8
v3.39.8 | 19-Nov-2026 | RFU_Club_Dashboard_v3.39.8_usage_leaders_label.zip | v3.39.7
v3.39.7 | 18-Nov-2026 | RFU_Club_Dashboard_v3.39.7_leaders_names.zip | v3.39.6
v3.39.6 | 18-Nov-2026 | RFU_Club_Dashboard_v3.39.6_leaders_kept.zip | v3.39.5
v3.39.5 | 17-Nov-2026 | RFU_Club_Dashboard_v3.39.5_setup_ipad.zip | v3.39.4
v3.39.4 | 17-Nov-2026 | RFU_Club_Dashboard_v3.39.4_setup_footer.zip | v3.39.3
v3.39.3 | 17-Nov-2026 | RFU_Club_Dashboard_v3.39.3_setup_version.zip | v3.39.2
v3.39.2 | 17-Nov-2026 | RFU_Club_Dashboard_v3.39.2_code_hint.zip | v3.39.1
v3.39.1 | 17-Nov-2026 | RFU_Club_Dashboard_v3.39.1_screen_checks.zip | v3.39.0
v3.39.0 | 17-Nov-2026 | RFU_Club_Dashboard_v3.39.0_paired_screens.zip | v3.38.0
v3.38.0 | 17-Nov-2026 | RFU_Club_Dashboard_v3.38.0_tv_quick_setup.zip | v3.37.27
v3.37.27 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.27_leaders_team.zip | v3.37.26
v3.37.26 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.26_tv_first_slide.zip | v3.37.25
v3.37.25 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.25_tv_order_timing.zip | v3.37.24
v3.37.24 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.24_tv_dots_centre.zip | v3.37.23
v3.37.23 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.23_tv_self_reload.zip | v3.37.22
v3.37.22 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.22_tv_admin_crests.zip | v3.37.21
v3.37.21 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.21_tv_strip_options.zip | v3.37.20
v3.37.20 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.20_screen_update_test.zip | v3.37.19
v3.37.19 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.19_tv_total_time_version_sync.zip | v3.37.18
v3.37.18 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.18_tv_match_centre_no_message_link.zip | v3.37.17
v3.37.17 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.17_last_result_centred.zip | v3.37.16
v3.37.16 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.16_not_found_page_clean_usage.zip | v3.37.15
v3.37.15 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.15_cosmetic_centre_glow.zip         | v3.37.14
v3.37.14 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.14_usage_count_rebuilds.zip         | v3.37.13
v3.37.13 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.13_usage_cut_off_fix.zip           | v3.37.12
v3.37.12 | 17-Nov-2026 | RFU_Club_Dashboard_v3.37.12_usage_pages_cut_off.zip         | v3.37.11
v3.37.11 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.11_tv_skips_hidden_work.zip         | v3.37.10
v3.37.10 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.10_cpu_savings.zip                | v3.37.9
v3.37.9 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.9_tv_no_zoom_iphone.zip             | v3.37.8
v3.37.8 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.8_tv_no_pinch_zoom.zip             | v3.37.7
v3.37.7 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.7_tv_fresh_pages.zip               | v3.37.6
v3.37.6 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.6_tv_loading_logo.zip              | v3.37.5
v3.37.5 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.5_tv_no_repeats.zip                | v3.37.4
v3.37.4 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.4_tv_rotation_phone_preview.zip     | v3.37.3
v3.37.3 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.3_tv_rotation_one_line.zip           | v3.37.2
v3.37.2 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.2_tv_rotation_phone_spacing.zip     | v3.37.1
v3.37.1 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.1_tv_rotation_name.zip              | v3.37.0
v3.37.0 | 16-Nov-2026 | RFU_Club_Dashboard_v3.37.0_tv_screen.zip                     | v3.36.3
v3.36.3 | 16-Nov-2026 | RFU_Club_Dashboard_v3.36.3_fixtures_header_size.zip          | v3.36.2
v3.36.2 | 16-Nov-2026 | RFU_Club_Dashboard_v3.36.2_fixtures_header.zip               | v3.36.1
v3.36.1 | 16-Nov-2026 | RFU_Club_Dashboard_v3.36.1_message_us_footer.zip             | v3.36.0
v3.36.0 | 16-Nov-2026 | RFU_Club_Dashboard_v3.36.0_welcome_cache.zip                 | v3.35.2
v3.35.2 | 15-Nov-2026 | RFU_Club_Dashboard_v3.35.2_win_predictor_heading.zip         | v3.35.1
v3.35.1 | 15-Nov-2026 | RFU_Club_Dashboard_v3.35.1_win_predictor_align.zip          | v3.35.0
v3.35.0 | 15-Nov-2026 | RFU_Club_Dashboard_v3.35.0_underdog_lines_admin.zip         | v3.34.2
v3.34.2 | 15-Nov-2026 | RFU_Club_Dashboard_v3.34.2_tv_only_notes.zip                | v3.34.1
v3.34.1 | 15-Nov-2026 | RFU_Club_Dashboard_v3.34.1_underdog_lines.zip               | v3.34.0
v3.34.0 | 15-Nov-2026 | RFU_Club_Dashboard_v3.34.0_win_predictor_early.zip          | v3.33.1
v3.33.1 | 15-Nov-2026 | RFU_Club_Dashboard_v3.33.1_form_key.zip                     | v3.33.0
v3.33.0 | 15-Nov-2026 | RFU_Club_Dashboard_v3.33.0_opposition_redesign.zip         | v3.32.2
v3.32.2 | 15-Nov-2026 | RFU_Club_Dashboard_v3.32.2_inbox_list.zip                   | v3.32.1
v3.32.1 | 15-Nov-2026 | RFU_Club_Dashboard_v3.32.1_messages_polish.zip              | v3.32.0
v3.32.0 | 15-Nov-2026 | RFU_Club_Dashboard_v3.32.0_messages.zip                     | v3.31.2
v3.31.2 | 15-Nov-2026 | RFU_Club_Dashboard_v3.31.2_mc_clipping.zip                  | v3.31.1
v3.31.1 | 15-Nov-2026 | RFU_Club_Dashboard_v3.31.1_hide_team.zip                    | v3.31.0
v3.31.0 | 15-Nov-2026 | RFU_Club_Dashboard_v3.31.0_team_batching.zip                | v3.30.20
v3.30.20 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.20_request_budget.zip              | v3.30.19
v3.30.19 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.19_feed_retry.zip                  | v3.30.18
v3.30.18 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.18_app_links.zip                   | v3.30.17
v3.30.17 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.17_dev_pin_return.zip              | v3.30.16
v3.30.16 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.16_rows_five_six.zip               | v3.30.15
v3.30.15 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.15_links_follow_admin.zip          | v3.30.14
v3.30.14 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.14_teams_max_six.zip              | v3.30.13
v3.30.13 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.13_opposition_win_predictor.zip   | v3.30.12
v3.30.12 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.12_feed_log.zip                   | v3.30.11
v3.30.11 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.11_hold_missing_game.zip          | v3.30.10
v3.30.10 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.10_match_centre_align.zip         | v3.30.9
v3.30.9 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.9_group_names.zip                  | v3.30.8
v3.30.8 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.8_unlabelled_games.zip              | v3.30.7
v3.30.7 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.7_partial_fix.zip                 | v3.30.6
v3.30.6 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.6_page_cache.zip                  | v3.30.5
v3.30.5 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.5_cpu_savings.zip                 | v3.30.4
v3.30.4 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.4_win_predictor_speed.zip         | v3.30.3
v3.30.3 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.3_data_cache.zip                  | v3.30.2
v3.30.2 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.2_win_predictor_cache.zip        | v3.30.1
v3.30.1 | 14-Nov-2026 | RFU_Club_Dashboard_v3.30.1_win_predictor.zip              | v3.30
v3.30   | 14-Nov-2026 | RFU_Club_Dashboard_v3.30_win_chance.zip                   | v3.29.2
v3.29.2 | 14-Nov-2026 | RFU_Club_Dashboard_v3.29.2_no_short_label.zip             | v3.29.1
v3.29.1 | 14-Nov-2026 | RFU_Club_Dashboard_v3.29.1_name_refresh.zip               | v3.29
v3.29   | 14-Nov-2026 | RFU_Club_Dashboard_v3.29_our_teams.zip                    | v3.28.4
v3.28.4 | 14-Nov-2026 | RFU_Club_Dashboard_v3.28.4_usage_chart.zip                | v3.28.3
v3.28.3 | 14-Nov-2026 | RFU_Club_Dashboard_v3.28.3_usage_merge.zip                | v3.28.2
v3.28.2 | 14-Nov-2026 | RFU_Club_Dashboard_v3.28.2_usage_teams.zip                | v3.28.1
v3.28.1 | 14-Nov-2026 | RFU_Club_Dashboard_v3.28.1_stats_fit_fix.zip            | v3.28
v3.28   | 14-Nov-2026 | RFU_Club_Dashboard_v3.28_crossfade_refresh.zip          | v3.27.7
v3.27.7 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.7_stats_settle.zip             | v3.27.6
v3.27.6 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.6_stats_flicker.zip            | v3.27.5
v3.27.5 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.5_club_access.zip              | v3.27.4
v3.27.4 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.4_overview_tidy.zip            | v3.27.3
v3.27.3 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.3_date_boxes.zip              | v3.27.2
v3.27.2 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.2_admin_tabs.zip               | v3.27.1
v3.27.1 | 14-Nov-2026 | RFU_Club_Dashboard_v3.27.1_docs_update.zip             | v3.27
v3.27   | 14-Nov-2026 | RFU_Club_Dashboard_v3.27_admin_sections.zip         | v3.26.1
v3.26.1 | 14-Nov-2026 | RFU_Club_Dashboard_v3.26.1_builder_screen.zip       | v3.26
v3.26   | 14-Nov-2026 | RFU_Club_Dashboard_v3.26_modern_classic.zip         | v3.25.1
v3.25.1 | 14-Nov-2026 | RFU_Club_Dashboard_v3.25.1_switch_fix.zip           | v3.25
v3.25   | 13-Nov-2026 | RFU_Club_Dashboard_v3.25_website_switch.zip         | v3.24
v3.24   | 13-Nov-2026 | RFU_Club_Dashboard_v3.24_screen_names.zip           | v3.23.3
v3.23.3 | 13-Nov-2026 | RFU_Club_Dashboard_v3.23.3_pick_names.zip           | v3.23.2
v3.23.2 | 13-Nov-2026 | RFU_Club_Dashboard_v3.23.2_usage_other_teams.zip   | v3.23.1
v3.23.1 | 13-Nov-2026 | RFU_Club_Dashboard_v3.23.1_no_flicker.zip           | v3.23
v3.23   | 13-Nov-2026 | RFU_Club_Dashboard_v3.23_no_board.zip              | v3.22.5
v3.22.5 | 13-Nov-2026 | RFU_Club_Dashboard_v3.22.5_cup_pill2.zip            | v3.22.4
v3.22.4 | 13-Nov-2026 | RFU_Club_Dashboard_v3.22.4_cup_name.zip             | v3.22.3
v3.22.3 | 13-Nov-2026 | RFU_Club_Dashboard_v3.22.3_cup_pill.zip             | v3.22.2
v3.22.2 | 13-Nov-2026 | RFU_Club_Dashboard_v3.22.2_cup_matchstats.zip       | v3.22.1
v3.22.1 | 13-Nov-2026 | RFU_Club_Dashboard_v3.22.1_exeter_cup.zip          | v3.22
v3.22   | 13-Nov-2026 | RFU_Club_Dashboard_v3.22_match_sheet.zip           | v3.21.8
v3.21.8 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.8_probe_cards.zip         | v3.21.7
v3.21.7 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.7_tag_spacing.zip         | v3.21.6
v3.21.6 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.6_plain_crests.zip         | v3.21.5
v3.21.5 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.5_crest_circle.zip         | v3.21.4
v3.21.4 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.4_score_dash.zip          | v3.21.3
v3.21.3 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.3_name_room.zip                | v3.21.2
v3.21.2 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.2_descenders.zip            | v3.21.1
v3.21.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.21.1_next_game_tidy.zip      | v3.21
v3.21   | 12-Nov-2026 | RFU_Club_Dashboard_v3.21_match_centre_layouts.zip  | v3.20.1
v3.20.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.20.1_cache_key.zip            | v3.20
v3.20   | 12-Nov-2026 | RFU_Club_Dashboard_v3.20_address_checks.zip         | v3.19
v3.19   | 12-Nov-2026 | RFU_Club_Dashboard_v3.19_signin_lockout.zip         | v3.18.3
v3.18.3 | 12-Nov-2026 | RFU_Club_Dashboard_v3.18.3_release_table.zip         | v3.18.2
v3.18.2 | 12-Nov-2026 | RFU_Club_Dashboard_v3.18.2_footer_welcome.zip        | v3.18.1
v3.18.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.18.1_tagline.zip              | v3.18
v3.18   | 12-Nov-2026 | RFU_Club_Dashboard_v3.18_branding.zip              | v3.17.2
v3.17.2 | 12-Nov-2026 | RFU_Club_Dashboard_v3.17.2_preview_fix.zip           | v3.17.1
v3.17.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.17.1_maintenance_pin.zip      | v3.17
v3.17   | 12-Nov-2026 | RFU_Club_Dashboard_v3.17_maintenance_mode.zip      | v3.16.4
v3.16.4 | 12-Nov-2026 | RFU_Club_Dashboard_v3.16.4_directions_button.zip   | v3.16.3
v3.16.3 | 12-Nov-2026 | RFU_Club_Dashboard_v3.16.3_outside_calls.zip       | v3.16.2
v3.16.2 | 12-Nov-2026 | RFU_Club_Dashboard_v3.16.2_usage_fix.zip           | v3.16.1
v3.16.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.16.1_cup_venue.zip           | v3.16
v3.16   | 12-Nov-2026 | RFU_Club_Dashboard_v3.16_venue_from_rfu.zip        | v3.15.6
v3.15.6 | 12-Nov-2026 | RFU_Club_Dashboard_v3.15.6_match_centre_footer.zip  | v3.15.5
v3.15.5 | 12-Nov-2026 | RFU_Club_Dashboard_v3.15.5_venue_probe.zip         | v3.15.4
v3.15.4 | 12-Nov-2026 | RFU_Club_Dashboard_v3.15.4_comp_tag.zip            | v3.15.3
v3.15.3 | 12-Nov-2026 | RFU_Club_Dashboard_v3.15.3_buttons_home_only.zip  | v3.15.2
v3.15.2 | 12-Nov-2026 | RFU_Club_Dashboard_v3.15.2_buttons_home.zip       | v3.15.1
v3.15.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.15.1_app_buttons.zip        | v3.15
v3.15   | 12-Nov-2026 | RFU_Club_Dashboard_v3.15_data_service.zip        | v3.14.5
v3.14.5 | 12-Nov-2026 | RFU_Club_Dashboard_v3.14.5_probe.zip              | v3.14.4
v3.14.4 | 12-Nov-2026 | RFU_Club_Dashboard_v3.14.4_rfu_calls.zip         | v3.14.3
v3.14.3 | 12-Nov-2026 | RFU_Club_Dashboard_v3.14.3_match_cache_2h.zip    | v3.14.2
v3.14.2 | 12-Nov-2026 | RFU_Club_Dashboard_v3.14.2_match_cache.zip       | v3.14.1
v3.14.1 | 12-Nov-2026 | RFU_Club_Dashboard_v3.14.1_usage_today.zip       | v3.14
v3.14   | 10-Nov-2026 | RFU_Club_Dashboard_v3.14_buttons.zip           | v3.13.1
v3.13.1 | 10-Nov-2026 | RFU_Club_Dashboard_v3.13.1_usage_scope.zip     | v3.13
v3.13   | 10-Nov-2026 | RFU_Club_Dashboard_v3.13_speed.zip             | v3.12
v3.12   | 09-Nov-2026 | RFU_Club_Dashboard_v3.12_screens_pin.zip       | v3.11
v3.11   | 09-Nov-2026 | RFU_Club_Dashboard_v3.11_reporting.zip         | v3.10
v3.10   | 09-Nov-2026 | RFU_Club_Dashboard_v3.10_visit_counts.zip      | v3.9.1
v3.9.1  | 09-Nov-2026 | RFU_Club_Dashboard_v3.9.1_colts_name.zip       | v3.9
v3.9    | 09-Nov-2026 | RFU_Club_Dashboard_v3.9_colts.zip            | v3.8.1
v3.8.1  | 09-Nov-2026 | RFU_Club_Dashboard_v3.8.1_cup_form.zip      | v3.8
v3.8    | 09-Nov-2026 | RFU_Club_Dashboard_v3.8_all_competitions.zip | v3.7.1
v3.7.1  | 09-Nov-2026 | RFU_Club_Dashboard_v3.7.1_next_fixture_cups.zip | v3.7
v3.7    | 09-Nov-2026 | RFU_Club_Dashboard_v3.7_cup_match_stats.zip  | v3.6.4
v3.6.4  | 09-Nov-2026 | RFU_Club_Dashboard_v3.6.4_age_groups.zip    | v3.6.3
v3.6.3  | 09-Nov-2026 | RFU_Club_Dashboard_v3.6.3_club_heading.zip  | v3.6.2
v3.6.2  | 09-Nov-2026 | RFU_Club_Dashboard_v3.6.2_name_clip.zip     | v3.6.1
v3.6.1  | 07-Nov-2026 | RFU_Club_Dashboard_v3.6.1_docs_fix.zip      | v3.6
v3.6    | 07-Nov-2026 | RFU_Club_Dashboard_v3.6_documentation.zip   | v3.5
v3.5    | 07-Nov-2026 | RFU_Club_Dashboard_v3.5_admin_settings.zip  | v3.4
v3.4    | 07-Nov-2026 | RFU_Club_Dashboard_v3.4_version_scheme.zip  | v33
v33     | 07-Nov-2026 | RFU_Club_Dashboard_v33_link_docs.zip        | v32
v32     | 07-Nov-2026 | RFU_Club_Dashboard_v32_tv_branding.zip      | v31h
v31h    | 07-Nov-2026 | RFU_Club_Dashboard_v31h_walkover_colours.zip| v31g
v31g    | 07-Nov-2026 | RFU_Club_Dashboard_v31g_walkover_winner.zip | v31f
v31f    | 07-Nov-2026 | RFU_Club_Dashboard_v31f_around_league.zip   | v31e
v31e    | 07-Nov-2026 | RFU_Club_Dashboard_v31e_away_weather.zip    | v31d
v31d    | 07-Nov-2026 | RFU_Club_Dashboard_v31d_cup_chip.zip        | v31c
v31c    | 07-Nov-2026 | RFU_Club_Dashboard_v31c_fixtures_cups.zip   | v31b
v31b    | 07-Nov-2026 | RFU_Club_Dashboard_v31b_fixtures_debug.zip  | v31a
v31a    | 07-Nov-2026 | RFU_Club_Dashboard_v31a_all_fixtures.zip    | v31
v31     | 07-Nov-2026 | RFU_Club_Dashboard_v31_tv_fit.zip           | v30z
v30z    | 07-Nov-2026 | RFU_Club_Dashboard_v30z_tap_rows.zip        | v30y
v30y    | 07-Nov-2026 | RFU_Club_Dashboard_v30y_landscape_bars.zip  | v30x
v30x    | 06-Nov-2026 | RFU_Club_Dashboard_v30x_auto_season.zip     | v30w
v30w    | 06-Nov-2026 | RFU_Club_Dashboard_v30w_h2h_cups.zip        | v30v
v30v    | 06-Nov-2026 | RFU_Club_Dashboard_v30v_h2h_void.zip        | v30u
v30u    | 06-Nov-2026 | RFU_Club_Dashboard_v30u_h2h_candidates.zip  | v30t
v30t    | 06-Nov-2026 | RFU_Club_Dashboard_v30t_h2h_diagnosis.zip   | v30s
v30s    | 06-Nov-2026 | RFU_Club_Dashboard_v30s_opposition_groups.zip | v30r
v30r    | 06-Nov-2026 | RFU_Club_Dashboard_v30r_head_to_head.zip    | v30q
v30q    | 06-Nov-2026 | RFU_Club_Dashboard_v30q_walkovers.zip       | v30p
v30p    | 06-Nov-2026 | RFU_Club_Dashboard_v30p_unscored_debug.zip  | v30o
v30o    | 06-Nov-2026 | RFU_Club_Dashboard_v30o_table_from_feed.zip | v30n
v30n    | 06-Nov-2026 | RFU_Club_Dashboard_v30n_probe_checks.zip    | v30m
v30m    | 06-Nov-2026 | RFU_Club_Dashboard_v30m_rfu_api_probe.zip   | v30l
v30l    | 06-Nov-2026 | RFU_Club_Dashboard_v30l_build_date_fix.zip  | v30k
v30k    | 06-Nov-2026 | RFU_Club_Dashboard_v30k_rotate_message.zip  | v30j
v30j    | 06-Nov-2026 | RFU_Club_Dashboard_v30j_sideways_match_stats.zip | v30i
v30i    | 06-Nov-2026 | RFU_Club_Dashboard_v30i_sideways_safe_areas.zip | v30h
v30h    | 06-Nov-2026 | RFU_Club_Dashboard_v30h_faster_team_page.zip | v30g
v30g    | 06-Nov-2026 | RFU_Club_Dashboard_v30g_light_form_chips.zip | v30f
v30f    | 06-Nov-2026 | RFU_Club_Dashboard_v30f_lightbulb.zip       | v30e
v30e    | 06-Nov-2026 | RFU_Club_Dashboard_v30e_panel_order.zip     | v30d
v30d    | 06-Nov-2026 | RFU_Club_Dashboard_v30d_game_and_runin.zip  | v30c
v30c    | 06-Nov-2026 | RFU_Club_Dashboard_v30c_clearer_difficulty.zip | v30b
v30b    | 06-Nov-2026 | RFU_Club_Dashboard_v30b_native_share.zip    | v30a
v30a    | 06-Nov-2026 | RFU_Club_Dashboard_v30a_search_straight_in.zip | v30
v30     | 06-Nov-2026 | RFU_Club_Dashboard_v30_navigation.zip       | v29g
v29g    | 05-Nov-2026 | RFU_Club_Dashboard_v29g_match_weather.zip   | v29f
v29f    | 05-Nov-2026 | RFU_Club_Dashboard_v29f_elite_directions.zip | v29e
v29e    | 05-Nov-2026 | RFU_Club_Dashboard_v29e_club_directions.zip | v29d
v29d    | 05-Nov-2026 | RFU_Club_Dashboard_v29d_phone_links.zip     | v29c
v29c    | 05-Nov-2026 | RFU_Club_Dashboard_v29c_no_tv_directions.zip| v29b
v29b    | 05-Nov-2026 | RFU_Club_Dashboard_v29b_compact_ground.zip  | v29a
v29a    | 05-Nov-2026 | RFU_Club_Dashboard_v29a_headings_weather.zip| v29
v29     | 05-Nov-2026 | RFU_Club_Dashboard_v29_game_prep.zip        | v28g
v28g    | 03-Nov-2026 | RFU_Club_Dashboard_v28g_elite_common.zip    | v28f
v28f    | 03-Nov-2026 | RFU_Club_Dashboard_v28f_all_competitions.zip| v28e
v28e    | 03-Nov-2026 | RFU_Club_Dashboard_v28e_builder_cups.zip    | v28d
v28d    | 03-Nov-2026 | RFU_Club_Dashboard_v28d_builder_diag.zip    | v28c
v28c    | 03-Nov-2026 | RFU_Club_Dashboard_v28c_crest_wdl.zip       | v28b
v28b    | 03-Nov-2026 | RFU_Club_Dashboard_v28b_trend_wording.zip   | v28a
v28a    | 03-Nov-2026 | RFU_Club_Dashboard_v28a_clear_wording.zip   | v28
v28     | 03-Nov-2026 | RFU_Club_Dashboard_v28_opposition.zip       | v27d
v27d    | 03-Nov-2026 | RFU_Club_Dashboard_v27d_ideas.zip           | v27c
v27c    | 03-Nov-2026 | RFU_Club_Dashboard_v27c_trophy.zip          | v27b
v27b    | 03-Nov-2026 | RFU_Club_Dashboard_v27b_leaders_heading.zip | v27a
v27a    | 03-Nov-2026 | RFU_Club_Dashboard_v27a_leaders_names.zip   | v27
v27     | 03-Nov-2026 | RFU_Club_Dashboard_v27_league_context.zip   | v26b
v26b    | 03-Nov-2026 | RFU_Club_Dashboard_v26b_favicon.zip         | v26a
v26a    | 03-Nov-2026 | RFU_Club_Dashboard_v26a_performance.zip     | v26
v26     | 03-Nov-2026 | RFU_Club_Dashboard_v26_auto_fit.zip         | v25c
v25c    | 03-Nov-2026 | RFU_Club_Dashboard_v25c_day_names.zip       | v25b
v25b    | 03-Nov-2026 | RFU_Club_Dashboard_v25b_countdown_fix.zip   | v25a
v25a    | 03-Nov-2026 | RFU_Club_Dashboard_v25a_match_centre.zip    | v25
v25     | 03-Nov-2026 | RFU_Club_Dashboard_v25_now_next_bold.zip    | v24d
v24d    | 03-Nov-2026 | RFU_Club_Dashboard_v24d_public_links.zip    | v24c
v24c    | 03-Nov-2026 | RFU_Club_Dashboard_v24c_all_day_calendar.zip | v24b
v24b    | 03-Nov-2026 | RFU_Club_Dashboard_v24b_no_duplicates.zip   | v24a
v24a    | 03-Nov-2026 | RFU_Club_Dashboard_v24a_no_subscribe.zip    | v24
v24     | 03-Nov-2026 | RFU_Club_Dashboard_v24_h2h_install_calendar.zip | v23c
v23c    | 03-Nov-2026 | RFU_Club_Dashboard_v23c_crest_rule.zip      | v23b
v23b    | 03-Nov-2026 | RFU_Club_Dashboard_v23b_team_name.zip       | v23a
v23a    | 03-Nov-2026 | RFU_Club_Dashboard_v23a_fixtures_tweaks.zip | v23
v23     | 03-Nov-2026 | RFU_Club_Dashboard_v23_fixtures_tv.zip      | v22z
v22z    | 03-Nov-2026 | RFU_Club_Dashboard_v22z_next_match_stats_label.zip | v22y
v22y    | 03-Nov-2026 | RFU_Club_Dashboard_v22y_fixtures.zip        | v22x
v22x    | 03-Nov-2026 | RFU_Club_Dashboard_v22x_dev_pin_30min.zip   | v22w
v22w    | 03-Nov-2026 | RFU_Club_Dashboard_v22w_custom_domain.zip   | v22v
v22v    | 03-Nov-2026 | RFU_Club_Dashboard_v22v_club_pin.zip        | v22u
v22u    | 03-Nov-2026 | RFU_Club_Dashboard_v22u_now_next_heading.zip | v22t
v22t    | 03-Nov-2026 | RFU_Club_Dashboard_v22t_release_notes.zip   | v22s
v22s    | 03-Nov-2026 | RFU_Club_Dashboard_v22s_no_venue_text.zip   | v22r
v22r    | 03-Nov-2026 | RFU_Club_Dashboard_v22r_robot_check.zip     | v22q
v22q    | 03-Nov-2026 | RFU_Club_Dashboard_v22q_venue_trace.zip     | v22p
v22p    | 03-Nov-2026 | RFU_Club_Dashboard_v22p_venue_checks.zip    | v22o
v22o    | 03-Nov-2026 | RFU_Club_Dashboard_v22o_welcome_team.zip    | v22n
v22n    | 03-Nov-2026 | RFU_Club_Dashboard_v22n_welcome_text.zip    | v22m
v22m    | 03-Nov-2026 | RFU_Club_Dashboard_v22m_recent_teams.zip    | v22l
v22l    | 03-Nov-2026 | RFU_Club_Dashboard_v22l_form_ring.zip       | v22k
v22k    | 03-Nov-2026 | RFU_Club_Dashboard_v22k_no_dev_frame.zip    | v22j
v22j    | 03-Nov-2026 | RFU_Club_Dashboard_v22j_uk_dates_stamp.zip  | v22i
v22i    | 03-Nov-2026 | RFU_Club_Dashboard_v22i_change_control.zip  | v22h
v22h    | 03-Nov-2026 | RFU_Club_Dashboard_v22h_stats_board.zip     | v22g
v22g    | 03-Nov-2026 | RFU_Club_Dashboard_v22g.zip                 | v22f
v22f    | 02-Nov-2026 | RFU_Club_Dashboard_v22f_elite_venue.zip     | v22e
v22e    | unrecorded  | RFU_Club_Dashboard_v22e_match_stats.zip     | v22d
Earlier versions are described in the notes below. Zips from v22g and earlier were not kept by the assistant; use your own downloaded copies.

v3.74.0 - Sponsors thank-you TV page
- Owner request (26-Nov-2026): a page for the TV that thanks the sponsors, with each sponsor's logo and the players they back, in the style of the slide made by hand; optional, off by default, inside the TV rotation, one dot per slide; also a way to see every logo and its players on the Sponsors tab. Mock-ups approved.
- New: Admin, TV rotation, All teams, "+ Add the sponsors thank-you". Groups of teams (for example Men = 1XV + Vandals, Women alone), each with its own slides; a player in two teams of one group is listed once. 4 columns by 2 rows per slide; a sponsor with 4 or more players gets a tall tile with the names stacked (over 10 names in two columns, over 20 "and N more"). Columns are shared out evenly between a group's slides. Soft pale green style, no footer or stamp. Every slide is one step of the rotation (its own dot and its own seconds), at /sponsors-tv?g=<group>&p=<slide>.
- Round total counts the slides; changes to groups show "counted again on Save". Overview, Needs attention, says when the slide count has changed since TV rotation was last saved (the count is stored at each save).
- Sponsors tab: new All logos and players view (cards with logo and player chips; filters and team box apply; click a card to edit it).
- Not covered: sponsors that back the club with no player (parked idea); an all-club logos slide (left out on purpose).
- Request limit: each slide reads the sponsors and one season record (2 settings reads, no outside calls).
- Docs: TV rotation (one rotating link), What's new

v3.99.19 - Empty session: preview at the top, rotator link opens its own window
- Changed: Preview on a TV now sits at the top of the Empty session box beside the master switch, so it is easy to find.
- Fixed: the "Choose what the rotator plays" link now opens the TV rotation settings in its own window (it used to open in the same tab in some browser windows and lose your place).
- Docs: none - small change to a settings box, covered by existing notes

v3.99.18 - Empty session tidy-up and preview
- Fixed: the slim strip on the pitch TV no longer shows a step label on the right (just the message), and the two overlapping Powered by lines are gone: the rotator shows its own, and under a web address the line sits clear below the frame.
- Changed: System settings groups and the Pitch allocation settings tabs are now in A to Z order.
- New: the Empty session box explains the hold screen, links to the TV rotation settings (new tab) and has a Preview on a TV button that opens the TV screen as if the session were empty (uses saved settings; not counted as a TV view).
- Docs: Pitch and changing room allocation, What's new

v3.99.17 - Clearer Empty session settings
- Changed: Admin, System settings, Pitch allocation settings, Empty session is laid out as a short numbered sequence (Hold screen, Normal TV rotator, then each web address), each step with its own switch, seconds picker and Test button, and an "Order on the TV" summary that updates as you change things. Same settings and behaviour as before.
- Fixed: a Facebook "share" address no longer shows the word share under Facebook on the parents' phone page.
- Docs: none - layout change to a settings box, covered by existing Pitch and changing room allocation notes

v3.99.16 - Social links, and a clearer empty phone page
- Idea (owner, 27-Dec-2026): when there are no allocations, point parents at the club's socials; show the socials at the bottom of the phone page every day; make the logos uploadable.
- New: Admin, System settings, Social links. Facebook, Instagram (a handle such as @yourclub works) and YouTube, each with a Test link and an Upload logo button (PNG or JPG, made smaller automatically, saved as soon as you choose it). Only https links on the right site are kept. Logos are included in the backup file.
- Changed: the parents' phone page now has a Follow us section at the bottom, with a button for each link set, whether or not allocations are published. With no allocations it says "No games or changing rooms allocated yet. Why not visit our socials while you wait?" (or Instagram, if that is the only link). With no links set it says "Check back soon, or keep this page open." and shows no buttons.
- Fixed: the Open Admin, then Pitch allocation link on the Usage page no longer turns purple after it has been visited.
- Docs: Pitch and changing room allocation, What's new

v3.99.15 - Something on the TV while a pitch session is empty
- Idea (owner, 27-Dec-2026): when nothing is published for the morning or afternoon session, the pitch allocation TV screen can show something useful instead of only the hold screen.
- New: Admin, System settings, Pitch allocation settings, Empty session. Switch it on, then choose the hold screen (with its seconds), the normal TV rotator (runs for as long as its own pages take) and up to five https web addresses, each with its own seconds and a Test button that checks the site allows itself to be shown.
- While the current session (Morning before 12:00, Afternoon from 12:00) is empty, the TV goes round them in that order with a slim strip across the top saying allocations will appear once published. When allocations are published the TV switches to them and the strip disappears. The Yodeck link does not change.
- TV screen only; the parents' phone page is unchanged. Off by default.
- Docs: Pitch and changing room allocation, What's new

v3.99.14 - Backup page file button
- Owner report (22-Dec-2026): on Backup and restore the Choose File button was the plain browser button and did not match the page.
- Fixed: Choose backup file is now a styled button like the others, with the chosen file name beside it; the tick boxes use the club green.
- Docs: none - small look-and-feel fix on the backup page

v3.99.13 - Backup and restore
- Owner request (22-Dec-2026): the code is safe in GitHub but the settings and data live only in Cloudflare, so a lost project would lose them. Wanted a backup file and a way to load it back.
- New: Admin, Club set-up, Backup and restore (/backup, club PIN). Download backup saves one file with the club settings and our teams, notices, sponsors and players for each season, paired screens, pitch allocations and their history, games called off, and the uploaded pictures. Visit counts and the audit log are optional tick boxes (the audit log needs the database). The page says how long ago the last backup was taken.
- New: Load a backup file. Choosing a file shows what it holds beside what is on the site now (sponsors, seasons, pitch history, pictures and so on) and nothing changes until Load this backup is pressed. Items in the file replace the matching ones on the site; anything only on the site is left alone; maintenance mode is left as it is. Works between DEV and PROD.
- Never in the file: PINs, tokens and sign-in secrets.
- Added: docs/RECOVERY.md in GitHub lists every Cloudflare setting and GitHub secret to recreate when rebuilding the site.
- Docs: Backup and restore

v3.99.12 - DEV probe: History check (testing only)
- Owner request (20-Dec-2026): find out whether the RFU keeps each past season's final league table and league name for a team, before building an all-time record page.
- New (DEV /probe only, testing, nothing on PROD): a card History check. Give it a team ID; it reads six sampled seasons (2000-01, 2005-06, 2010-11, 2015-16, 2020-21 and the latest) with the same call Past meetings uses, and reports for each: how many games of the team the RFU holds and how many have scores, whether the answer has league tables, the fields on each table (any league name), and our team's position, played, won, lost and points. About 6 RFU calls. Summary only; nothing is saved and no public page changes.
- Not changed: every public page, and PROD.
- Docs: none - testing only card on the DEV probe page

v3.99.11 - Weekend scores strip: names no longer vanish in a small window
- Owner report (20-Dec-2026): some team names were blank in the strip, in a smaller preview window.
- Cause: the results flipped in with a 3D effect, and in a smaller window the browser sometimes failed to draw the text inside the flipping rows. The names were in the data.
- Fixed: the reveal is now a flat grow-into-place, one result after another, with no 3D. Every name draws at any size.
- Not changed: the layout, six a page, the timing, and the Team name missing backstop for a team the RFU lists with no name.
- Docs: How the data works

v3.99.10 - Weekend scores strip: six a page, no missing names, walkovers like other results; Admin refreshes after team changes
- Owner requests (20-Dec-2026).
- Fixed: a game in the strip could show with a blank team name when the RFU listed that team without a name in that game. The name is now taken from the team's other games; if there is none it reads Team name missing rather than leaving a gap.
- Changed: six games a page (three rows of two), so most rounds fit on one page. The strip is a little taller and the fixture rows above give up a little height; the footers are not touched.
- Changed: a walkover in the strip is now shown like any result (winner bold, loser dimmed, W/O in the middle) instead of green and red. The Walkover colours switch in Admin is removed because it no longer does anything.
- Fixed: after you save a change in Our teams (hide, show, add, remove, reorder), Admin reloads itself on the same section so the TV rotation list matches. Before, the TV rotation kept the old list until you refreshed the page by hand.
- Docs: How the data works

v3.99.9 - Past meetings: a 0-0 draw is a draw
- Owner report (20-Dec-2026): Past meetings showed Not played for the 28-Nov game with Nailsea and Backwell, which finished 0-0, and counted no draw.
- Cause: this page had its own check that treated every 0-0 as a game with no result. The rule added in v3.85.1 (the RFU lists an unplayed game as 0-0) was not applied here.
- Fixed: a 0-0 in the RFU results is now a played draw once its day (UK) has gone, so it shows 0 - 0 and counts in Drawn. A game marked void or a walkover is never counted, and a 0-0 dated today still reads as Not played.
- Not changed: every other page (they already used this rule), the search, the seasons read and the layout.
- Docs: none - small bug fix to an Admin page with no wording to change

v3.99.8 - Fixtures TV board: weekend scores around the league
- Owner request (20-Dec-2026): the Around the league strip should last beyond game day, show full club names and stand out, with the scores revealed one by one.
- Changed: the strip now lists the finished games of the weekend (Friday to Monday) in the team's division, from the first score until the end of Tuesday (UK time). It is headed This weekend's scores around the league (Weekend scores around the league on Monday and Tuesday). Games with no score are never listed and there is no still to come count. The team's own game is not repeated.
- Changed: two games to a row, two rows, four games at a time, so club names are no longer cut short. More than four games run on as further pages; each page gets an equal share of the seconds set for the Fixtures board in the TV rotation (at least 5 seconds each), so the round length does not change.
- Changed: a bright green band and frame with the new header, a thin separator line above it, and the scores flip in one after another. The fixture rows above give up a little height; the footers are not touched. Light theme has its own colours.
- Not changed: the On/Off switch for the strip, walkover colours, the weekend refresh, other TV pages, phone pages.
- Docs: How the data works

v3.99.7 - Fixtures team page: sort All games today by age or by time
- Owner request (20-Dec-2026): a way to sort the parents' list by kick-off time as well as by age group, with both sections sorting together.
- New: a small Age or Time switch beside the All games today heading on the phone page. Age is the current order and stays the default. Time puts the earliest kick-off first, and games at the same time stay in age order. Morning and Afternoon sort together with the one switch.
- Not changed: the TV, the age group buttons at the top, and the order in the lists.
- Docs: Pitch and changing room allocation

v3.99.6 - Fixtures team page: adding an age group asks Boys or Girls, and new ones go in age order
- Owner request (20-Dec-2026): the Add row for age groups needs a Boys and Girls choice, and a new age group should land in its correct place rather than at the end (U14 Girls went to the Boys list and sat after U15).
- New: a Boys or Girls button beside Add under Age groups, pink for Girls. It starts as Boys and switches to Girls by itself when the typed name ends in G or starts with Girls. Tap it to choose.
- Changed: a new age group is placed by its age number within its own Boys or Girls section, so U14 lands between U13 and U15. A name with no number goes to the end of its section.
- New: a Sort youngest first button puts the age groups in order, Boys first and then Girls.
- Fixed: the Morning and Afternoon labels in All games today on the phone page now use the small grey heading style like the other headings.
- Not changed: existing lists are not reordered unless you press Sort youngest first, and the TV and phone rows still follow the list order.
- Docs: Pitch and changing room allocation

v3.99.5 - Fixtures team page: All games today lists the whole day, TBC pitch, Boys and Girls in Edit the lists
- Owner request (20-Dec-2026): the parents' list should show morning and afternoon games, a game with no pitch should still show, and the age group lists should separate Girls.
- Changed: on the phone page All games today lists every game for the day, morning first and then afternoon, with Morning and Afternoon labels when both are in use. Tapping a game switches to its session and opens that age group.
- Changed: a game with an age group and a kick-off time but no pitch now shows with TBC as the pitch on the preview, the TV and the phone page. It was hidden from the preview before.
- Changed: in Edit the lists the age groups show under Boys and Girls headings when both are in use. The arrows move a group within its own section only.
- Not changed: the order of rows on the TV and the phone page, and every other page.
- Docs: Pitch and changing room allocation

v3.99.4 - Fixtures team page: Boys and Girls age groups, and "All games today"
- Owner request (20-Dec-2026): group the age group drop-down into Boys and Girls, with a G on the end for girls teams, and call the parents' list "All games today".
- New: in Edit the lists, each age group has a Boys or Girls button. Names that already look like girls teams (U12G, Girls U11) start as Girls.
- Changed: the age group drop-down shows Boys and Girls headings, in list order within each. The headings only appear when both groups are in use.
- Changed: a Girls age group shows with a G on the end (U11G) on the edit rows, the TV screen and the phone page. The stored name is not changed, and a name that already ends in G does not get a second one.
- Changed: the phone page heading All games is now All games today.
- Not changed: boys and girls are not used anywhere else, and saved days and the season report work as before.
- Docs: Pitch and changing room allocation

v3.99.3 - Fixtures team page: the typed opposition name is always on offer
- Owner request (20-Dec-2026): a cluster team such as "Exeter Withy" could not be added when the club search said it failed.
- Changed: under Opposition, "Use the name as typed (no crest)" now sits at the top of the search results and is always there, including while the search runs and when the club search fails or finds nothing. A failed search shows a short note beside it.
- Changed: the typed name keeps up to 40 characters (it was cut at 32), and the search waits for a short pause in typing (about 0.8 seconds) so fewer searches are sent.
- Not changed: club results, crests, the quick-pick buttons and every other page.
- Docs: none - small fix to an existing search box; no new feature or setting.

v3.99.2 - Top scorers: more space and a light divider between the two lists
- Owner request (19-Dec-2026): a bit more space in the middle between Top try scorers and Top points scorers, with a very light separator.
- Changed: the gap between the two lists is wider and a faint vertical line, fading at top and bottom, runs down the middle. Both themes.
- Not changed: names, ranks, cups, the rows setting, the preview eye and every other page.
- Docs: none - layout only; no feature or setting changed.

v3.99.1 - Top scorers: names from the player directory, joint places tidied
- Owner request (19-Dec-2026): use the names set in the player directory rather than the RFU names, and remove the stray equals sign after joint places.
- Changed: each scorer is matched to the player directory by RFU person number (alternative numbers too). Where the club has set a name it is shown; otherwise the RFU name. A player whose name the RFU withholds is now shown when the directory has a name for them; otherwise still left out.
- Changed: joint places show the same position with no equals sign, and the next position skips the places used (3rd, 3rd, 3rd, 3rd, 7th). Tied players are listed by surname, and every tied player in first to third keeps that cup.
- Request limit: no extra outside calls; the player directory is read from the settings store.
- Not changed: the rows setting, the preview eye, youth teams (still not shown) and every other page.
- Docs: TV rotation (one rotating link), What's new

v3.99.0 - TV: Top scorers page, and a Preview eye on every TV rotation row
- Owner request (18-Dec-2026): a TV page showing the top try scorers and top points scorers for each team, with a quick way to preview a page from the rotation list.
- New: Top scorers TV page (/scorers-tv). Two panels, Top try scorers and Top points scorers, for this season. Full names, positions as 1st 2nd 3rd (tied players share a position, shown 4th=), a gold silver and bronze cup beside the first three, and the team crest in the header. Source is the RFU team statistics.
- New: in TV rotation, each team can add Top scorers from Add a page. A Rows choice sets 10 or 15 players per list (10 by default; players tied at the last place are all shown). It is off by default for every team and is not part of Add all pages.
- New: a small eye button on every TV rotation row opens a live preview of that page under the row, with today's real data and an Open full screen link. Opening a preview does not mark the page as changed.
- Left out on purpose: names the RFU withholds (shown as stars) and youth teams (Under 18 and below), which the RFU does not publish. A team with no scorers yet is skipped in the rotation until there are some.
- Request limit: 1 outside call per team page (the RFU team statistics), kept for 6 hours. The rotation itself makes no outside calls.
- Not changed: the other TV pages, phone pages and the Match Centre.
- Docs: TV rotation (one rotating link), What's new

v3.98.6 - Test site only: Scorers search card on the RFU testing page
- Owner request (18-Dec-2026): the England Rugby website shows Top try scorers and Top points scorers tables for a team. Find out whether the same data can be read from the RFU data service.
- New (DEV /probe only, testing, nothing on PROD): a card Scorers search. It reads the RFU API description and lists every endpoint that mentions scorers, tries, points, leaders, rankings or player statistics, with the inputs each one needs and the fields it returns. No names are shown.
- Request limit: DEV testing page only, 2 outside calls per press (the seasons list and the API description). No settings-store writes.
- Not changed: every live page, the TV rotation, and the other testing cards.
- Docs: none - testing card on the test site only.

v3.98.5 - Opposition report: heading and team name on separate lines
- Owner request (15-Dec-2026): the team name must never sit on the same line as the heading, and the details under it should line up with the left edge.
- Changed: the top of the report shows Opposition report as a small green label with the team name on its own line below it, beside the crest. The tags, date and ground line now start at the left edge, in line with the crest and the buttons. Phone and wide screens match; the crest is slightly smaller on a phone.
- Not changed: the wording, the tags, the browser tab title, the WhatsApp share text and the rest of the report.
- Tests: new t_v3985 checks the label and name are separate and the details sit outside the crest row; the cup test reads the new markup.
- Docs: none - layout only; no feature or setting changed.

v3.98.4 - Opposition report: header lines up on a phone
- Owner report (15-Dec-2026): on a phone the crest sat low beside a two-line title, so the top of the report looked out of line.
- Fixed: on a narrow screen the crest now lines up with the top of the title. Wide screens are unchanged.
- Not changed: the title wording, the tags and the rest of the report.
- Tests: new t_v3984 checks the narrow-screen rule is present and applies to this page only.
- Docs: none - layout only; no feature or setting changed.

v3.98.3 - Admin: completed checks are folded away
- Owner request (15-Dec-2026): the Is it ready? list showed every finished check, which is a lot to scroll past.
- Changed: when every check is done the list is one line, All 6 checks done, with an arrow to open it. When something is missing only the missing checks show, with a Show completed line to open the rest.
- Changed: How quickly changes show is folded into a closed section like TV screen and phone view.
- Not changed: what is checked, the Done and Not set labels and the links to where each is set.
- Tests: new t_v3983 checks the folded list with everything done and with one check missing.
- Docs: none - layout only; no feature or setting changed.

v3.98.2 - Admin: Clear old counts no longer enables Save changes
- Owner report (15-Dec-2026): picking a date in the Clear old counts box turned on Save changes and the Unsaved changes label.
- Fixed: the Clear old counts box is now left out of the page's unsaved-changes tracking, like the Audit log. Clearing takes effect straight away and was never part of Save changes.
- Not changed: how clearing works, the saved allocations and the season record.
- Tests: new t_v3982 checks the box is excluded from the tracker and the rest of Admin still is tracked.
- Docs: none - behaviour fix only; no feature or setting changed.

v3.98.1 - Admin: tidier Clear old counts box
- Owner request (15-Dec-2026): the Clear old counts box needed more separation from the table and proper styling.
- Changed: the box has a clear gap above it, a dark date field matching the other Admin fields with its label above, and a red-outlined Clear button that turns solid red on the confirming tap. The confirmation message shows in amber below.
- Changed: the Usage by day table now says "1 game" instead of "1 games".
- Not changed: how clearing works, the saved allocations and the season record.
- Tests: existing tests cover the box and the clearing.
- Docs: none - styling and wording only; no feature or setting changed.

v3.98.0 - Admin: clear old pitch allocation counts
- Owner request (14-Dec-2026): the Usage by day table still held test days from before the real start on 13-Dec-2026.
- New: Admin, Pitch allocation, under Usage by day, has a Clear old counts box. Pick a date and every day before it is removed from the table, after one confirming tap.
- Not changed: the saved allocations, the season record and the Pitch allocation card on the Usage page (it simply shows the remaining days). Clearing cannot be undone.
- Tests: new t_v3980 covers sign-in, date checks, clearing and the Admin box.
- Docs: Pitch and changing room allocation, What's new

v3.97.5 - Fixtures team page: New date button, clearer row buttons on a phone
- Owner request (13-Dec-2026): make starting a new day more obvious, and make the open and close buttons on a phone easier to see.
- Changed: a green + New date button now sits beside Date options on phones and wide screens, and has been taken out of the Date options menu.
- Changed: on a phone each game row has a larger yellow circled arrow to open and close it.
- Not changed: the saved data and the rules.
- Tests: x_alloc, x_pitch and x_listday updated for the new button.
- Docs: Pitch and changing room allocation, What's new

v3.97.4 - Fixtures team page and screens: clearer lists, full day, home team name
- Owner request (13-Dec-2026): make it obvious that Edit the lists has lists to open, show the full day on the TV, and name the home team on the phone list.
- Changed: in Edit the lists the open/close arrow on each list is larger and yellow.
- Changed: the TV shows the full day, for example Sunday 13 Dec.
- Changed: the phone All games list reads "Ivybridge v Teignmouth" again, still one line per game; a very long opposition name is cut short.
- Not changed: the saved data, the rules and every other page.
- Tests: existing pitch allocation tests cover the pages.
- Docs: none - wording and layout only; no feature or setting changed.

v3.97.3 - Fixtures team page and screens: one line per game, same wording
- Owner request (13-Dec-2026): line the table up better, use "shared" everywhere, drop the word DATE from the TV, and put each game on one line on the phone list.
- Changed: in the games table the shared tag sits on the same line as the pitch or room, so every row is the same height, and it reads "shared" for both pitches and rooms. The amber notes say "It will show as shared."
- Changed: the TV screen shows just the date (for example Sun 13 Dec) without the word DATE.
- Changed: the parents' phone All games list is one line per game: age group, the opposition, the pitch and the kick-off.
- Not changed: the saved data and the rules for sharing.
- Tests: x_pitch, x_sharedpitch and x_alloc updated for the wording.
- Docs: none - wording and layout only; no feature or setting changed.

v3.97.2 - Fixtures team page: quick picks, date list, fixes from QA
- Owner request (13-Dec-2026): QA notes on the new fixtures page.
- New: under Opposition, clubs already playing other age groups that day are offered as one-tap choices, so there is no need to search again.
- Changed: Change date now lists the upcoming days that are already set up (with their game counts) instead of a calendar. New date and Move still use the calendar.
- Changed: the calendar of all allocations at the bottom starts folded away behind a button, and its day boxes are shorter.
- Fixed: the editor could end up hidden behind the Save now bar when it opened near the bottom of the screen.
- Fixed: club crests with a white box now blend into the light table on the TV screen.
- Not changed: the age group list already hides age groups used in that session.
- Tests: x_alloc covers the quick pick, the date list and the folded calendar; x_pitch updated.
- Docs: Pitch and changing room allocation, What's new

v3.97.1 - Fixtures team page: tidier Edit the lists, centred table columns
- Owner request (13-Dec-2026): the Edit the lists box was bulky and its Done button sat at the top, out of reach on a long list. The Pitch, Home, Away and KO columns in the games table should be centred.
- Changed: Edit the lists is now four tap-to-open sections (Age groups, Pitches, Changing rooms, Kick-off times) with one open at a time, shorter rows, and a Done button that stays visible at the top while the list scrolls.
- Changed: the Pitch, Home, Away and KO columns in the games table are centred, headings included.
- Not changed: what can be edited in the lists, the saved data and every other page.
- Tests: x_listday updated for the sections and the fixed Done button.
- Docs: none - layout only; no feature or setting changed.

v3.97.0 - Fixtures team page: clearer weekly set-up
- Owner request (13-Dec-2026): setting up the weekly allocations had too many boxes and buttons that did not flow, especially on a phone, and the page looked like the TV screen without lining up.
- Changed: on a wide screen the games are one aligned table (age group, opposition, pitch, home, away, kick-off) with Edit and a cross on each row and one editor under the table. On a phone each game is a tidy one-line row that opens in place.
- Changed: the Shared pitch and Shared changing room ticks are gone. A pitch another game uses within the hour shows an amber note and a shared tag. An amber changing room can still be tapped: the page asks "Share it with them?" with Yes, share changing room X or No, pick another. Games that share a room show a shared room tag.
- Changed: the only red error left is the same changing room at exactly the same kick-off when it has not been shared. Two games on one pitch within an hour is now a reminder, not an error.
- Changed: Remove game is a solid red button the same size as Done; a new game shows Cancel instead. A Date options menu holds Change date, New date, Copy last week, Move to another date and Delete this day (red). An empty day shows Copy last week's games and Add age group.
- New: the Usage page has a Pitch allocation card (phones, QR code and TV loads for the last few days).
- Not changed: the saved data, the TV and phone screens, Save now and Preview, and the season record. Old games with a shared tick keep working.
- Tests: new t_v3970 covers sharing, the single red error and the Date options menu; the older pitch page tests were updated to the new layout.
- Docs: Pitch and changing room allocation, What's new

v3.96.3 - Danger players says why it is not showing
- Owner request (12-Dec-2026): the Danger players card on the Opposition report sometimes does not appear, with no clue why.
- Changed: the card now stays on the page and gives one plain sentence instead: too early in their season or not enough team sheets (with the real counts, for example 2 of their last 5 games), no named try scorers yet, no games to look at yet, the RFU did not answer, or an under-18 side (names are never shown). When the card does show but nobody is listed as played somewhere different, it now says "No one played out of position".
- Not changed: the rules for when danger players are named (at least 3 team sheets and a named scorer), the request allowance, how long answers are kept, and under-18 names, which are still never shown.
- Tests: new t_v3963 covers every message and the two cases with a list.
- Docs: What's new

v3.96.2 - Match day TV: softer team sheet rows
- Owner request (12-Dec-2026): the team sheet looked busy with a line round every row.
- Changed: the outline round each row (players and replacements) is gone. Every second row has a faint lighter band with rounded ends instead, so the eye can still follow a name across to its sponsor. Works in the light theme too.
- Not changed: the number pills, names, sponsor text, the sponsor panel, the stats strip, or any other page.
- Docs: none - appearance only; no feature or setting changed.

v3.96.1 - Match day TV: number pills no longer overlap the Replacements
- Owner report (12-Dec-2026, photo of the clubhouse TV): with a full team sheet the number pills ran into each other and the Replacements block sat on top of rows 14 and 15.
- Cause: in v3.95.5 the outlined row was moved to start after the pill, which stopped the rows being able to shrink to fit; the pills were taller than the room available.
- Fixed: each pill now takes its height from its own row, and the rows can shrink again, so the Replacements block always sits below row 15 whatever the screen height.
- Not changed: how the pill looks, colours, the sponsor panel, the stats strip, or any other page.
- Tests: the Match day TV layout test now checks 1920x1080, 1366x768 and 1280x600 with 15 starters and 4 replacements.
- Docs: none - layout fix only; no feature or setting changed.

v3.96.0 - Usage page: where visits come from, which network, busiest hours
- Owner request (09-Dec-2026): more insight into where the Welcome page and other pages are opened from.
- New on the Usage page: "Where from" (town or city, different people), "Which network" (the internet provider or mobile network; a cloud or hosting company here is usually a robot or link preview) and "Busiest hours" (UK time, 00 to 23).
- Recorded from now on: town or city (blob16) and network name (blob17) on page rows only, each cut to 40 characters. Earlier visits have no town or network; the hours chart works on all data.
- Still true: no IP addresses, no cookies, no names. The one-way visitor code still changes every day, so nobody can be followed from one day to the next. TV screens, wrong-PIN and other rows are unchanged.
- Docs: Usage data columns, Privacy and security
- Note: if the club has its own separate privacy notice, add town or city and network to it as well.
- Not built (owner decision): "how they arrived" source tags on links.
- Tests: new t_v3960 (what is written, a refused query losing only its own card, the page showing the cards).

v3.95.6 - Pitch allocation Last saved shows the day
- Owner report (06-Dec-2026): the Today card on the Pitch allocation overview said only "Last saved 20:56", with no day, so a save from the day before looked like one from today.
- Changed: it now reads "Last saved today at 20:56" or, for an earlier day, "Last saved Sat 5 Dec at 20:56" (UK time).
- Not changed: anything else on the overview or the allocation pages.
- Tests: new t_v3956 (today, an earlier day, no time saved).
- Docs: none - wording only.

v3.95.5 - Rounded shirt number pills on the Match day TV page
- Owner request (05-Dec-2026): the green shirt number boxes on the Match day TV page looked square and heavy.
- Changed: the number boxes (1 to 15 and the replacements) are now fully rounded pills, slightly smaller, and sit on their own to the left: the outlined row for the name and sponsor starts after the pill.
- Not changed: colours, the number of rows, the sponsor panel, the stats strip, or any other page.
- Tests: all suites pass; the Match day TV layout test still checks that nothing overflows.
- Docs: none - a colour and shape change only; no feature or setting changed.

v3.95.4 - Head to head wording when the teams have met once
- Owner report (04-Dec-2026): on the At a glance card, when the two teams had only met once, the Head to head line read "The Vandals won all of the only meeting".
- Changed: one meeting now reads "The Vandals won the only meeting", "Salcombe won the only meeting" or "The only meeting was a draw". Two or more meetings read as before ("won all of the last 3 meetings", "won 2, lost 2, drew 1 of the last 5"). The same sentence starts the Head to head part further down the same card (the You v them tab), so it is fixed there too.
- Not changed: the colour of the dot, the head to head bars, the scores listed and every other page.
- Tests: new t_v3954 (every wording: one meeting won, lost and drawn, all won or lost, mixed, none).
- Docs: none - wording fix only

v3.95.3 - Edit the lists keeps its place; the page opens on a current day
- Owner report (04-Dec-2026), two things on the fixtures team page.
- Fixed, Edit the lists: after changing a line the box jumped back to the top, so several changes in the same part of a long list meant scrolling down each time. It now keeps its place when you add, move or delete an item or kick-off time, and puts you back if it jumps to the top just after you finish typing a line (as the iPad keyboard closes). Scrolling to the top yourself still works.
- Fixed, day being edited: the page opened on whatever day was last being edited, so it kept going back to an old date (29 Nov). Now, if that day is in the past, the page opens on the nearest saved day from today on (today counts), or, if there are none, on the next Sunday with nothing set up yet. A draft for a day that has not happened yet is left alone, even if an earlier day also has allocations.
- Note: the old draft for a day that has passed and was never published is not kept when the page moves on. Published days are untouched.
- Not changed: the calendar, the lists themselves and every other page.
- Tests: new x_listday (in a real browser: the nearest, today and next-Sunday cases, a future draft left alone, and the lists box keeping its place after add, move, delete and a jump to the top). It fails on the old code and passes on this.
- Docs: none - behaviour fix only

v3.95.2 - Phone view: changing room numbers line up
- Owner report (03-Dec-2026): on the phone team card the two changing room boxes read "IVYBRIDGE CHANGING ROOM" and "TORQUAY ATHLETIC CHANGING ROOM". The longer name wrapped to three lines, so the room number sat lower than the other one.
- Changed: in each box the label stays at the top and the room number sits at the bottom, so the two numbers are level whatever the length of the names. The Pitch and Kick-off boxes are drawn the same way.
- Not changed: the wording, the TV board and every other page.
- Tests: new x_phoneroom (in a real browser at phone width: with a long opposition name the two room numbers are level, and so are the pitch and kick-off values).
- Docs: none - screen layout fix only

v3.95.1 - Shared pitch: no "Shared with" notes
- Owner decision (03-Dec-2026): a shared pitch needs no note on the TV or the phone; it should just work.
- Changed: the TV board and the phone view show a shared pitch like any other pitch. The "Shared with U10" line on the TV and the phone card, and "(shared)" in the phone list, from v3.95.0 are gone.
- Not changed: the Shared pitch tick in Admin and the rule behind it (the same pitch at the same time is allowed when either game is ticked).
- Tests: x_sharedpitch now checks the TV and phone previews carry no Shared with note.
- Docs: Pitch and changing room allocation

v3.95.0 - Shared pitch
- Owner request (03-Dec-2026): two age groups sometimes share one pitch at the same time, and the page would not allow it.
- New, fixtures team page: a Shared pitch tick under the pitch on each age group, like Shared changing room. With it ticked on either game, two age groups can have the same pitch at the same kick-off (or within the hour). Without the tick the old rule stands: a pitch needs an hour between games, and the pitch is not offered in the list. Unticking brings the clash message back, with a hint to tick Shared pitch.
- New, TV board and phone view: a game on a shared pitch shows the other age group. TV: a small green "Shared with U10" line under the pitch name. Phone: "Shared with U10" under the pitch on the team card and "(shared)" in the list of all games. It works out who shares from the pitch and kick-off times, so both games show it even if only one has the tick.
- Not changed: changing rooms (they have their own Shared changing room tick), the season record, the CSV report, the lists and every other page.
- Tests: new x_sharedpitch (in a real browser: the pitch is not offered without the tick, is offered with it, the clash and hint return when unticked, the flag is saved on the game ticked, the TV and phone previews say who shares). The TV board was also drawn with two games on one pitch and checked by eye.
- Docs: Pitch and changing room allocation

v3.94.1 - TV pitch allocation board: fixture crests and names centred
- Owner report (03-Dec-2026): on the TV board the team names and crests were not centred in the Fixture column. The crests sat at the two edges of the column, the names bunched near the "v", and extra space on the left pushed the whole fixture to one side.
- Changed: each fixture is now one centred group, home crest, home name, v, away name, away crest, with the crest right beside its name and equal space either side. The space inside the column is the same on both sides.
- Text size: when a long name will not fit, the names on every row shrink together (as before, down to about 60%), and a row that still does not fit shrinks a little more.
- Not changed: the phone view, the other columns, the data and the Admin pages.
- Tests: new x_fxcentre (in a real browser at TV size: the gap left and right of each fixture matches, the group stays inside the column, no name is clipped).
- Docs: none - screen layout fix only

v3.94.0 - Audit log covers sponsors, players, screens, called-off games and site actions
- New: the Audit log now also records, each as its own Type in the filter: Sponsors (added, pasted list, renamed, description changed, Club sponsors section, logo replaced or removed, removed, restored from a backup file), Players (sponsor set or given, taken off, player added or removed, current ticks reset, copied from another season, a search for players finished), Screens (paired, kicked out, removed), Games called off (marked and cleared) and Site actions (Refresh scores, maintenance mode switched on or off).
- Each line says what changed and which sign-in did it (Admin for everything behind the club PIN). It never records a PIN, a pairing code, an email address or a visitor. Player names are only shown when the club typed one or the RFU shows it; a hidden player appears as "a player".
- Docs: Admin guide, Releases and versions

v3.93.0 - Changes saved while D1 was down are copied back; audit filters no longer light the Save bar
- New: if D1 is unavailable at the moment of a save, the change is still saved (in the settings store) and a note is left. When D1 answers again, the changes are copied back into it automatically: documents (sponsors, season links, the pitch draft and so on), published pitch days (a newer copy already in D1 is never overwritten) and visitor messages. The copy that saved the change does this on its next request (within 30 seconds); other copies of the site check every 5 minutes. If the copy fails, the note stays and it tries again.
- Not copied back: the small counters (usage counts, wrong-PIN counters, message limits, feed log lines) written while D1 was down, because losing a few counts is harmless.
- Fixed: changing the Type, From or To filter on the Audit log no longer lights the Unsaved changes bar and Save button. Those filters are not settings.
- Docs: Admin guide, Releases and versions

v3.92.0 - Sponsors, season links, scores marker, called-off games and paired screens move to D1
- Changed: with the DB binding present, these now live in the D1 database instead of the settings store: the sponsors list, each season's sponsor links (which player has which sponsor), the Refresh scores marker, the games called off list, the paired screens list and the screen pairing codes (which still expire after 5 minutes). Each is copied across from the settings store the first time it is read, so nothing needs re-entering.
- Result: adding, renaming or removing a sponsor, linking players, pairing or kicking out a screen, refreshing scores and calling a game off no longer write to the settings store.
- Stays in the settings store: Admin settings (read on every page and written only when you press Save), the pictures, sponsor logos and the signing secret.
- Safe fallback: with no DB binding, or if D1 is unavailable at the moment of a save, the settings store is used as before.
- Docs: Admin guide, Releases and versions

v3.91.0 - Pitch allocation data moves to D1
- Changed: the pitch allocation draft (the lists, the day being edited and the published copy) and the season record now live in the D1 database when the DB binding is present. The season record is one row per published day, so publishing, updating, moving or deleting a day writes only that day's row; the draft is one row that is only written when something actually changed. Autosaving on the fixtures page no longer uses the settings store at all.
- Existing data is copied across the first time it is read: the draft when the fixtures page or the phone view first loads, the season record on the first load of the history. The 150-day limit on the season record is unchanged.
- Pictures (logo, pitch map, safeguarding image) stay in the settings store: they are rarely written and too big for a database row.
- Safe fallback: with no DB binding, or if D1 is unavailable at the moment of a save, the old settings-store keys are used, so publishing still works on a Sunday morning. If that ever happens, publish the day again once D1 is back so the database has it.
- Docs: Admin guide, Releases and versions

v3.90.1 - Audit log filters
- New: the Audit log section can be filtered by type (Allocations, Pictures, Settings) and by a From and To date (London days, so a change just after midnight in summer time lands on the right day), with a Clear button. The list shows 50 at a time with Show more.
- Changed: the log now keeps the latest 2,000 changes (it was 500), and each line also shows its type and the year.
- Request limit: each view is one D1 read of at most 51 rows, using indexes on the date and type.
- Docs: Admin guide, Releases and versions

v3.90.0 - Visitor messages move to D1
- Changed: visitor messages are stored in the D1 database when the DB binding is present, so sending, opening, marking done, keeping and deleting a message no longer write to the settings store, and the Inbox list (and the envelope count at the top of Admin, which loads it on every Admin visit) no longer uses the settings store's daily list allowance. Messages still expire after 90 days unless kept.
- Messages already in the settings store are copied across the first times the Inbox is opened (up to 30 per visit), then the copy is marked finished. Deleting a message removes it from both places so it cannot come back.
- Safe fallback: with no DB binding, or if D1 is unavailable, messages use the settings store exactly as before.
- Request limit: opening the Inbox is one D1 read (plus up to 30 settings-store reads on the visits that copy old messages across).
- Docs: Admin guide, Releases and versions

v3.89.0 - Usage counts, feed log, PIN lockouts and message limits move to D1
- Changed: four things that used to cost a settings-store (KV) write now use the D1 database when the DB binding is present: the pitch allocation usage counts (one row per day and kind, added to with an atomic update instead of rewriting a 90-day JSON), the RFU feed log (latest 80 entries), the wrong-PIN lockout counters, and the visitor message hourly limits. Counts, limits, lockout steps and the 10-minute de-duplication of feed log lines work exactly as before.
- Existing pitch usage counts are copied across from the settings store the first time the site runs with the database, so the Usage table keeps its history.
- Safe fallback: if the DB binding is missing or D1 is unavailable, each of these quietly uses the settings store as before. A visitor message that has been stored is never lost because its limit counter could not be saved.
- Not moved (rare, only when you save something): settings, sponsors, season links, pitch allocations and history, pictures, paired screens, pairing codes.
- Request limit: no extra settings-store reads or writes; D1 writes stay far below the free 100,000 a day.
- Docs: Admin guide, Releases and versions

v3.88.0 - Audit log has its own Admin section
- Changed: the Recent changes list moves off the Pitch allocation page into its own Audit log section in the Admin menu (under Monitoring, next to Site status). It lists the last 50 changes to allocations, pictures and settings, newest first, with the time and which sign-in made each one. Address: /admin#audit.
- Nothing else changes: it still needs the DB (D1) binding and is quietly off without it.
- Docs: Admin guide, Releases and versions

v3.87.1 - Recent changes panel is collapsed
- Changed: the Recent changes panel on the Admin Pitch allocation page is now collapsed. The header line shows only the latest change and how many are recorded; Show opens the full list (last 50, scrolls inside the panel) and Hide closes it again.
- Docs: Admin guide, Releases and versions

v3.87.0 - Recent changes log, safeguarding email on one line, shorter TV subtitle
- New: a Recent changes panel on the Admin Pitch allocation page lists the last 50 changes (allocations published, updated, cleared or moved; logo, pitch map and safeguarding image replaced or removed; settings saved), newest first, with the time and which sign-in made it (Club PIN, Fixtures PIN or Admin). It never records a name, a PIN or an address.
- It uses a Cloudflare D1 database bound to the site with the variable name DB. Without that binding nothing changes: the panel says it is not switched on, and saving works exactly as before. A failure to write the log never blocks a save. The site creates its own table the first time it runs and keeps the latest 500 entries.
- Changed: on the phone view the Safeguarding email address sits on its own line under Concerned about something?, on one line, and shrinks slightly on narrow phones. It is still a tap-to-email link.
- Changed: the TV hold screen subtitle now reads just PITCH AND CHANGING ROOM ALLOCATIONS, without the Morning or Afternoon session wording or the until time.
- Request limit: the log adds up to 3 D1 writes per live change (none on page views, TV or phone). Free D1 allows 100,000 row writes a day.
- Docs: Admin guide, Releases and versions

v3.86.3 - System settings one group at a time
- Changed: System settings now shows one group at a time. The On this page links are replaced by a row of group buttons (Pitch allocation, Sign-in, Match Centre, TV banner and footer, Counts and reporting, Seasonal theme); only the chosen group is on screen. Pitch allocation opens first.
- On a wide screen the buttons wrap onto a second row; on a phone the row scrolls sideways with a fade at the edge and the chosen button scrolls into view. The Pitch allocation tabs get the same fade.
- Links still work and open the right group (and tab): #system/mc, #system/pitch/ground, and the old #screens, #privacy and #access addresses. One Save and the Unsaved changes marker cover every group.
- Docs: Admin guide, Releases and versions

v3.86.2 - Pitch allocation settings in tabs
- Changed: the Pitch allocation settings card in System settings is split into four tabs so it is no longer one long list: Club (name, welcome line, logo), Pictures (pitch map, safeguarding image and email), Ground (postcode, locations) and Messages (general message, parking message).
- Links from the Pitch allocation checklist open the right tab (#system/pitch/club, /pictures, /ground, /messages). One Save still saves every tab together, and the Unsaved changes marker covers all of them.
- Docs: Admin guide, Releases and versions

v3.86.1 - Pitch allocation settings in one group
- Changed: System settings now has one "Pitch allocation settings" card holding everything the allocation screens use: club name, welcome line, club logo, pitch map, safeguarding image and email, ground postcode, locations, general message and parking message. It replaces the separate Club and Ground cards (old #system/club and #system/ground links still open it).
- New: the pitch map can be uploaded, replaced or removed here (it is still on the fixtures page under Setup too).
- Fixed: choosing the logo, map or safeguarding image wrongly showed "Unsaved changes" even though the picture had already saved.
- Fixed: pressing Save on System settings now refreshes the public phone and TV data at once (the email, postcode and messages no longer wait for the cache).
- Changed, phone view: the pitch map is now its own Pitch map card (under the team's pitch details, above Safeguarding), instead of sitting inside the team card.
- Fixed, phone view: the page checks for changes quietly and only redraws when the allocations actually changed, and keeps its scroll position (it used to redraw itself every minute).
- Fixed, TV hold screen: the Welcome to the club heading and the Pitch and changing room allocations line were shown at 16px because the text fitting reset their size. They now show at about 62px and 42px.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.86.0 - Safeguarding image on the parents' phone view
- New: Admin > System settings > Ground > Safeguarding image. Upload a PNG or JPG (made smaller automatically, saved straight away) or remove it.
- New: the parents' phone view shows it in its own Safeguarding card directly under the team's pitch details card, only when there are allocations for the day. Tap to open it full screen, then pinch or double-tap to zoom.
- New: a Safeguarding email address setting beside the image (saved with the Save bar). It shows as a tap-to-email link in the same card, with or without an image; a value that is not a single valid address is dropped.
- New: /api/pitch/safe serves the image (public); uploading and removing need the fixtures or club PIN.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.85.4 - Clearer Add age group, phone pitch pills removed
- Changed, manage page: "+ Add age group" is now a "Next step" card with space above the calendar.
- Changed, phone view: the pitch name pills are removed; the pitch map button still shows when a map is uploaded.
- Docs: Pitch and changing room allocation, Releases and versions

v3.85.3 - Uploaded club logo: white background removed
- Reported (29-Nov-2026): a logo uploaded with a white background showed as white blocks inside the dark pill.
- Fixed: when a logo is chosen, white or near-white background connected to its edges is made transparent and the empty margins are trimmed, then it is saved as a PNG. White inside the crest is kept.
- Note: a logo that was already uploaded needs to be uploaded again to be cleaned.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.85.2 - Admin Pitch allocation page redesigned
- Changed: Admin > Pitch allocation now leads with two status tiles (today, next up), then an Addresses card with a big "Open the fixtures page" button, Copy address and Send instructions on WhatsApp.
- The TV screen and parents' phone addresses (with the QR code and a Download QR code button) sit in a collapsed section, as they are rarely needed.
- New: an "Is it ready?" checklist (fixtures PIN, pitches and changing rooms, postcode, general message, club logo, locations) with a Done / Not set label and a link to where each is set.
- New: /api/pitch/status (fixtures team or club PIN) feeds the tiles and checklist.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.85.1 - 0-0 draws now counted
- Reported (29-Nov-2026): the 1XV drew 0-0 with Nailsea & Backwell on 28-Nov. The RFU Match Centre showed the result (Full time) but the site kept showing Result awaited and the previous game as the last result.
- Cause: the RFU lists a game that has no result yet as 0-0, so the site treated every 0-0 as unplayed.
- Fixed: a 0-0 in the RFU results list is now accepted as a real draw once the game's day (UK) has gone. A game marked void or as a walkover is never counted, and a 0-0 on the day itself still reads as not played. This applies to the last result, the league table the site works out, Win Predictor and the head-to-head records.
- Not changed: a 0-0 that only appears in the fixtures list (not in the results list) still reads as Result awaited, because a postponed game can look the same there.
- Docs: How the data works, Releases and versions

v3.85.0 - Club logo for the Pitch and Changing Room screens
- Owner request (29-Nov-2026): the RFU crest is not good enough quality for the header, so the club can upload its own logo.
- New, Admin, System settings, Club: a Club logo upload (PNG or JPG, resized in the browser to fit; saved as soon as it is chosen, with a Remove button). The logo is stored in the settings store and served from /api/pitch/logo.
- Changed, TV screen and parents' phone view: the header shows the uploaded logo inside a dark, translucent pill. If no logo is uploaded, nothing is shown there and the title starts at the left edge. The TV waiting screen uses the logo too.
- Unchanged: the fixtures keep the RFU club crest beside each opposition crest, so the header logo and the fixture crest can be different.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.84.7 - Setup moved to the bottom of the fixtures team page
- Owner request (29-Nov-2026): Setup is used rarely, so it should not sit above the day being edited.
- Changed, fixtures team page: the Setup section (links, QR code, pitch map, saved days and tools) now sits near the bottom, above How to use this page. The date and age groups are the first things on the page.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.84.6 - Club name on the TV fixture column
- Owner request (29-Nov-2026): the TV screen fixture column should also say our own team name, not just the crest.
- Changed, TV screen: each fixture now reads crest, Ivybridge, v, opposition, crest (the club name with Rugby Club, RFC and similar endings left off). With more than four games the fixture column is wider and the crests smaller so both names stay readable.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.84.5 - Instructions on the fixtures team page
- Owner request (29-Nov-2026): a way to hand the page to a club volunteer with clear instructions, sent by WhatsApp.
- New, fixtures team page: a Need help? link under the title jumps to a How to use this page section at the bottom. It lists five plain steps and some good-to-know points.
- New: a Send these instructions on WhatsApp button opens WhatsApp with the same text and the link to the page already filled in. The PIN is not included; send it separately.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.84.4 - Several ground locations
- Owner request (29-Nov-2026): an additional Google Maps link, for example for an alternative pitch location, so the club can have several named locations.
- Changed, Admin, System settings, Ground: the single Ground map link is replaced by a Locations list. Up to five places, each with a Name, an optional Short description and a Google Maps link (or coordinates). Add a location, Move up and down and Remove buttons; each card says Shown or Hidden: needs a name and a link. The earlier single map link, if one was saved, shows as the first place (Main ground) until the list is saved. The postcode is now used for the weather only.
- Changed, phone view: a Where to find us card lists each shown place with its description and an Open map link, in the order set in Admin. With no places set, the previous Find us row (before the day) or small Ground location link (on the day) is used.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.84.3 - Exact ground location
- Reported (29-Nov-2026): the postcode only took the phone to a general area (the middle of the postcode, which in a rural area can be a mile or more away).
- New, Admin, System settings, Ground: an optional Ground map link. Paste a Google Maps share link for the ground or exact coordinates such as 50.3900,-3.9100. Only coordinates and https Google Maps links are accepted.
- Changed, phone view: the Ground location link and the Directions button use that link or those coordinates. When none is set they search for the club name and postcode together, which finds the club better than the bare postcode. The postcode is still used for the weather.
- Docs: Admin guide, Releases and versions

v3.84.2 - Admin: message boxes on a phone
- Fixed, Admin, System settings, Ground: the General message and Parking message boxes were narrow and white and the B, List and Link buttons were huge on a phone. The boxes are now full width in the Admin style (light version too), the buttons are small, the character count sits under each box and the preview is labelled.
- Docs: Admin guide, Releases and versions

v3.84.1 - Pitch allocation phone view: messages and ground link
- Owner request (29-Nov-2026): the ground details should show with the allocations too, and the messages should take line breaks and formatting.
- Changed, phone view: the club's general message and parking message show at all times, with or without allocations, each in its own card, and a small Ground location link (opens a map for the postcode) sits at the bottom. Before the day the big Directions button still shows with the Find us row.
- Changed, Admin, System settings, Ground: the changing room note is now the General message (1,000 characters, was 200) and the Parking message takes 500 (was 160). Both keep line breaks and allow **bold**, lines starting with - as bullets, and web addresses as links, with B, List and Link buttons, a character count and a live preview. Text already saved carries over. Angle brackets and other markup are removed, so messages cannot break the page.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.84.0 - Admin: System settings
- Owner request (29-Nov-2026): put the club-wide settings in one place, clearly sectioned, with notes and links wherever a feature depends on them.
- New, Admin: System settings (under Settings and help). Separate cards: Club (name, welcome line), Ground (postcode, changing room note, parking note), Sign-in (how long a PIN sign-in lasts), Match Centre (layout, Win Predictor, walkover colours, around the league strip), TV banner and footer, Counts and reporting, Seasonal theme. A jump bar at the top goes to each card. One Save at the bottom saves the whole page, as before.
- Moved: the settings above came from Screen settings, Privacy and counts, Club PIN and access and Pitch allocation. Those four menu entries are gone (Screen settings, Privacy and counts and Club PIN and access); the old addresses /admin#screens, #privacy and #access open the matching card. Nothing about how settings are saved or read has changed.
- New notes: Admin, Pitch allocation says which settings it needs and warns when the ground postcode is not set; the Usage page and the Win Predictor test page link to the matching card.
- Not moved: Site notices, TV rotation, Paired screens, Our teams, Data sources and Site status stay where they are.
- Docs: Admin guide, Pitch and changing room allocation, Releases and versions

v3.83.13 - Pitch allocation: Save now and a fuller phone holding page
- Owner request (28-Nov-2026): fewer settings-store writes, so changes are no longer saved one field at a time.
- Changed, fixtures team page: no autosave. Changes are held until Save now on the bottom bar is pressed; the bar says Unsaved changes until then and the browser warns before leaving with unsaved changes. Changing date, opening another day, Move and Preview save first.
- Changed, phone view when nothing is published for today: it shows the next day that has allocations (age groups, first kick-off), the weather for that day when it is within about two weeks (morning or afternoon by the first kick-off), the pitch map and pitch names, a changing room note, and a Find us row with a Directions button. Directions and the postcode are hidden on the day itself. The future-days list is not shown.
- New, Admin, Pitch and changing room allocation: Ground postcode, Changing room note and Parking note, saved with the club name and welcome line.
- Cloudflare: the weather reuses the existing 3 hour Open-Meteo lookup cache; no extra settings-store writes.
- Docs: Pitch and changing room allocation, Admin guide, Releases and versions

v3.83.12 - Pitch allocation: 2 minute edge cache
- Owner decision (28-Nov-2026): KV reads are cheap on the free plan, so the public list is cached at the edge for 2 minutes instead of 15 and changes show much sooner.
- Changed: edge cache 2 minutes (browser still 1 minute). The note in Admin and on the fixtures team page now says up to 2 minutes.
- Docs: Pitch and changing room allocation, Admin guide, Releases and versions

v3.83.11 - Pitch allocation: an hour between games on a pitch, collapsed entries, a New date button and a calendar of all days
- Owner report (28-Nov-2026): the same pitch could be used for two games 30 minutes apart (09:30 and 10:00).
- Changed: games on the same pitch must now be at least an hour apart. 09:30 and 10:00 on one pitch is a clash (09:30 and 10:30 is fine), including across the noon change. A pitch that is within the hour of another game is removed from the Pitch list for that row, and a clash is reported if it still happens.
- Changed, fixtures team page: entries that have been created are no longer open for editing. After a reload, or when you add another age group, each finished entry shows as one line with an Edit button; Edit opens just that one and a tick (Done) closes it again. A new entry opens ready to fill in.
- New, fixtures team page: picking a different date now switches to that day (it no longer drags the current entries onto the new date). A day that already has allocations opens for editing; a new date starts empty. There is a + New date button beside the date, and a calendar at the bottom (All allocations) marks every day that is set up with its number of games; tap any day to open it. If the day you are on has a problem to fix, the page asks you to fix it before opening another day. Move to another date (beside Delete this day) moves a day that was set up under the wrong date; the old date is left empty, and a date that already has allocations is refused.
- Fixed: the browser tab title of the fixtures team page showed [TEST] twice on the test site.
- Changed: when a team has three or more changing rooms they read 1, 2 & 3 (was 1 & 2 & 3), on the TV, the phone view, the fixtures team page and the season report.
- New, fixtures team page: a Shared changing room tick on each age group lets that team share a room another team already has (for example minis). Without the tick, a room is still used by one age group per session.
- New, fixtures team page: entries are sorted by age group (youngest first), with Sort by buttons to switch to kick-off time.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.10 - Pitch allocation: 15 minute edge cache
- Owner decision (28-Nov-2026): the allocations will not change on the day, so the public list is cached at the edge for 15 minutes to keep Cloudflare reads very low.
- Changed: the public list is cached for 15 minutes at the edge (1 minute in the browser). A change made on the fixtures team page can therefore take up to about 15 minutes to reach the TV screen and the parents' phones (the location that handled the save updates at once). An Admin note and the fixtures team page say so.
- Docs: Pitch and changing room allocation, Admin guide, Releases and versions

v3.83.9 - Pitch allocation: far fewer settings-store writes
- Owner question (28-Nov-2026): how do we know this does not use too many Cloudflare writes and calls? Checking found that every phone or TV page load wrote the usage count, which would not cope with a crowd on the free plan (1,000 writes a day).
- Fixed: visits are now added up in the edge cache and written out at most once every 5 minutes per location (the first visit of a day is written at once), so visitors cost almost no writes. Usage counts stay approximate and can run a few minutes behind.
- Fixed: a save now writes only what changed. Saving the same thing again (Preview, repeat saves) writes nothing; a real change is one write of the draft and one of the season record (was up to four). The games-published count is written only when it changes.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.8 - Pitch allocation: saves at once and in order, Preview works first time, phone list shows the teams
- Owner feedback (28-Nov-2026) after testing v3.83.6.
- Fixed, fixtures team page: a change is now saved the moment you make it (the short wait is gone) and saves go one at a time, in order, so an older save can never overwrite a newer one. The bar shows Saving... and then Saved and live with the time.
- Fixed: Preview needed two presses. The bar was being redrawn under your finger after a change, so the first press was lost. The bar now keeps its buttons, and Preview waits for any save in progress.
- Changed, phone view: the All games list shows the age group and the teams (Ivybridge v Tavistock) on the first line, then the pitch and kick-off below, instead of pitch v team.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.7 - Pitch allocation: every published day stays live for its own date
- Owner report (28-Nov-2026): only one day could be live at a time, so setting up next week replaced this week's screen.
- Fixed: each saved day is kept under its own date and the TV screen and phone view show today's day. You can set up next week (or several weeks) while today's allocations stay on screen, and clearing one day leaves the others alone.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.6 - Pitch allocation: changes go live by themselves, edge caching, TV link works on a phone
- Owner feedback (28-Nov-2026) after testing v3.83.5.
- Changed: there is no Publish button any more. Every change on the fixtures team page is saved and goes live straight away, so nobody has to remember to publish. The bar says Saved and live (or Saved, not live yet when a clash or a missing age group or kick-off needs fixing; the last good version stays on the screen until it is fixed). Emptying a day takes it off the screen. Preview stays as an optional look.
- Changed: the public list is cached at the edge for a minute (30 seconds in the browser) so a crowd scanning the QR code costs very little; saving clears the nearest copy at once, other locations catch up within the minute.
- Changed: the TV screen and phone view check for changes every minute (was 3 minutes).
- Fixed: the TV address on a phone no longer jumps to the phone view, so the TV screen can be viewed from a phone. The screen now re-fits after a rotation.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.5 - Pitch allocation: simpler publish, warnings, welcome heading, footer clear of the content
- Owner feedback (28-Nov-2026) after testing v3.83.4.
- Changed, fixtures team page: Publish is now on the bottom bar while editing (Preview is optional beside it) and can be used again at any time to amend. The 3 Publish step button is gone.
- Changed: a missing pitch or changing rooms is now only a warning (amber, listed in the checks) and no longer stops saving or publishing. Clashes, a missing age group or a missing kick-off still do.
- Changed, TV screen: the heading reads Welcome to the club name, with Pitch and changing room allocations under it. The waiting screen has the same heading.
- Fixed: the Powered by line no longer overlaps the content on iPads and other screens where the TV picture does not fill the window (more room left at the bottom). The TV address opened on a portrait phone now goes to the phone view.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.4 - PIN pages: number pad back
- Owner decision (28-Nov-2026): PINs stay numeric for ease of entry while proper sign-in is planned, so the PIN boxes open the number pad again (reverts the keyboard change in v3.83.3). Use a numeric DEV_PIN on the test site.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.3 - Pitch allocation: step buttons work, empty publish clears the screen, letters allowed in PINs
- Owner report (28-Nov-2026) after testing v3.83.2.
- Fixed, fixtures team page: the green 1 Edit / 2 Preview / 3 Publish buttons at the top now work, so you can jump back to edit from the preview.
- Fixed: if every age group is deleted for a day that is already published, Publish now clears it, so the TV screen and the parents' phone view go back to waiting for allocations (the preview already showed this). It also removes that day from the season record. A warning shows before you publish.
- Fixed, PIN pages: the PIN box no longer forces the number keypad, so letters can be typed in an alphanumeric DEV_PIN, CLUB_PIN or FIXTURES_PIN. (The test site itself sits behind DEV_PIN, which is why the parents' link asks for a PIN on DEV; the live site does not.)
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.2 - Pitch allocation: footer line sits below the content
- Owner report (28-Nov-2026): on the phone view the Powered by line sat on top of the bottom of the age group card.
- Changed: on the parents' phone view and the fixtures team page the Powered by / version line now follows the content at the foot of the page instead of floating over it.
- Docs: Pitch and changing room allocation, Releases and versions

v3.83.1 - Pitch allocation: delete list items, one entry per club, A-Z pitches, team names on the phone card
- Owner feedback (28-Nov-2026) after testing v3.83.0.
- Changed, Edit the lists: the On/off tick is gone; each item has a Delete button (tap twice to confirm). Days already published and the season record keep the names they had.
- Changed, opposition search: only one entry per club is shown (Kingsbridge, Kingsbridge U14, Kingsbridge RFC U16W and similar collapse to Kingsbridge), A to Z, using the club's main crest.
- Changed: pitches are always in alphabetical order, in the drop-down and the list editor.
- Changed, phone view: the changing room boxes show the team name (Ivybridge and the opposition) instead of Home and Away, unless the opposition is not known.
- Docs: Pitch and changing room allocation, Admin guide, What's new, Releases and versions

v3.83.0 - Pitch allocation: approved TV look, table editing, previews, season record, usage and an Admin section of its own
- Owner feedback (28-Nov-2026) after testing v3.82.0.
- Changed, TV screen: rebuilt to the approved mockup: green textured background, italic title, cream date banner, QR code top right, and a grid with separate Home and Away changing room columns (two matching grids when there are more than six games). The holding screen uses the same style with the message panel. Text still never wraps or is cut off; it shrinks to fit and each column shrinks together.
- Changed, fixtures team page: the editing view is now a table (Age, Fixture, Pitch, Home, Away, KO) that becomes one card per age group on a phone. A changing room used by either side of any game in the session, or by the other side of the same game, is greyed out and cannot be ticked (the team that has it shows in small text). An age group or pitch already used (pitch at the same kick-off time) is removed from the drop-down instead of showing a label. Edit the lists is now a visible button above the table (pitches, age groups, rooms and kick-off times are all editable).
- New: adding an age group collapses the finished ones above to a single line (tap Edit to open one again). A summary under the table lists the age groups set up so far, by session.
- New: Step 2 Preview now shows the real TV screen and the phone view, drawn from the saved draft, with a Morning/Afternoon switch. Under it every game is listed with an Edit button that takes you straight back to that game (the others stay collapsed), so a mistake spotted in the preview can be fixed in one step.
- New: Delete this day (asks to confirm) clears the draft, takes the day off the screen and phones and removes it from the season record.
- New, season record: every day you publish is now kept (names as they were that day, up to 150 days; publishing a date again replaces it). Setup lists the saved days with Load (as a draft) and Delete, and Download season report (CSV) gives one row per game: date, session, age group, pitch, Home and Away rooms, kick-off, opposition.
- New, Admin, Pitch allocation (own section): addresses, club name, welcome line and a Usage by day table (phone visits, visits via the QR code, TV screen loads, and the games published, for each day). Counts are approximate, hold no visitor details and skip robots and previews. The QR code now carries a small source marker so visits through it can be counted.
- Changed: the phone view says "Please select your age group from the options below." The club name and welcome line moved out of Club PIN and access.
- Docs: Pitch and changing room allocation, Admin guide, What's new, Releases and versions

v3.82.0 - Pitch and Changing Room allocation (new stand-alone screen, phone view and fixtures team page)
- Owner request (28-Nov-2026): the Sunday-morning minis and juniors guideline slide (age group, pitch, changing rooms, kick-off) is rebuilt by hand every week. The chairman wanted a single screen the fixtures team fills in, shown on a TV only at the right times.
- New, TV screen: /pitch-and-changing-room-allocation. It is never part of the TV rotation; add it as its own address in the signage system. It shows the club badge, PITCH & CHANGING ROOMS, the session (Morning before 12:00, Afternoon from 12:00, switched automatically by UK time when both exist), the date, a QR code top right, and a table of age group, fixture (club crest v opposition crest and name), pitch, changing room (Home and Away) and kick-off, youngest age group first. More than six games moves to two columns with matching columns and row heights. Text never wraps or is cut off: it shrinks to fit, and every row of a column shrinks together. The page refreshes every 3 minutes.
- New, holding screen: shown when nothing is published or the published date is not today. It shows TODAY and the date and a centred QR code. On a Sunday it reads "KICK-OFF PREP IN PROGRESS" with the coffee and bacon roll line; on any other day it says the allocations will be available soon and to check back later or use the QR code, and never mentions the kitchen.
- New, parents' phone view: /pitch-and-changing-room-allocation/phone (the QR code opens it, no PIN). Welcome to the club name (set in Admin), Morning and Afternoon, age group buttons, a card for the chosen team with both crests, pitch, kick-off and Home and Away changing rooms, the pitch map (tap to open full screen, then pinch, double-tap, + and -, Close) and a list of every game. Before the day it says the allocations will appear when available.
- New, fixtures team page: /pitch-and-changing-room-allocation/manage, built for a phone or iPad. Three steps: 1 Edit, 2 Preview, 3 Publish. Publish stays locked until the Preview checks pass. Pick the date from the club-style calendar, switch between Morning and Afternoon, and add a card per age group with drop-downs for age group, pitch and kick-off, ticks for Home and Away changing rooms, and a search for the opposition club that shows its crest. The draft saves as you go. Setup holds the screen link, the phone link with a QR code, the pitch map upload (PNG or JPG, resized in the browser), Copy last week and a lists editor (rename, reorder, switch off, add; nothing is deleted so earlier allocations still read correctly).
- Rules: an age group can be used once per session; a changing room once per session (Home and Away together); a pitch once at any kick-off time. Morning and afternoon sessions can reuse them. Items already taken are greyed out and name the team that has them.
- Crests come from the RFU data by club name. The search shows one entry per club (the plain name without II, U16, 1XV and so on, or the nearest to it), so for example the Newton Abbot teams share one crest. A club with no crest shows its initials.
- Sign-in: the fixtures team uses a new FIXTURES_PIN variable (Cloudflare Pages settings), separate from the club PIN. The club PIN also works. The screen and phone view are public.
- Admin, Club PIN and access: new Club name (shown as Welcome to ...) and optional Welcome line.
- Not changed: the TV rotation, Match Centre, anything already stored.
- Docs: Pitch and changing room allocation, Setup and deployment, What's new, Releases and versions

v3.81.5 - TV rotation: dots and progress line are separate switches; Admin date selectors restyled
- Owner request (28-Nov-2026): sometimes the dots are wanted without the progress line.
- Changed: Admin, TV rotation now has Show the page name, Show dots and Show a progress line, each its own switch (off by default). A screen that already had the old Show dots and a progress line switch on keeps showing both until you change it.
- Changed: Admin, Screen settings, Seasonal theme: the Starts and Ends day and month selectors are dark, rounded boxes in the Admin style (light version too), side by side with an arrow, and a line underneath reads, for example, "Runs 10 Dec to 2 Jan every year (24 days)". The dates and how they are saved are unchanged.
- Docs: Admin guide, Releases and versions

v3.81.4 - Snowflake theme: TV footer sits fully on the snow; Match day shirt numbers in a pill; bigger single cancellation notice
- Owner report (28-Nov-2026): on the TV the "Powered by The Stats Board" line was only partly over the snow bank, so part of the dark text sat on the dark background.
- Fix: on TV screens the snow bank is taller and flatter, so the whole footer line sits on it. Phones and the Home page are unchanged.
- Changed: when only one team has a cancelled game, its red notice in the Match Centre title bar is bigger (larger text and padding, still centred and not full width).
- Changed: owner feedback (28-Nov-2026) that the shirt numbers from v3.81.3 were still hard to see on the TV, so Match day now shows each number in a large, bold pill in the team colour (black or white text by real contrast) instead of on a shirt shape.
- Docs: Releases and versions

v3.81.3 - Logo and tile changes show within a minute; wintry Snowflake theme; Screen settings regrouped; better logo tile detection; clearer shirt numbers; centred single cancellation
- Owner report (28-Nov-2026): a sponsor logo's tile was changed to Light but the Match day TV page kept showing the dark tile.
- Cause: the Match day page is kept at the edge for up to 30 minutes once the team sheet is found, and a sponsor change did not clear it.
- Fix: changing a logo's tile, uploading or replacing a logo, or removing one now clears the screens' built pages straight away, the same way Refresh scores now does, so the change shows within about a minute. It costs one extra settings-store write per logo change (daily limit 1,000).
- Changed: Admin, Screen settings is regrouped into three cards: Match Centre (layout, Win Predictor, Walkover colours, Around the league strip), TV banner and footer (weather, Last checked, Powered by) and Seasonal theme (Status line, When it runs, Where it shows), with a box pointing to TV rotation, Site notices and Paired screens. Same switches and wording, nothing moves page.
- New: Snowflake theme is more wintry. Flakes come in mixed shapes, sizes and softness; faint stars twinkle; a thin drift of snow lies along the bottom (all behind the page content, so nothing covers text); the TV footer text turns dark over the snow; the Stats Board logo turns icy blue with a snowflake in place of the gold ball. The Home page also gets a winter scene along the bottom (hills, fir trees, rugby posts and a frozen pond with skaters; hidden on short screens), with flakes kept to the outer edges so the text stays clear. Background colours, layout and text sizes are unchanged.
- Changed: when a single team is cancelled, its notice in the Match Centre title bar is centred on the screen.
- Changed: Match day shirt numbers sit in a large, bold pill in the team colour, with black or white text by real contrast, so they read on a 1080p TV.
- Fix: the logo tile check no longer fails on stored logos with rounded transparent corners (it now ignores transparent corner pixels and samples a little inside the corner), so a white-background logo is worked out as As supplied instead of a dark tile. Existing logos keep their saved tile; change it in Admin if needed.
- Docs: Admin guide, Releases and versions

v3.81.2 - Snowflake theme: original background, more and varied snowflakes, a little faster
- Owner request (28-Nov-2026): keep the normal dark background (the blue was not asked for), more snowflakes in mixed sizes, and a faster fall.
- Changed: the theme now adds only the falling snow. Colours, background and text stay exactly as normal. 24 snowflakes on the TV and 16 on phones, in a mix of sizes (small ones fainter and slower, big ones bolder and quicker). The fall is about 40% faster (12 to 18 seconds across the screen).
- Docs: Admin guide, Releases and versions

v3.81.1 - Snowflake theme: blue bar and greeting removed
- Owner report (28-Nov-2026): the blue bar across the top was not asked for.
- Removed: the thin icy bar along the top edge. The Happy Christmas greeting is removed too (not requested).
- Docs: Releases and versions

v3.81.0 - Seasonal theme: Snowflake (Auto 10 Dec - 2 Jan)
- Owner request (scheduled reminder, 28-Nov-2026): a Christmas look for the TV, phones/iPads and the Home page.
- New: Admin > Seasonal theme. Auto by dates (default 10 Dec to 2 Jan, last day included, repeats every year), On, or Off. The dates are set in Admin. Separate switches for TV, phones/iPads and the Home page, and for falling snow on the TV (default off, still snowflakes only).
- Look: slow falling snowflakes over the normal background. Team colours on the Match Centre panels are unchanged. Light theme pages (theme=light) are left alone. Snow stops when the device asks for reduced motion.
- No extra subrequests or KV reads (uses the settings already loaded); a few lines of CSS and no extra scripts.
- Testing on DEV before December: add &today=2026-12-15 to any DEV address, or set the theme to On in Admin.
- Docs: Admin guide, Releases and versions

v3.80.1 - Match Centre: Last result shows a walkover
- Owner report (28-Nov-2026): after a walkover win the Match Centre still showed the game before, with its score.
- Fixed: Last result now shows the newest game even when it was a walkover: Win (or Loss) with W/O in place of a score, and "Walkover" beside the opponent. On phones the awarded side shows W/O.
- Also: a cup walkover is no longer skipped when working out the last cup result.
- Docs: What's new

v3.80.0 - Match Centre: cancellation notices in the title bar; crest tile no longer looks bigger
- Owner request (27-Nov-2026): a cancellation notice pushed that team's panel down so crests, names and dates no longer lined up.
- Changed: on a wide Match Centre (TV), games called off now show in the title bar. One or two teams: a red notice each with the team, the game and the reason. Three or more: one short line each, without the reason. The panels stay identical and level. Phones still show the notice inside the panel.
- Fixed: the tile behind a crest that blends in (v3.79.x) made that crest look bigger than the others. The tile is now smaller and the crest sits inside it, so it takes up the same space as the others.
- Docs: What's new

v3.79.1 - Match Centre: crest tile catches pale gold on gold
- Owner report (27-Nov-2026): v3.79.0 made no difference to the Plympton Victoria crest on the gold panel.
- Fixed: the check for a crest that blends in was too strict (the crest's gold sits a little lighter than the panel gold). It now counts anything reasonably close to the panel colour and looks at a larger copy of the picture.
- Docs: What's new

v3.79.0 - Match Centre: tile behind a crest that blends in
- Owner report (27-Nov-2026): some opposition crests (for example a cream and gold crest on a gold panel) blend into the panel colour.
- Added: the large crest in the Next game area is checked against the panel colour in the browser. Only when it is too close, it gets a white or near-black rounded tile (whichever suits the crest). Crests that already stand out are left as they were.
- Changed: Match Centre crests now load through the site's own cached crest copy, which is what lets the check read the picture.
- Not changed: Match day page (its crest already sits on a white disc), TV rotation, anything stored.
- Docs: What's new

v3.78.2 - Players tab: Current chip
- Owner question (27-Nov-2026): there was no way to list all the current players together.
- Added: a Current chip (between Sponsored and Not current) listing every current player, sponsored or not. Its number matches the "N of M current players" line above the chips.
- Docs: What's new

v3.78.1 - Club sponsors: rename from the open row
- Owner report (27-Nov-2026): the open club sponsor row did not allow the name to be edited.
- Added: a Name box and a Save name button at the top of the open row. The name changes everywhere, since it is the same sponsor.
- Docs: What's new

v3.78.0 - Club sponsors: slimmer rows with the logo built in
- Owner request (27-Nov-2026): the Club sponsors section took too much space, and a new club sponsor meant scrolling down to the list to add its logo.
- Changed: each club sponsor is one slim row (logo, name, tag, a one-line preview of its description). Edit opens it, Close shuts it, and only one is open at a time.
- Added: an open row holds the description box and the full logo controls, the same as the sponsor's own panel: the dark and light previews, Looks best on (Dark tile, Light tile, As supplied), Replace logo, Remove logo and Keep the empty margins.
- Changed: adding a new club sponsor (or one from the list) opens its row straight away, ready for Upload logo.
- Docs: What's new

v3.77.2 - Add a brand-new club sponsor
- Owner report (27-Nov-2026): the Club sponsors section could only pick sponsors already in the list.
- Added: a New club sponsor name box and an Add new club sponsor button in the Club sponsors section. It creates the sponsor and puts it in the section in one go; add its logo from its own panel further down.
- Docs: What's new

v3.77.1 - Fix: adding a logo to a sponsor
- Owner report (27-Nov-2026): adding a logo did not work on the Players and sponsors page.
- Fixed: after choosing a logo file the page lost track of which sponsor it was for, so no preview or Save logo button appeared. This had been the case since the v3.73.0 hub refresh. It now works, and a test covers uploading a logo.
- Added: an Add to Club sponsors (or Remove from Club sponsors) button in each sponsor's own panel, as well as the picker in the Club sponsors section.
- Docs: What's new

v3.77.0 - Club sponsors and sponsor descriptions
- Owner request (27-Nov-2026): record the sponsors that back the club itself, and a short description for each sponsor, ready for a sponsor showcase later. Data only: no TV or public page changes.
- Added: a Club sponsors section at the top of the Sponsors tab. You add sponsors to it from your existing list and take them out again; taking one out leaves the sponsor and its players alone. It has no way to add or change players. A sponsor can be in it and still have players (KPT Timber, say).
- Added: a description box (up to 300 characters, saved when you leave the box) for every sponsor, in the club section and in the sponsor's own panel. A player's panel shows their sponsors' descriptions, read-only.
- Added: a Club sponsor tag against those sponsors in the list and cards. The No players filter no longer flags a club sponsor.
- Added: the sponsors backup file carries the descriptions and the Club sponsors ticks, so loading a backup on DEV or PROD brings them across.
- Docs: What's new

v3.76.3 - Games called off: Admin page buttons styled
- Owner report (27-Nov-2026): the buttons on the Games called off page looked like plain browser buttons.
- Fixed: Mark this game as off (green) and Remove (red outline) now match the Admin centre, light and dark.
- Docs: What's new

v3.76.2 - Games called off: the red notice is on the Match Centre only
- Owner request (27-Nov-2026): the cancellation should only appear on the Match Centre, and on the Fixtures table page just the word Cancelled (or Postponed) against the fixture, not a red header.
- Changed: the red banner on the Next game page and the Fixtures board is gone. The Match Centre team panel keeps its red strip. The Fixtures board still lists the game in date order marked Cancelled or Postponed, and every page still moves on to the following game.
- Docs: What's new

v3.76.1 - Games called off: fix for saved pages from the first v3.76.0 build
- Owner report (27-Nov-2026, DEV screenshot): the cancelled game was still missing from the Fixtures board after the fix, although the banner and the following next game were right.
- Cause: the first and second v3.76.0 builds had the same version number, and saved copies of pages and team summaries are keyed by version, so the board kept the copy made before the fix.
- Fixed: new version number (a new build always starts fresh copies). To force it on an older build: Admin, Overview, Refresh scores now, or press Remove and mark the game again.
- Rule for later: a fix to a build that is already on DEV gets a new version number.
- Docs: What's new

v3.76.0 - Games called off
- Owner request (27-Nov-2026): the Vandals' game was cancelled but the RFU feed still listed it. Wanted a way to mark a game as off by hand.
- New: Admin page /games-off (club PIN), under Club set-up. Choose a team, choose one of its upcoming games (read from the RFU feed), choose Cancelled or Postponed, add an optional note, press Mark this game as off. Marked games are listed with a Remove button.
- Effect: the marked game stays in the fixtures list in its place, shown as Cancelled (or Postponed) with the note, but is treated as not being played (the RFU's own void sign, time V; the stored RFU copy is left alone), so every page moves on to the team's following game: Match Centre, Next game, Fixtures board, Match day, Win Predictor and the calendar. The Match Centre team panel, the Next game page and the Fixtures board also show a red CANCELLED (or POSTPONED) notice with the date, opponent and note.
- Clears itself: a mark ends the day after the game date. Remove brings the game back at once. Marking or removing refreshes the scores clock (as Refresh scores now does) so cached pages catch up within about a minute.
- Stored in Cloudflare KV under games-off (up to 40 marks). No extra RFU requests are used when no game is marked; the Admin list reads the team's fixtures once (cached).
- Not changed: the Match Centre "board" layout (a row per team) and the standard team page do not show the notice yet; the game is still skipped there.
- Tests: new t_v3760 (page and API behind the PIN, list of games, mark, refused cases, next game moves on, notice on Next game, Fixtures board and Match Centre, none on the league table, postponed wording, remove, expiry).
- Docs: What's new

v3.75.0 - Sponsor a player who is not current; sponsors TV tiles keep names on one line
- Owner request (26-Nov-2026): the Players tab only showed players ticked as current, so a player who was not marked current could not be given a sponsor. Wanted without bringing the old page back.
- Changed: Players (and Sponsors) now list every team's whole RFU squad, including players who are not current, with a new Not current chip. Giving a sponsor to a player who is not current makes them current (the Current tick can still be undone). The sponsor panel's Add a player box lists the whole squad, with "not current" marked.
- Changed: sponsors TV page. A player name never wraps; its size is worked out from the longest name so it fits the tile on one line. The logo keeps its share of the tile (it no longer shrinks as names are added). The page also measures the names in the browser and shrinks any that would be cut off, so a wide font on the TV cannot clip them.
- Request limit: each team's RFU squad is read once (cached) when the page loads, one RFU request per team.
- Docs: TV rotation (one rotating link), What's new

v3.73.0 - Players and sponsors hub refresh
- Owner request (26-Nov-2026): the hub still sent you to other pages for backup and logos and the Admin tab did not work; wanted one page where sponsor admin, player admin, import/export and logo stats are all done (mock-up approved, no warning strip).
- Change: /sponsor-players is now three self-contained tabs. Players: add a player (name, team, optional RFU number, optional sponsor), remove from the club list, edit the name we use, Current tick, other RFU numbers, up to two sponsors, bulk give. Sponsors: filters All / No players / No logo, add, paste a list, rename, remove (asks again if players use it), logo upload, remove and tile colour, add or remove players incl. a new player, export one sponsor. Admin: season set-up (find players, clear ticks, copy), backup download and load with days since the last download, logos stats, logos file download and load, CSV exports.
- Server: new addplayer and removeplayer actions on /api/sponsor-players; /api/sponsors returns lastBackup. A player added without an RFU number gets a club-only number and does not show on Match day.
- Unchanged: backup file format, stored data, and the old /sponsors and /sponsor-list pages.
- Docs: What's new

v3.72.0 - Past meetings
- Owner request (26-Nov-2026): a one-off question (have Ivybridge 1XV ever played Nailsea & Backwell, and what was the score) that Match Stats cannot answer because it only looks at the next game and the last 5 seasons.
- Change: new Admin page /past-meetings (club PIN), under Club set-up. Choose one of our teams, search for the opponent (the RFU team search), choose the right team from the list and press Look up. The page asks for one season at a time, from the current season backwards, and stops after three seasons in a row in which the RFU feed holds no games for our team (at most 40 seasons). It lists every meeting it finds, newest first, with date, season, competition, who was at home, the score and a win, draw or loss from our side (cup games count, walkovers and void games are shown as such), a summary (meetings, won, lost, drawn, points for and against) and a note saying the earliest season the feed has games for our team and which seasons could not be read. The opponent is matched by RFU ID or by name, as Match Stats does.
- Not covered: anything the RFU never recorded (old friendlies, seasons before the feed starts). The page says so, so no meetings found is not read as never played.
- Request limit: one outside request per season (the RFU results feed, kept for a day for finished seasons), one per page call, so a visit never nears the 50 limit. Nothing is saved.
- Docs: What's new

v3.71.0 - Players and sponsors: one hub
- Owner request (26-Nov-2026): the players and sponsors screens felt disconnected; wanted a logical way to move between players and sponsors and amend each, and still to choose players by team (mock-up approved).
- Change: /sponsor-players is now the Players and sponsors hub with three tabs. Players (default): every current player once across all teams with a team picker, Needs a sponsor first, a panel beside the list where you add or take off up to two sponsors, set the name we use, the Current tick and other RFU numbers; tick several players and give them one sponsor in one go; the spreadsheet download follows the chosen team. Sponsors: each sponsor with its players, add or take off players (the Add a player list follows the chosen team), rename, remove (refused while players use it), add a new sponsor. A sponsor chip on a player opens that sponsor and a player chip on a sponsor opens that player, with a Back button. Admin: Season set-up (Find this season's players, Clear ticks, Copy from last season) and links to Back up, restore and Move logos. The older addresses (#check, #list, #setup) still open the matching tab.
- The Sponsors page (/sponsors) is now called Logos and backup in the tab bar; logos, tile colours and backup are unchanged. No change to stored data or the backup file.
- Request limit: no change (the same single season read per page load; each save is one request, ticked players are saved one request per team).
- Docs: What's new

v3.70.0 - Player names and sponsors: simpler page
- Owner request (25-Nov-2026): the page was busy and confusing; show less depending on what you are doing (mock-ups A, B and C approved).
- Change: four tabs. Check (the default): every current player once across all teams, Needs a sponsor first, with Add sponsor or Change on the spot (a small box with the sponsor and an optional second), a search and the spreadsheet download. Edit a team: team and season, then one tidy line per player (name, sponsor or Needs a sponsor, Edit); the Current tick, Name we use, other RFU numbers (under More) and the last-played details are inside Edit, and while one player is open the others step back. Sponsors: the existing page. Season set-up: Find this season's players and Copy. The three totals boxes and the key are gone (the filter buttons carry the counts and colours). The intro now says up to two sponsors per player.
- Request limit: no change.
- Docs: What's new

v3.69.1 - All-teams sponsored list: download as spreadsheet
- Owner request (25-Nov-2026): make the list exportable.
- Change: when the all-teams list is open there is a Download as spreadsheet (CSV) button. One row per player: Player, RFU number, Teams, Sponsor 1, Sponsor 2, Status (Sponsored or Available to sponsor). Built in the browser from the list on screen, opens in Excel. Under-18 teams show no names, as on screen.
- Request limit: no change (no new request).
- Docs: What's new

v3.69.0 - All sponsored players across every team
- Owner request (25-Nov-2026): see every player with a sponsor, with no duplicate for a player who has played for several teams, to check everyone who should be sponsored is.
- Change: Player names and sponsors has a button, Show all sponsored players, every team. It lists each sponsored player once (matched by RFU number, including other numbers saved for them) with their sponsor or sponsors and the teams they are on, then the current players with no sponsor. Under-18 teams show no names. Read only; it reads the one saved season record, nothing new is stored.
- Request limit: no change (one season record read, as the page already does).
- Docs: What's new

v3.68.0 - A player can have two sponsors
- Owner request (25-Nov-2026): one player has two sponsors. Two is the most needed; Available to sponsor only when a player has none.
- Change: each player can have a second sponsor (Player names and sponsors, Edit, Second sponsor, optional). Both names show on the Match day rows ("A + B"), on the Match Centre list and the Sponsors page lists, and both logos go on the Match day sponsor panel (each business still once). A player counts once in the totals. From the Sponsors page, Add selected puts the sponsor second when the player already has one (a player with two is left as they are and the message says so), and Remove takes off only that sponsor. Copying from another season keeps both. Players with one sponsor are unchanged.
- Request limit: no change (the second sponsor is one more small field in the same record).
- Docs: What's new

v3.67.5 - Match Stats TV page: footer no longer overlaps
- Owner report (25-Nov-2026, iPad): the Last updated line overlaps the Powered by line on the Match Stats page too.
- Cause: the same too-small bottom margin (24 pixels) as the Match day page, on the Match Stats page and its head to head layout.
- Fix: both now keep about 46 pixels at the foot; the page's fitting step shrinks the content slightly to make room.
- Request limit: no change.
- Docs: What's new

v3.67.4 - Match day TV page: names no longer clipped
- Owner report (25-Nov-2026): names are cut off at the bottom, for example the g in Vermigle.
- Cause: the name sits in a box that hides anything outside it (so long names end in an ellipsis), and that box was exactly one tight line tall, so the tails of g, y and p fell outside it.
- Fix: the name and sponsor boxes are taller (line height 1.4) so the tails show. Long names still end in an ellipsis rather than wrapping.
- Request limit: no change.
- Docs: What's new

v3.67.3 - Sponsor logos: light tile is pure white
- Owner report (25-Nov-2026): the white of the background is not the same as the white of the logos.
- Cause: the light tile was an off-white (#f4f6f5) while most logos are saved on a pure white background, so each logo showed as a slightly brighter box.
- Fix: the light tile is pure white, on the Match day panel and in the Admin previews and thumbnails. Logos on other backgrounds are unchanged (they use the dark tile or their own colour).
- Request limit: no change.
- Docs: What's new

v3.67.2 - Match day TV page: footer no longer overlaps
- Owner report (25-Nov-2026, iPad): the Last updated line overlapped the Powered by line at the foot.
- Cause: the page's bottom margin was the standard 24 pixels, which is less than the height of the fixed Powered by line plus the Last updated line.
- Fix: the Match day page keeps a larger bottom margin (about 46 pixels) so the two lines sit apart; the page still shrinks its text to fit.
- Request limit: no change.
- Docs: What's new

v3.67.1 - Match day TV page: sponsor tiles fill the panel
- Owner report (25-Nov-2026, iPad): the logos did not expand to fill the gap on the right.
- Cause: the tiles shared a class name with the Match Stats bars, whose style fixed their height at a thin strip (and pushed light tiles' contents to one side). The test page did not load that style, so it was missed.
- Fix: the tiles have their own class name. They share the panel's full height in equal rows (at least three rows deep, so two or three logos do not become huge tiles). The test now loads the shared style too.
- Request limit: no change.
- Docs: What's new

v3.67.0 - Match day TV page: sponsor panel on the right, Replacements block, stats along the bottom
- Owner request (25-Nov-2026): put all the logos on the right-hand side, consolidate the old right-hand panel across the bottom, centre it with the home team on the left and the away team on the right, handle many logos, and make sure the substitutes do not look like an afterthought (a sponsor of several players shows once).
- Change: the sponsor logos are one static panel on the right: 2 columns up to 6 sponsors, 3 up to 15, 4 up to 24, 5 beyond, every tile the same size, light and dark alternating. It holds the sponsors of the starters first, then of the replacements, each business once. The substitutes are now a Replacements block under the fifteen, in the same row style (shirt, name, sponsor or Available to sponsor), instead of a line of names. League stats, recent form and head to head are one strip across the bottom, home team left-aligned and away team right-aligned. With no logos at all the line-up takes the full width. The page still shrinks its text to fit.
- Request limit: no change (same logo files, fetched once per screen then kept by the browser).
- Docs: What's new

v3.66.2 - Match day sponsor bar: logos look the same size
- Owner report (25-Nov-2026): the logos are all different sizes.
- Cause: logos that bring their own background had no tile, so they showed at their own (shorter) shape beside the full-size dark and light tiles.
- Change: every logo now sits on a tile of the same size. For a logo with its own background the tile takes that colour (saved with the logo; for logos saved earlier it is worked out when the sponsor is first opened in Admin, until then they sit on a light tile).
- Request limit: no change (the colour is saved with the logo's existing record).
- Docs: What's new

v3.66.1 - Match day TV page: right-hand panel fits above the sponsor bar
- Owner report (25-Nov-2026): the lighter text in the right-hand panel was hard to read. Found while checking: with a two-row bar the substitutes box overlapped the bar because the page's fitting script only looked at whole-page overflow.
- Change: the fitting script also checks the right-hand column and shrinks the text a step at a time until it fits. The panel text is full colour throughout.
- Request limit: no change.
- Docs: What's new

v3.66.0 - Match day TV page: sponsor bar without scrolling, quieter right side
- Owner request (25-Nov-2026): the bar should show every logo (the sponsors differ by team and a scroll cannot promise that within a page's seconds); and the right-hand panel was getting busy, so quieter and shrinking to fit; light and dark tiles should alternate or group.
- Change: the bar no longer scrolls. Up to 8 sponsors sit in one row, more in two rows. Dark and light tiles alternate (as-supplied logos fill whichever pool is shorter); with two rows an odd number across keeps the alternation down the columns too. Grouping the tiles by colour instead is a one-line change if preferred. The right-hand panel (league figures, recent form, head to head, substitutes) has slightly smaller type and no filled boxes, and is only as tall as its content. All its text stays in the full text colour (no pale grey) so it reads from across a room.
- Request limit: no change (one request per logo per screen, then kept by the browser).
- Docs: What's new, Admin guide

v3.65.0 - Match day TV page: sponsor logo bar
- Owner request (25-Nov-2026): not logos beside the player names (too fussy) but a scrolling bar along the bottom with the logos of the sponsors of the players listed as playing; no separate time setting, it follows the page's own Stop showing at time.
- Change: a bar labelled Our player sponsors scrolls slowly along the bottom of the Match day TV page, one tile per sponsor of a starter on the sheet (each once, on its dark, light or as-supplied tile). Under-18 players show no sponsor and so no logo. A sponsor with no logo is left out; with nothing to show there is no bar. A logo that fails to load drops out. The page already shrinks to fit the screen, so the rows get a little smaller to make room.
- Request limit: each logo is one request per screen, then kept by the browser for a year; the scrolling is done by the screen. No extra settings reads or writes.
- Docs: What's new, Admin guide

v3.64.0 - Sponsors page: total size of all logos
- Owner request (23-Nov-2026): see the total size of the logos, to watch Cloudflare usage. Cloudflare's own storage figure read 0 for every day (raw reply seen), so it is replaced.
- Change: a line under the Sponsors summary reads "N logos, X MB in total, largest Y KB". Each logo's size in bytes is now recorded when it is saved. Logos saved earlier have no size: a Check logo sizes button reads them once (at most 40 reads a press, then one settings write) and fills it in. The Stored data bar on the Usage page is removed.
- Request limit: no ongoing cost. A press of Check logo sizes is up to 40 reads and 1 write, once.
- Docs: What's new

v3.63.1 - Usage page: stored data showed 0
- Owner report (23-Nov-2026): the Stored data bar read 0 KB and 0 items for both stores.
- Cause (likely): Cloudflare returned a row for today that had not been counted yet, and the page used the newest day whatever it held.
- Change: each store uses its newest day that has data, falling back to 0 only if every day reads 0. If it still shows 0, the raw reply under "Show what Cloudflare returned" says why.
- Request limit: no change.
- Docs: What's new

v3.63.0 - Usage page: stored data in the Cloudflare limits card
- Owner request (23-Nov-2026): see the total size of the data held in Cloudflare, mainly to watch what logos add.
- Change: the Cloudflare limits card has a Stored data bar (total size against the 1 GB free allowance) and a table per store with size and number of items. It is Cloudflare's own figure for everything in the settings stores, sponsor logos included (logos cannot be separated out). Cloudflare updates it about once a day. If Cloudflare refuses the question the card says so and the rest still works.
- Request limit: one more question to Cloudflare's analytics whenever the card loads (kept in memory for 5 minutes as before); no extra settings reads or writes.
- Docs: What's new

v3.62.0 - Sponsors page: small logo in each list row
- Owner request (23-Nov-2026): show the logos in the sponsor list so a missing one is easy to see.
- Change: each row starts with a small tile holding the logo (on its chosen dark, light or as-supplied tile), or an empty dashed box if the sponsor has no logo. This reverses v3.60.3, at your choice: the images now load with the list (lazily, so only those scrolled into view).
- Request limit: one extra request per logo shown, once, then kept by the browser for a year (logos are versioned); no extra settings reads or writes. Each is a Functions request against the 100k a day, a one-off for each logo per device.
- Docs: What's new, Admin guide

v3.61.2 - Match day TV page: logos taken out
- Owner request (23-Nov-2026): logos on the Match day TV page were not asked for. Sponsor names show as text again.
- Change: the Match day page and its data no longer carry logos. Logos and the tile choice stay in Admin (Sponsors page) for later.
- Request limit: no change (fewer image requests than v3.61.1).
- Docs: What's new, Admin guide

v3.61.1 - Sponsors page: logo tile buttons line up on a phone
- Owner request (23-Nov-2026): the Dark tile, Light tile and As supplied buttons wrapped untidily on a phone.
- Change: "Looks best on" is a line of its own with the three buttons in one even row beneath it.
- Request limit: no change.
- Docs: What's new

v3.61.0 - Sponsor logos: tile choice, and logos on the Match day TV page
- Owner request (23-Nov-2026): a logo should remember whether it looks best on a dark or light background, and the logos should appear on the Match day TV page.
- Change: each logo stores a tile (dark, light or as supplied). At upload the page picks one (a logo with a solid background is as supplied, a dark logo goes on light, otherwise dark); older logos are worked out when the sponsor is first opened. The Logo section has three buttons, Dark tile, Light tile and As supplied, and the chosen preview tile is outlined. The Match day TV page shows each sponsor's logo on its tile beside the player; a sponsor without a logo still shows its name, and a logo that fails to load falls back to the name.
- Request limit: changing the tile is one setting write; an automatic choice for an older logo is one write the first time. Each logo is fetched once per screen then kept by the browser.
- Tests: t_v3610.
- Docs: What's new, Admin guide, Other addresses

v3.60.3 - Sponsors page: logos only load when a sponsor is opened
- Owner request (23-Nov-2026): logos in Admin should appear only when the sponsor is expanded.
- Change: the small logo beside each sponsor in the list is gone. A logo is fetched only when you open that sponsor, so opening the Sponsors page makes no image requests however many logos there are.
- Request limit: fewer requests than v3.60.2 (no images on opening the page).
- Docs: What's new

v3.60.2 - Sponsor logos: solid-background logos get a matching margin and round corners
- Owner request (23-Nov-2026): on a dark screen a logo with a white background showed a bare white box with no margin round the lettering. Make the added margin the same colour as the file's own background, and round the corners.
- Change: when a logo has a solid background (no transparent areas, and the four corners agree on one colour), the margin the page adds is filled with that colour instead of left see-through, and the corners are rounded. The rounding is limited so it can never reach the artwork. Logos with a transparent background, and logos saved with Keep the empty margins (do not trim) on, are not changed. A logo already saved is not changed until it is uploaded again.
- Request limit: no change.
- Docs: What's new, Admin guide
- Tests: t_v3600 checks the matched colour, the see-through corners and that no corner marker of the artwork is touched.

v3.60.1 - Test set-up fix (no change to the site)
- Report (23-Nov-2026): v3.60.0 did not appear on DEV.
- Cause: the automatic test run on GitHub stopped at the new logo test, because that test could not find the browser tool there (it could here), and the build script hid the reason. So the deploy to DEV never started.
- Change: the logo test is given the browser tool's location, and the build script now prints a failing test's message instead of stopping silently. The site itself is unchanged from v3.60.0.
- Request limit: no change.
- Docs: What's new

v3.60.0 - Sponsor logos
- Owner request (23-Nov-2026): store a logo for each sponsor, upload it, have it resized to suit the screens, replace and delete it, with Match day screens in mind. A way to copy logos from DEV to PROD.
- New: on the Sponsors page, open a sponsor and use the Logo section: Upload logo (PNG, JPG, WebP or SVG), a preview on a dark and a light tile at TV size, then Save logo. Replace logo and Remove logo work the same way. Sponsors with a logo show a small version of it in the list.
- Resizing: done by the page before it uploads (the site itself cannot resize images on the free plan). Empty margins are trimmed by default and an even 4% border is added back, the logo is fitted inside 600 x 300 pixels without cropping or stretching and is never enlarged, and it is saved as WebP (PNG where the browser cannot make WebP) at under 200 KB. White artwork on a transparent background is kept. A tickbox, Keep the empty margins (do not trim), turns the trimming off. A small logo is flagged, and a blank picture is refused.
- Storage: each logo is its own settings-store key ("splogo:" plus the sponsor's hidden ID), with a small marker on the sponsor in the sponsor list. Removing a sponsor removes its logo. Renaming keeps it. Loading a sponsor backup file never brings logos in, and keeps this site's own.
- Address: /api/logo/<id>?v=<version> serves the image. It needs no PIN (the TV pages will use it). With the version in the address it is kept a year, in the edge cache and by the screen, so a screen reads each logo once; a replaced logo has a new version so it shows at once.
- Move logos to another site (Sponsors page, Tools): Download logos file on one site, Load a logos file on the other. Each logo goes to the sponsor with the same hidden ID, or failing that the same name; it shows what will happen first, and then adds the logos one by one. This needs no extra set-up on either site.
- Not yet: logos are not shown on the Match day page. That is the next release.
- Request limit: opening the page is unchanged (the sponsors list read, plus one image per sponsor with a logo, kept by the browser). A logo upload is 2 settings-store writes and 1 or 2 reads; the daily limit is 1,000 writes. Screens read each logo once, then from the edge cache. No RFU reads.
- Docs: What's new, Admin guide, Which page is which
- Tests: t_v3600 (44 checks, including real images in a browser: wide, tall, small, square, white on transparent, blank, very large, with corner markers to prove nothing is cut off).

v3.59.7 - Match day timing check: fixed the answer pattern
- Owner report (22-Nov-2026): the timing check still said it got no answer (status 200).
- Cause: the pattern that reads the answer lost its backslashes when the page was built, so it could never match. The server was answering correctly all along.
- Change: the pattern is written without backslashes. A test now takes the pattern from the served Probe page and runs it against a real answer.
- Request limit: no change.
- Docs: Link variables

v3.59.6 - Match day timing check: read the answer from a header
- Owner report (22-Nov-2026): the timing check said it could not read the page although the page opened.
- Change: on DEV the Match Stats response now also carries the check result in a header (X-Md-Sim), which the check reads first (the old hidden comment in the page is kept as a back-up); if it still gets no answer it shows the page status. The check no longer reuses a stored copy of an earlier answer.
- Request limit: no change.
- Docs: Link variables

v3.59.5 - Match day timing check: use a played game's real sheet
- Owner request (22-Nov-2026): the sheet is not there yet before a game, so the timing check should be able to use earlier real data.
- Change: on the DEV Probe page the timing check has a new Team sheet choice, "Real sheet of the played game picked above". It pretends the time you set on the next game day and uses the real line-up of the game chosen in the preview box above it. Link variable mdsheet=<match id> does the same.
- Request limit: no change on screens; DEV testing reads one team sheet per check.
- Docs: Link variables

v3.59.4 - Match day TV test tools moved to the Probe page, with a reason when a team has no game to test
- Owner request (22-Nov-2026): the preview and timing check are diagnostics and should not sit on the Match day page; and on DEV they showed nothing even with the switch on.
- Change: the preview box and the game-day timing check are now a card at the top of the DEV Probe page (Admin menu, Probe (DEV)). The Match day page is back to the team sheet viewer only. When the check cannot find a game to test it now says why: no upcoming game on the RFU feed, a next game with no league stats (for example a cup tie), or data not readable just now.
- Request limit: no change.
- Docs: Admin guide, Link variables

v3.59.3 - Match day TV page: tidier team names
- Owner request (22-Nov-2026): a two-line team name (Nailsea & Backwell) looked untidy beside its crest.
- Change: in the stats panel each team's crest now sits centred above its name, and the big header name steps down one size sooner so a name like Nailsea & Backwell stays on one line; a name that needs two lines is balanced and centred, so it lines up over its column of figures.
- Request limit: no change.
- Docs: What's new, Which page is which

v3.59.2 - Match day TV page: names never cut off
- Owner request (22-Nov-2026): team names in the head to head must never be cut off.
- Change: the head to head bar now shows only the win counts; the full team names are written underneath in a legend that wraps. Names in the stats panel and the header wrap instead of ending in an ellipsis.
- Request limit: no change.
- Docs: What's new, Which page is which

v3.59.1 - Match day TV page: preview with a real past game (DEV)
- Owner request (22-Nov-2026): the simulator was hard to follow; let a real game from this season be used to check the page.
- Change: the Match day admin page (DEV only) now opens with a preview box: pick a team and a game already played this season, then Open preview. The page shows that game's real line-up and sponsors next to the real stats for the team's next game; the footer says which game the line-up is from. It ignores the team switch, the day and the time, is never cached, and is ignored on PROD. The timing simulator is folded away under "Test the game-day timing rules instead".
- Request limit: no change on screens; the preview reads the same match record and team sheet (2 reads) per opening, DEV only.
- Docs: What's new, Link variables

v3.59.0 - Match day TV page (DEV first)
- Owner request (22-Nov-2026): on game day show the team sheet on the club screens without changing the rotation or its timings.
- New: a team's Match Stats slot on the TV shows a Match day page on game day once the team sheet is on the RFU system: header with both crests, names, Home or Away and "Today · kick-off"; our line-up 1 to 15 in one column with a shirt in the team colour, each player's sponsor in the team colour or "Available to sponsor" in amber (white or blue if the team colour is amber); captain marks; a Substitutes box; six stat rows, recent form with the latest result and date, and a head to head bar over the last five seasons. No danger players and no opposition line-up.
- Rules: Admin, Our teams, per team: Match day TV page switch (off until turned on) and Stop showing at (30-minute steps from 15:00 to 22:00, default 18:00). Game day only; nothing before 10:00 (fixed); it shows once the sheet has at least 10 players (the match minimum); it stops at the stop time or as soon as the RFU has a score (the next game then moves on); no sheet means the normal Match Stats page. TV layout only; phones are unchanged.
- Cost: the built page is kept 5 minutes while waiting for the sheet and 30 minutes once it is found, and is always rebuilt at 10:00 and at the stop time (header X-Md-Hold). Simulated game day (tests): about 27 team sheet reads per team for the day, none before 10:00. A score takes up to the feed delay (10 to 20 minutes) plus the 30-minute page hold to remove the line-up; Refresh scores now shortens the feed part.
- DEV: the Match day admin page has a preview box (pick a team and a game already played this season: the page opens with that game's real line-up and sponsors next to the real stats for the next game) and, folded away under it, a timing simulator (pretend time, made-up sheet or none, score in) that shows which page a screen would get and why; links use mdgame, mdnow, mdfake, mdsheet and mdscore (ignored on PROD).
- Request limit: one extra RFU read per page build (the team sheet and match record, kept 2 minutes), inside the 50 per visit.
- Tests: new t_v3590 (rules, pages, DEV-only simulator, hold, Admin) and t_v3590sim (simulated game day). Two older tests had been crashing silently since v3.55.0 and v3.44 (a missing helper in the test, not the site) and are repaired; the build script now fails if any test crashes.
- Not tested on a real GMS sheet from the build machine: the first DEV game day with a published sheet is the check (withheld names, long names, final flag).
- Docs: What's new, Admin guide, Which page is which, Link variables

v3.58.1 - Refresh scores now: no polling
- Owner decision (22-Nov-2026): leave screens on their normal 10-minute weekend reload rather than add a request a minute per screen (the longest wait is then 10 minutes).
- Changed: open screens no longer ask for the refresh time every minute; the /api/scores-at address is removed. A pressed refresh shows when a screen next reloads: within 10 minutes at weekends, within an hour on weekdays. Nothing else changes.
- Request limit: back to no extra requests from open screens.
- Docs: What's new, Admin guide

v3.58.0 - Admin: Refresh scores now
- Owner request (22-Nov-2026): a way to refresh the scores by hand when a result is known to be in GMS, without waiting for the usual timing (up to 30 minutes at weekends).
- New: Admin, Overview, Scores card with a Refresh scores now button (club PIN). It saves the time. Results, fixtures, tables and team sheets fetched from the RFU before that time count as old, so the next visit fetches them again; kept finished pages (and the Match Centre summaries) are rebuilt too. Pressing again within a minute does nothing.
- Open big screens (TV and tablet pages that reload themselves) ask for that time once a minute while visible and reload by crossfade when it changes, so a refresh shows within a few minutes. Phones are not reloaded.
- The Updated time on each screen is when the data was last pulled from the RFU, so it moves to the manual refresh; the 30-minute weekend clock then runs from there. Admin shows when the button was last pressed.
- Help text corrected: results are fresh for 30 minutes at weekends (it said 10).
- Request limit: a refresh visit makes the same RFU calls as a cold load, inside the 50 per visit. Each open screen adds one tiny request a minute (no RFU calls, not counted as a visit). One small settings read at most every 20 seconds, one write per press.
- Docs: What's new, Admin guide

v3.57.2 - Fixtures screen: Last game banner uses the team colour
- Owner report (22-Nov-2026): on the Vandals page the Last game banner was green (a win) while the next game outline in the list was yellow; the colour should always match the team colour.
- Fixed: the Last game banner outline is now the team colour, like the Next game banner and the highlighted next row. The green/red stripe and W/L badge on each played row still show the result.
- Request limit: no change.
- Docs: What's new

v3.57.1 - Laptop app view: scrollbar and single column
- Owner report (22-Nov-2026): an unnecessary white scrollbar in the middle of the page in the laptop app view.
- Cause: v3.57.0 capped the content frame at 1040 px wide, so the frame's own scrollbar sat at the edge of that column rather than the window, drawn in the light colour; and a frame that wide switched the page to its two-column layout (it does at 900 px).
- Fixed: with a mouse the frame is full width again (scrollbar at the window edge, in the dark or light theme colour) and the page content inside is one centred column no wider than 820 px, never two columns. Tablets and phones are unchanged.
- Request limit: no change.
- Docs: What's new

v3.57.0 - App view for laptops
- Owner request (22-Nov-2026): on a laptop the links page offered only the TV views, and the mobile view split several pages onto one screen with scrollbars.
- Added: an App view (laptop and tablet) button at the top of the links page for laptops and desktops (a mouse and a window wider than a phone). Standard / TV view stays below it; the TV views and mobile views are still under Show all links.
- Changed: with a mouse the app view shows one page at a time in a centred column with a single scrollbar, and Next game has the Match Stats / Opposition report switch instead of two panes side by side. Tablets on their side (touch) keep the two panes.
- Changed: a laptop that opens an app view link (for example one shared from a phone) now stays in the app view instead of being sent back to the standard page.
- Request limit: no change.
- Docs: What's new, Other addresses

v3.56.4 - Win chance: bigger win bonus
- Owner request (22-Nov-2026): make winning count for more. Ivybridge 1XV (7 wins from 8) were rated level with Nailsea & Backwell (3 wins from 8) on results.
- Changed: a win or defeat counts for 10 points on top of the capped margin (was 6). On a test using both sides' real results this moves the gap from level to about 2.5 points to Ivybridge and Nailsea's chance at home from about 64% to about 59%. It is a judgement call, set in one place (winBonus) so it can be changed.
- Changed: the Games counted note quotes the bonus in use. Stored win chances use a new key, so every game is worked out afresh once.
- Request limit: no change.
- Docs: What's new, Admin guide

v3.56.3 - Win chance: older seasons count for much less
- Owner report (22-Nov-2026): v3.56.1 still rated Ivybridge 1XV (7 wins from 8) below Nailsea & Backwell (31% for Ivybridge).
- Cause: the v3.56.1 limit counted both sides' games together, but almost all the older games belong to Ivybridge, so their old results still weighed about as much as their whole current season. A test using both sides' real results (from the Games counted lists) reproduced the panel.
- Fixed: all earlier seasons together now count at most 0.15 of this season's games (times 0.5 and 0.25), not 0.6. The same test now rates the two sides level on results; Nailsea stay slightly ahead only through home advantage.
- Changed: stored win chances use a new key, so every game is worked out afresh once.
- Request limit: no change.
- Docs: What's new, Admin guide

v3.56.2 - Games counted tidied and collapsed; version on the Test badge
- Owner requests (22-Nov-2026): the Games counted heading ran into its explanation and the list was long; show the version in the yellow Test environment badge.
- Changed: Games counted is a collapsed list (tap to open) with the heading on its own line and the explanation under it. The Earlier seasons line now says older seasons count for less and together never more than 60% of this season.
- Added: on the test site only, the yellow badge reads for example TEST environment v3.56.2. The live site is unchanged.
- Request limit: no change.
- Docs: What's new, Other addresses

v3.56.1 - Win chance: earlier seasons no longer outweigh this one
- Owner report (22-Nov-2026): Ivybridge 1XV (7 wins from 8, top of the table) still rated barely above average; the Games counted list (new in v3.56.0) showed why.
- Cause: every earlier-season game counted at 0.5 (last season) or 0.25 (the season before), so a side that has played the same league for years carried about 40 old games against this season's 8, and last season's mid-table results outweighed this season's form. Nailsea & Backwell had almost no history in this league, so were not held back.
- Fixed: each earlier season, taken together, now counts at most 0.6 of this season's games (times its 0.5 or 0.25), however many games it holds. Weights shown in Games counted are the real ones used.
- Changed: stored win chances use a new key, so every game is worked out afresh once.
- Request limit: no change.
- Docs: What's new, Admin guide

v3.56.0 - Win chance: win bonus and games counted
- Owner report (22-Nov-2026): Ivybridge 1XV (7 wins from 8, top of the table) still rated below Nailsea & Backwell (1 win in 5).
- Added: a win or defeat counts for 6 points on top of the capped margin, so a side that keeps winning is rated above one that wins big once. Because recent games carry more weight, a sustained climb counts more than an early run. A separate league-position term was not added, as position is itself made from these results and would count them twice.
- Added: a Games counted list in the build-up panel: every result used for each side (this season and earlier), its score, the margin counted and the weight it carries, so a rating that looks wrong can be traced.
- Changed: stored win chances use a new key, so every game is worked out afresh once.
- Request limit: no change.
- Docs: What's new, Admin guide

v3.55.2 - Match day: line between starters and substitutes
- Owner report (22-Nov-2026): no line between the main players list and the substitutions.
- Fixed: the gap before the substitutes (S1 onwards) now has a clear line through it, in dark and light.
- Request limit: no change.
- Docs: What's new

v3.55.1 - Win chance: big wins capped, recent form counts
- Owner report (22-Nov-2026): Nailsea & Backwell (1 win in their last 5) were rated well above Ivybridge 1XV (7 wins from 8), giving Ivybridge 17%.
- Cause: the ratings used each game's full points margin with no limit, so a couple of 50-point wins outweighed everything else, and form played no part.
- Fixed: each game's margin now counts at most 30 points (about four scores), including for home advantage and the spread of results. Games this season also lose weight as they age (half weight after about six weeks, never below half), so recent form shows. Earlier seasons keep their half and quarter weights.
- Changed: the build-up panel (step 1) says so. Stored win chances use a new key, so every game is worked out afresh once.
- Request limit: no change.
- Docs: What's new, Admin guide

v3.55.0 - Danger players show their usual position
- Owner request (22-Nov-2026): show each danger player's usual position.
- Added: a small position (prop, hooker, lock, flanker, number 8, scrum half, fly half, wing, centre, full back, or replacement) beside each name. It is the position of the shirt they wore most often as a starter in their last five games.
- Changed: stored Danger players answers use a new key, so every opponent is read afresh once.
- Request limit: no change (same calls as v3.54.0; the position comes from the sheets already read).
- Docs: What's new, Other addresses

v3.54.1 - Win chance build-up panel missing on some games
- Owner report (22-Nov-2026): the new build-up explainer did not show. Cause: win chances stored for a day before v3.52.0 lacked the extra figures the panel needs, so the old one-line explanation was shown instead.
- Fixed: the stored win chance key is bumped so every game is worked out afresh and shows the build-up.
- Request limit: no change. Each game is worked out once, then kept for a day as before.
- Docs: What's new

v3.54.0 - Opposition report: Danger players
- Owner request (22-Nov-2026): show the opponent's top try scorers and anyone who recently played out of their usual position. Real data from the DEV check showed sheets and named scorers for all five recent games.
- Added: a Danger players card under Their form. It lists their top three try scorers over their last five games and anyone who recently wore a shirt from a different group (for example usually back row, wore 10 last week). The card stays hidden unless there are at least three sheets and named scorers, so it never shows thin data. Names the RFU withholds, and under-18s, are left out.
- Added: the DEV Opposition check also lists any shirt number change, with the shirts worn.
- Request limit: the card is filled by the browser after the report loads, from a new address (/api/danger) that has its own allowance of 50 requests. A first look at an opponent makes about 11 RFU requests; the answer is then kept for a day (a new game gives a new answer) and the browser keeps it for 15 minutes. The report page itself makes no extra requests.
- Docs: Other addresses

v3.53.3 - DEV probe: Opposition check picks the right side (testing only)
- Found from the first real run (22-Nov-2026): the team sheet side numbers do not match the match record, and with two sides of 18 the check guessed, so scorers and position changes could be mixed between teams.
- Fixed: the check now takes the sheet side number that appears in most of the team's games. Real findings so far: all 5 sheets and all 5 scorer lists were there, tries were named in 4 of 5 games, and each player has a position name and shirt number.
- Request limit: unchanged; about 11 RFU calls when the card is run on DEV.
- Docs: Other addresses

v3.53.2 - Fixtures TV board: our team colour from Our teams
- Owner question (22-Nov-2026): does the colour fix cover the other pages, such as the TV pages?
- Checked: the Match Centre and its next-game panel already used the saved colour. The Fixtures TV board took its main banner colour from the crest picture, so teams sharing a crest could show the wrong colour.
- Fixed: the Fixtures TV board now uses the colour saved in Our teams (or the link's colour=) for the main banner colour; the second colour still comes from the crest.
- Request limit: none.
- Docs: What's new

v3.53.1 - Match Stats and Opposition report: our team colour is the one saved in Our teams
- Owner report (22-Nov-2026): the Ivybridge 1XV showed amber and the Vandals green on Match Stats, although Our teams has 1XV green and the Vandals amber.
- Cause: only a colour in the link was kept; otherwise the page worked our colour out from the crest picture, and both teams use the same crest, so the result depended on the opposing crest.
- Fixed: our side always uses the colour saved in Our teams (or the link's colour=). The other side is still taken from its crest and is changed if it is too close to ours. The Opposition report does the same.
- Request limit: none.
- Docs: What's new

v3.53.0 - DEV probe: Opposition check (testing only)
- Owner request (22-Nov-2026): find out whether opposition top try scorers and players who changed position can be shown on the Opposition report.
- Added: a new card on the DEV /probe page, Opposition check. Give it the opponent's team ID and the season; it reads the opponent's last five played games and reports, for each, whether a team sheet and scorers are there, then the top three try scorers and anyone who wore a different shirt group recently (front row, lock, back row, and so on). Nothing is shown to the public and nothing is saved.
- Request limit: it makes about 11 RFU calls only when the card is run on DEV by an admin; the public pages are unchanged.
- Docs: Other addresses

v3.52.0 - Opposition report: how the win chance was worked out
- Owner request (22-Nov-2026): see the calculation behind the win chance.
- Added: on the Opposition report the Win chance now has a five-step build-up: each side's strength from results, the gap, home advantage, the expected result with the usual swing, and how that becomes the chance (with a note when the chance is capped at 85/15 or 80/20). Below it: how many games it is based on, whether earlier seasons counted, and each side's biggest result this season.
- Older saved calculations do not hold the extra figures, so for up to a day they show the earlier one-sentence explanation until they refresh.
- Request limit: none; the figures come from the calculation the page already makes.
- Docs: What's new

v3.51.4 - Opposition report: jump links work in the app
- Owner report (22-Nov-2026): the At a glance rows and the This game / Their form / You v them / Season buttons did nothing.
- Fixed: the app shell treated every link in the page as a page change and ignored in-page ones. In-page links now scroll to their section.
- Request limit: none.
- Docs: What's new

v3.51.3 - Admin menu: one way in to players and sponsors
- Owner request (21-Nov-2026): the menu had two entries for the same area.
- Changed: the separate Sponsors menu entry is removed; Player names and sponsors opens the pages, and Sponsors is tab 1 inside it.
- Request limit: none.
- Docs: Admin guide

v3.51.2 - Sponsors: No players filter
- Owner request (21-Nov-2026): list sponsors that have no player attached.
- Added: All / No players buttons above the sponsor list; No players shows sponsors with no player in the season shown.
- Request limit: none; screen filter only.
- Docs: Admin guide

v3.51.1 - Players: Sponsored filter
- Owner request (21-Nov-2026): list only the sponsored players, to check everyone is captured.
- Added: a Sponsored filter (with a count) between Current and Available to sponsor; it shows current players who have a sponsor.
- Request limit: none; screen filter only.
- Docs: Admin guide

v3.51.0 - Sponsors and Players pages: areas easier to tell apart
- Owner request (21-Nov-2026): everything blended together; make the areas clear at a glance.
- Changed: two columns on a laptop (actions and totals left, list right); labelled zones; coloured total tiles; Tools tiles; list in its own panel with a sticky search header; Sponsors list has letter headings and an A-Z jump row; Players rows have a coloured strip (green sponsored, amber available to sponsor, grey not current), an amber Available to sponsor chip and a key.
- Request limit: none; layout only.
- Docs: Admin guide

v3.50.3 - Match day: a bigger gap before the substitutes
- Owner request (21-Nov-2026): the gap needs to be more obvious; try a larger one.
- Changed: the empty gap between the fifteen and the substitutes is about twice as tall (16 to 34 pixels).
- Request limit: none; layout only.
- Docs: What's new

v3.50.2 - Match day: no Substitutes heading, just a gap
- Owner request (21-Nov-2026): do not use the word Substitutes; a line break to separate is enough.
- Changed: the Substitutes label and its rule are gone. The substitutes (S1 and on) now sit below a small empty gap after the fifteen, on both Our team and Opposition.
- Request limit: none; layout only.
- Docs: What's new

v3.50.1 - Match day: choose which team to look at
- Owner request (21-Nov-2026): with several teams playing on the same day the page gets long and hard to read; add a drop-down to choose the team.
- New: when more than one of our teams plays on the chosen day, a team box appears above the sheets. Each choice reads "team v opposition (Home or Away)" and says whether the sheet is ready or not yet. Only the chosen team is shown, and the box starts on a team whose sheet is ready (until you choose). With one team playing there is no box. Copy all still copies every team that has a sheet.
- Request limit: none; the page already asks for each team separately, and choosing a team changes only what is shown.
- Docs: Other addresses

v3.50.0 - Sponsors: back up, or move to another site
- Owner request (20-Nov-2026): sponsors and players were entered on the test site; copy them to the live site without typing them again.
- New: at the foot of the Sponsors page, Back up or move to another site. Download backup saves one JSON file with every sponsor and each player's sponsor for last season, this season and next season. Load a backup file (on any site) reads the file, shows what is in it and what the site has now, and only changes anything when you press Replace this site's sponsors with this file. Loading replaces the sponsor list and the player sponsors for those three seasons and clears a season the file has nothing for. A player link to a sponsor that is not in the file is left without a sponsor, and seasons outside the three are ignored. A file that is not a Stats Board sponsor backup is refused.
- Request limit: used only by you on the Sponsors page, never by visitors. Download and the preview read the settings store about five times; loading writes four values (the sponsor list and the three seasons). No RFU reads. Each action is its own request, so none comes near the 50-request limit.
- Docs: Admin guide

v3.49.5 - Match day: plain day label instead of "game day 3 of 27"
- Owner question (20-Nov-2026): why does it say game day 3 of 27 when seven games have been played?
- Changed: the "game day N of M" count is gone. It numbered the list the page reads (last week's games plus the rest of the season), not the season's game days. The date box now says Today, Tomorrow, In N days, Yesterday or N days ago, followed by the teams playing. The arrows work as before.
- Request limit: none; wording only.
- Docs: What's new

v3.49.4 - Fixtures read the same everywhere: team v team, with a Home or Away flag
- Owner request (20-Nov-2026): the Overview mixed "Ivybridge 1XV v North Petherton" with "The Vandals at Paignton II". It should always be team v team with a home or away flag.
- Changed: every fixture line on the Admin Overview and the Match day page now reads "our team v opposition" with a small HOME (green) or AWAY (amber) flag, so "at" is no longer used. The Copy list text reads "Ivybridge 1XV v Exeter Saracens (Home) - Sat 21 Nov, 14:30".
- Request limit: none; wording and layout only.
- Docs: What's new

v3.49.3 - Match day: names are never cut off
- Owner request (20-Nov-2026): a player's name or a sponsor's name must never be cut off.
- Changed: on the Match day page a long player name or sponsor name now wraps onto a second line instead of ending in "...". Most rows stay on one line.
- Request limit: none; layout only.
- Docs: What's new

v3.49.2 - Match day: long sponsor names no longer cut off
- Owner report (20-Nov-2026): on a wider screen the Match day sponsor names were cut short ("Th...", "Ve...", "Availabl...").
- Fixed: the sponsor column was limited to a percentage of a column that sizes itself, so it came out about half the width it needed. It is now sized to its text, up to 58% of the row, and the player's name takes the rest. A very long sponsor name on a phone can still be shortened with "...".
- Request limit: none; layout only.
- Docs: What's new

v3.49.1 - Overview: shorter TV rotation card
- Owner report (20-Nov-2026): the TV rotation card listed every page, all "Every day", which was not useful.
- Changed: one line per team (and the Match Centre) with how many of its pages show today, for example "4 pages" or "3 of 4 pages". A page is only named when its days stop it showing today ("Not today: Next game (Sat, Sun)"). The card ends with "N of M pages showing today" and the paired-screen count.
- Request limit: none; display only.
- Docs: What's new

v3.49.0 - Admin menu grouped by purpose, richer Overview
- Owner request (20-Nov-2026): look at the order of the Admin menu, hide or group what is not needed often, name things so it is obvious what they are for, and add more to the Overview.
- Changed: the menu is grouped by purpose, A to Z in each group. Top: Overview, Match day. Club set-up: Link builder, Our teams, Player names and sponsors, Sponsors. Screens and notices: Paired screens, Screen settings, Site notices, TV rotation. Monitoring: RFU feed log, Site status, Usage, Visitor messages. Settings and help: Club PIN and access, Data sources, Documentation, Privacy and counts, Win Predictor test (then Probe and Release notes on the test site). Nothing is hidden or removed.
- Renamed: Messages is Site notices, Screens is Screen settings, Team links is Link builder, Inbox is Visitor messages, Feed log is RFU feed log, Access is Club PIN and access, Win Predictor check is Win Predictor test, Players is Player names and sponsors (menu, page headings and titles). Addresses are unchanged.
- Overview: quick links (Match day, Sponsor list, Link builder); a Needs attention strip that shows only when something is off (a team with no crest, no fixtures read for a team, no sponsors added); the next game day for each team; sponsors, sponsored players and sponsors with no players; what the TV rotation shows today (pages hidden by their day selector are marked) and how many screens are paired.
- Request limit: the Overview is opened only by you. Next game days asks the RFU fixtures list once per team, each in its own request after the page has appeared, so a slow RFU answer cannot hold the page up. Sponsors and paired screens read settings only. No change for visitors.
- Not done: no fold. The sponsor figure is sponsors with no players (the number of players still free to sponsor needs the RFU squad lists, so it stays on the Players page).
- Docs: Admin guide, Other addresses, What's new

v3.48.1 - Our teams shows crests
- Owner request (20-Nov-2026): use the crests on Our teams.
- Changed: each team's header on Admin, Our teams shows its crest in place of the coloured initials circle, the same way TV rotation does. The circle (which follows the colour box) stays when a team has no crest or it cannot load.
- Request limit: none on the server; the browser asks /api/crest for each team (the same copy the rest of the site uses, kept by the browser).
- Docs: none - admin wording and look only

v3.48.0 - Sponsor list and export
- Owner request (20-Nov-2026): on the Sponsors page, a clickable link that shows all sponsors with their players underneath, filterable by team (all by default), plus an export.
- New: /sponsor-list (club PIN), linked by a green button on the Sponsors page. Each sponsor with its players this season and the team beside each (a player on two teams is listed once in All teams). The team box filters to one team and leaves out sponsors with no players there. Export downloads the list on screen as a CSV (Sponsor, Player, Team); sponsors with no players are included as a row of their own. Under-18 teams show no names.
- Request limit: one settings-store read for the sponsors and one for the season's player links, the same as opening a sponsor on the Sponsors page. No RFU reads.
- Docs: Admin guide, Other addresses, What's new

v3.47.3 - Match day: no line under Substitutes
- Owner request (20-Nov-2026): remove the second, thinner line under the word Substitutes.
- Changed: the first substitute row no longer draws its own top line, so only the line above the heading remains.
- Request limit: none; display only.
- Docs: What's new

v3.47.2 - Match day: Substitutes heading
- Owner request (20-Nov-2026): put a mini heading saying Substitutes on the line above the substitutes.
- Changed: the divider above the substitutes (our team and opposition) now has a small Substitutes label.
- Request limit: none; display only.
- Docs: What's new

v3.47.1 - One Match day link in Admin
- Owner request (20-Nov-2026): Match day showed twice in Admin (a menu section and a Tools link); there should be one.
- Changed: the Admin menu section called Match day (it only held a link) is removed. Match day stays in Tools, next to Players. /admin#match no longer exists.
- Request limit: none; no data is read.
- Docs: Admin guide, What's new

v3.47.0 - Match day and Match sheet combined
- Owner request (20-Nov-2026): fold the Match sheet page into Match day so there is one page.
- Changed: each team card on Match day has a three-way switch. Our team is the existing sheet with sponsors. Opposition is the other side's sheet in shirt order (names as the RFU gives them, "Name withheld" kept, no sponsors, no names for under-18 sides). Scoring shows the score and the tries and conversions with the minute and player, for games played (only clubs that enter match events have scorers).
- Removed: the old Match sheet page. /matchsheet (behind the club PIN as before) now goes to Match day, so bookmarks still work. The Admin Tools link and the Admin Match day box now point to Match day. The old "next game and last game for one team" view is replaced by the arrows (the last 7 days and the coming game days).
- Request limit: one extra RFU read (the scoring) only when the chosen day is today or earlier, kept two minutes. Otherwise unchanged.
- Docs: Admin guide, Other addresses, What's new

v3.46.6 - Match day: shirts, no positions
- Owner request (20-Nov-2026): the position (for example Tighthead Prop) is not needed; put the number in a small shirt in the team's colour.
- Changed: positions are removed (Captain and Vice captain still show). The shirt number sits in a small shirt icon filled with the team's colour from Our teams (the same accent used on the TV and phone pages); the number is white or dark, whichever reads better on that colour. Under-18 rows say "Name not shown".
- Request limit: no change.
- Docs: What's new

v3.46.5 - Match day: current season for the fixtures list
- Owner report (20-Nov-2026): Match day said "0 games read" for all three teams.
- Likely cause: the page asked the fixtures list for the season saved on each team in Our teams, which can be an older season; the Players scan (which works) asks for the current season. Not confirmed with live data.
- Changed: the page now asks for the current season. The message, if nothing is found, also shows the season asked for and the answer code (200 is fine, anything else is a failed request).
- Request limit: no change.
- Docs: What's new

v3.46.4 - Match day: say why no game days were found
- Owner report (20-Nov-2026): the page only said "No games found for your teams."
- Cause: not yet known. Either the fixtures list gave no games or the answer for each team failed, and the page did not say which.
- Changed: the message now lists each team with the number of games the fixtures list gave, or the error returned.
- Request limit: no change.
- Docs: What's new

v3.46.3 - TV rotation days: tidier
- Owner request (19/20-Nov-2026): the day buttons repeated under every page made the TV setup long; default should be every day with no selectors, and the options only when you want something else.
- Changed: each page shows one line, "Shows every day" with a Choose days link. Opening it shows the Mo to Su buttons and the Every day and Weekends shortcuts, with Done to close. A limited page reads for example "Weekends only" or "Sat, Sun only" with a Change link. Which are open is remembered while the Admin page is open.
- No change to how the days are saved or applied.
- Request limit: no change (Admin page layout only).
- Docs: TV rotation (one rotating link), What's new

v3.46.2 - Match day: back and forward arrows
- Owner request (20-Nov-2026): with no game today the page showed nothing useful; wanted back and forward buttons to move to Saturday and Sunday.
- Changed: the row of day buttons is now one bar, "< Sat 21 Nov >", that steps through game days (the last 7 days and every coming one, up to 16), showing which teams play and "game day 2 of 5". It opens on today if there is a game, otherwise the next game day, and says "No games today. Showing the next game day".
- Request limit: no change.
- Docs: What's new

v3.46.1 - Match day: sheets before game day
- Owner report (20-Nov-2026): the submitted team could not be seen until the game day itself.
- Cause (likely): the page only showed a sheet when the RFU's final-sheet flag was on, which may not be set until the day. Not confirmed with live data.
- Changed: the page shows the sheet as soon as the RFU lists players for our side, marked "Provisional: the RFU has not marked this sheet as final yet" until the flag is on. If the match record's side number does not match the sheet, the side with the most players we already know is used.
- New: when nothing is found the card says how many people the RFU returned and whether the sheet flag is on, so a remaining problem can be read straight off the page.
- Request limit: no change.
- Docs: What's new

v3.46.0 - Match day page
- Owner request (19-Nov-2026): a page for match day showing the team sheet each team has submitted, with sponsors, so the club can see who is playing, who has a sponsor and who is available to sponsor.
- New: /matchday (club PIN; Admin, Tools, Match day). Day buttons list the next game days of our teams (up to six); the earliest is chosen. For each team playing that day: the opposition, kick-off and ground, then the submitted sheet in shirt order (1 to 23) with the sponsor, "Available to sponsor", "Name redacted" for names the RFU withholds, * for the club's own name, and New for a player not seen on any earlier sheet this season (only once the season scan has been run for the team). A team with nothing submitted says "No sheet available on GMS yet".
- Under-18 teams, and any player the RFU marks under 18, show shirt number and position only, with no name or sponsor.
- Refresh waits 30 seconds between presses; nothing refreshes by itself. Copy list copies one team as text, Copy all copies every team.
- Request limit: each team is asked for separately (one visit to the site per team), so each has its own 50 calls. A team uses its fixtures (cached), two RFU reads (the match record and the team sheet) and two settings reads (sponsors and the season record). No polling, nothing is written.
- Tests: t_v3460 (18 checks on the data), x_matchday (browser checks on a phone).
- Docs: Other addresses, What's new

v3.45.1 - Sponsors and Players: clearer buttons
- Owner request (19-Nov-2026): the Sponsors and Players links blended into the page.
- Changed: they are now two big buttons, "1. Sponsors" (add and edit the club's sponsors) and "2. Players" (give a player a sponsor), the current one in green, each with a one-line description. Works in dark and light mode and on a phone.
- Changed: Find this season's players, Clear ticks and Copy from last season have moved to a third button, 3. Season set-up, because they are used about once a season. The team and season pickers stay at the top and apply to it too.
- New: in a sponsor's Add players list, players who already have a sponsor are hidden by default; the box "Only players without a sponsor" can be unticked to see everyone.
- New: an X inside the search boxes (sponsors, players, and the add-players panel) clears the text with one tap.
- New: a summary block at the top of both pages: number of sponsors, number of sponsored players (all teams this season, a player on two teams counted once) and number of sponsors that have players. No extra storage reads (it uses data the pages already read).
- Request limit: no change (layout only).
- Docs: What's new

v3.45.0 - TV rotation: days of the week
- Owner request (19-Nov-2026): choose which days of the week a TV page is shown, for example to show the player selection page (planned) only on a match day, Saturday or Sunday.
- New: under every page in Admin, TV rotation, buttons Mo to Su (green when on) with shortcuts Every day and Weekends. A page limited to some days is left out of the TV on the other days. The days are stored as d (numbers 1 to 7, Monday is 1) on the page, and left out when every day is on, so existing settings are unchanged.
- Day is the UK day (so 23:30 on a Sunday in summer is still Sunday). The rotator already asks for its own address every 2 minutes, so a screen drops or adds pages within about 2 minutes of midnight. If nothing is due today the screen says so.
- Changed: One full round lasts (and the summary line) count only the pages due today, and say how many more are on other days.
- At least one day has to stay on (use the page's switch to stop it altogether).
- Not changed: single-page links and paired screens (quick setup) always show their page; days apply to the rotating link.
- Request limit: no change. The day is worked out from the clock, with no outside calls and no extra settings-store reads.
- Tests: t_v3450 (10 checks: Wednesday, Saturday, Sunday night and summer time, bad values, nothing due, Admin).
- Docs: TV rotation (one rotating link), What's new

v3.44.2 - Sponsors: opening a sponsor
- Owner report (19-Nov-2026): adding a player to a sponsor did not work. Tapping a sponsor showed "Could not read that sponsor." and the team list said "No Options".
- Cause: the site refuses any /api/ address whose id= is not a number (a guard against odd links), and the sponsor's hidden ID is letters and digits. The tests called the code directly and never went through that guard.
- Changed: the page now asks for a sponsor's players with a POST (act detail) instead of an address with id=. Nothing else changes.
- Tests: t_v3430 asks the same way and a new check makes sure no page script puts an id= on an /api/ address.
- Request limit: no change.
- Docs: What's new

v3.44.1 - Players page name
- Owner request (19-Nov-2026): the two pages should be called Sponsors and Players, not Player sponsors.
- Changed: the Admin link, page title, heading, and the Admin guide and Other addresses text now say Players. The address (/sponsor-players) is unchanged. Earlier release notes keep the old name.
- Request limit: no change.
- Tests: full build.
- Docs: Admin guide, Other addresses, What's new

v3.44.0 - Sponsors: tidy list and add players from the sponsor
- Owner request (19-Nov-2026): sponsors should sit neatly on one line, and it should be possible to pick a sponsor and add its players, which is easier when a sponsor has several.
- Changed: each sponsor is one row (name shortened with ... if long, a count of its players, and an arrow). Tapping a row opens it; tapping again closes it.
- New, inside an open sponsor: Rename; the players who have it this season (every team, a player once, with the team and RFU number, and Remove); Add players (choose a team, search, tick the players, press Add). The add list shows current players by default, with a tick box to show everyone, and shows who already has another sponsor (adding moves them). Remove sponsor is at the bottom, with the same "in use" warning as before.
- Changed: the add and remove use the same player records as the Players page, so the sponsor and name stay one per player across teams.
- Request limit: no change for visitors. Opening a sponsor is 2 settings-store reads and 1 outside call (the squad list, usually from the kept copy).
- Tests: t_v3430 (49 checks), x_sponsors browser test.
- Docs: Admin guide, What's new

v3.43.3 - Player sponsors: one sponsor per player across teams
- Owner report (19-Nov-2026): a player on both the 1XV and the Vandals lists showed his sponsor only on the list where it was added.
- Cause: from v3.42.0 each team's list held its own sponsor and name, so the same person could have a different sponsor on each list.
- Changed: the sponsor and the club's own name now belong to the player for the season. They show on every team list the player is on and changing them on one list changes them on all. Whether the player is current, and the last-played date, stay per team. Being sponsored on another team does not make a player current on this one. Where two lists already disagree, the list you are viewing wins until you save.
- Changed: the Sponsors page counts a player on two teams once.
- Request limit: no change (same settings-store reads).
- Tests: t_v3430 (39 checks).
- Docs: Admin guide, What's new

v3.43.2 - Player sponsors: scan only this team's games
- Owner report (19-Nov-2026): on the Vandals list a player who last played for the 1XV showed as on the Vandals' latest game, so the scan may have read a game that is not the Vandals'.
- Changed: the scan now learns the RFU's own number for our side from the first games it reads and keeps it. A sheet whose side has a different number belongs to another team and is skipped (shown as "another team's game, skipped" in Games read and counted in the message). Nobody is ticked from a skipped sheet.
- New: Clear ticks (two presses). It removes the players who are only there because of a tick (no sponsor, own name or other number) and the last-played details; sponsored players stay and count as current. Use it before scanning again to clean a list the earlier scan filled wrongly.
- Request limit: no change (the side number comes from the sheets already being read).
- Tests: t_v3430 (35 checks).
- Docs: Admin guide, What's new

v3.43.1 - Player sponsors: phone layout and last-played check
- Owner report (19-Nov-2026): on a phone the player rows were tall with a lot of empty space, and on the Vandals list a player who last played for the 1XV showed as on the latest game.
- Changed: each player is now a compact block (name, details, sponsor and Current tick on one line, Edit beside it), the cards above the list are tighter and the empty message bar no longer takes room. A row is about half the height.
- New: each player shows the date and opponent of the last game they were on a team sheet for, and after Find this season's players a "Games read" list shows every game the scan used for that team, so a wrong game list is easy to spot. Press the scan button again to fill in dates for players ticked by the first scan.
- Open question: the Vandals squad list holds 178 players, so the RFU list for a side looks club-wide. The Games read list will show whether the games read are the Vandals' own.
- Request limit: no change.
- Tests: t_v3430 (31 checks), x_splayers.
- Docs: Admin guide, What's new

v3.43.0 - Player sponsors: current players
- Owner request (19-Nov-2026): the squad list is far too long (165 names for the 1XV) and the owner does not pick the squad. GMS registration data is not in the public RFU data and the owner has no GMS access, so "current" is kept by the club.
- New: a Current player tick box on every player. The list opens on Current (or on All when nobody is ticked yet) with chips Current, All, Available to sponsor (current players without a sponsor) and Own name *. Players who are not current show "Not current" instead of "Available to sponsor".
- New: Find this season's players button (this season only). It reads the team's submitted team sheets, 8 at a time, picks our side by matching the squad list, and ticks everyone who has played, adding anyone missing from the squad list. It adds and ticks; it never unticks, and it skips anyone the club has unticked on purpose. Hidden names are stored blank. Sheets that cannot be read are counted and the button can be pressed again.
- New: each player shows "last on a team sheet: latest game / N games ago", from the scan, to spot players who have drifted away.
- Rules: a player with a sponsor counts as current until unticked (so sponsors set before this release stay visible). A new season starts with nobody current; "Copy from the season before" brings sponsored players across, who then count as current until unticked.
- Request limit: nothing changes for visitors or screens. The scan is run by hand: each batch is about 2 settings-store reads, 1 write, the fixtures list (usually from the kept copy), the squad list (kept six hours) and up to 8 team sheets (each kept two minutes), and the site's own budget stops it before the 50 limit (anything cut off is counted as "could not be read").
- Tests: t_v3430 (29 checks).
- Docs: Admin guide, What's new

v3.42.2 - DEV probe: Field census cards
- Owner request (19-Nov-2026): the Spec check found no status, active, pending or registered field anywhere in the RFU API description (57 endpoints; it does not describe what most answers contain). The owner has been told a pending or active status exists. Look in the real data.
- New (DEV /probe only, testing, nothing on PROD): two cards. "Field census 1" reads a team's squad list and reports every field with how many entries carry it and, for fields with few different values, those values. "Field census 2" does the same for a match's team sheet (needs a match ID), covering fields such as status, role and disclosure. Both list any field whose name looks like status, active, pending, registration, eligibility, licence or expiry. Names are never shown; fields whose names look like names are reported by count only.
- Not changed: every other card, the live site and all screens.
- Request limit: DEV testing page only, 1 outside call per press of each card. No settings-store writes.
- Tests: new test (counts and values, registration-like fields flagged, names never printed, the sheet version reads the participants). The existing tests pass.
- Docs: What's new

v3.42.1 - DEV probe: Spec check card (is there a registered or current flag?)
- Owner request (19-Nov-2026): the squad list for a team holds 165 people for the 1XV and carries no sign of who is registered or playing now. Before building our own current-player tick box, find out whether the RFU data already has a field for it.
- New (DEV /probe only, testing, nothing on PROD): a card "Spec check". It reads the RFU API description (api.england-rfu.com/openapi.json) itself and lists every endpoint whose path, summary or tag mentions players, registration, individuals, squads, members, people, eligibility, licences, affiliation or participants, with the parameters it takes and the field names it returns, plus every data type with such a name and its fields, and every field anywhere called status, active, pending, registered or current with the values the description allows. Summary only: no player data is shown.
- Not changed: every other card, the live site and all screens. The unfinished "find this season's players" idea is parked.
- Request limit: DEV testing page only, 2 outside calls per press (the squad list and the API description). No settings-store writes.
- Tests: new test (the description is read from the RFU API address, matching endpoints and types are listed with fields, status, active or pending fields listed with their allowed values, a refused or unreadable description is reported, no player names in the answer). The existing tests pass.
- Docs: What's new

v3.42.0 - Sponsors, stage 2: a sponsor for each player
- Owner decisions (19-Nov-2026): each player has one sponsor; many players can share a sponsor; sponsors belong to a season and nothing carries into the next season by itself; the club can give a player its own name (for example Wes for Wesley), shown with a * wherever the name differs from the RFU record; a hidden RFU name shows as "Name redacted" until the club adds its own; teams come from Our teams.
- New: Player sponsors page (/sponsor-players, Admin, Tools, Player sponsors, and a Players tab beside Sponsors). Choose a team (from Our teams) and a season (last, this, next). The player list is the RFU squad list for the team. For each player: Edit sets the name we use, the sponsor (or Available to sponsor), and any other RFU number for the same person (the two records then show as one player). Filters: All, Available to sponsor, Own name *. Search. Copy from the season before copies a team's players and sponsors across on purpose, never over what is already set.
- Storage: one settings-store key for each season ("sponsor-links:2026-2027") holding every team's players by RFU person number, so a new season starts empty. Only players with something set are stored (name, sponsor, other numbers); the squad list is not copied.
- Sponsors page: shows how many players use each sponsor this season; removing a sponsor that is in use shows who will lose it and asks again.
- Request limit: no change for visitors or screens. Opening the Player sponsors page is 2 settings-store reads and 1 outside call for the squad list (kept six hours, so usually from the stored copy); each change is one read and one write. The Sponsors page adds one settings-store read.
- Tests: new server test (35 checks: players, own names, second numbers, seasons, copy, other teams, refused inputs, protected removal, squad list refused) and a browser test of the page. They fail on the old code. The existing tests pass.
- Docs: Admin guide, Other addresses, What's new

v3.41.0 - Sponsors, stage 1: the sponsor list
- Owner request (19-Nov-2026): start the player sponsors feature. Agreed design: sponsors are added once for the club (each with a hidden ID), many players can share a sponsor, each player has one sponsor per season (nothing carries into the next season by itself), teams come from Our teams, and the match-day page is chosen by day and shows only teams with a submitted sheet. Staged build; this is stage 1. Later, club officials may get their own sign-in; these pages sit behind the club PIN until then.
- New: Sponsors page (/sponsors, Admin, Tools, Sponsors). Add a sponsor, Paste a list (one per line, duplicates skipped), Rename, Remove (press twice), search. Up to 300 sponsors; names up to 60 characters; the same name cannot be added twice (capital letters ignored).
- Storage: its own settings-store key ("sponsors"), apart from the settings record, so it can grow without touching settings. Each sponsor has a hidden 8-character ID.
- Not yet built: choosing sponsors for players, seasons, the match-day page.
- Request limit: no change for visitors or screens. The Sponsors page is one settings-store read to open and one read plus one write for each change (a pasted list is one change). No outside calls.
- Tests: new test (empty list, add, duplicate refused, paste with duplicates, rename, remove, wrong origin refused, cleaning of stored data). It fails on the old code. The existing tests pass.
- Docs: Admin guide, Other addresses, What's new

v3.40.4 - DEV probe: Copy button on every card
- Owner request (19-Nov-2026): a Copy to clipboard button against each probe result, so results can be pasted without selecting text.
- New (DEV /probe only, testing, nothing on PROD): each card has a Copy button next to Run. It copies the card's whole result, including the part beyond the 6,000 characters shown on screen (pasted results were being cut at that length). The button says Copied for a moment; if the browser refuses clipboard access it falls back to selecting the text.
- Not changed: Copy all results (still a short sample of each card), every other page and the live site.
- Request limit: no change. No outside calls, no settings-store writes.
- Tests: new test (every card has a Copy button, it copies the full result, fallback present). It fails on the old code. The existing tests pass.
- Docs: What's new

v3.40.3 - Usage: footer no longer floats over the content
- Owner report (19-Nov-2026): on the Usage page the version line at the bottom scrolled over the content instead of sitting at the very bottom.
- Fix: on the Usage page only, the version line is now the last thing on the page (centred, with space above it) instead of being fixed to the screen edge. Other pages are unchanged.
- Request limit: no change. No outside calls, no settings-store writes.
- Tests: new test (the Usage page releases the fixed version line; fails on the old code). The existing tests pass.
- Docs: What's new

v3.40.2 - Usage: Cloudflare limits split by store and site; team names on the Teams card
- Owner requests (19-Nov-2026): show the Cloudflare limits for DEV and PROD separately, and (PROD v3.39.7) Teams people look up still showed "Team 3314" with no name.
- New: the Cloudflare limits card lists the settings stores one by one (reads, writes, deletes, lists today, busiest first) and the site requests by site, with each site's processing time. Stores show the start of their number; an optional variable CF_KV_LABELS (for example a1b2c3d4=PROD,89ef0123=DEV) puts a name on each. If Cloudflare refuses either split the card keeps the combined figures and says why.
- Fix: Teams people look up showed only the team number when the team's named records were outside the 30 busiest rows, or the team was only ever opened by a link without a name. A team shown by number alone now takes its name from any other record of that team in the period (or from the Our teams list). A team that has never been opened with a name still shows its number.
- Request limit: no change to visitors. Usage page only: the Teams card makes one extra analytics question, and only when a team has no name; the Cloudflare limits card still makes about 5 outside calls (cached 5 minutes, Pages split retried without the site when refused). No settings-store writes.
- Tests: server test extended (store rows, labels, both splits refused, site split), browser test of the card extended, new test for the name fill-in (fails on the old code). The existing tests pass.
- Docs: Admin guide, Setup and deployment, What's new

v3.40.1 - DEV probe: ID check card
- Owner request (19-Nov-2026): find out whether the RFU gives a permanent ID for each player, before building a player and sponsor list. First results: the person number on a team sheet (individualId) matched the squad list (players by team) number for two players, but the pasted output was cut at 6,000 characters, so two more could not be checked (one has the same name under a different number).
- New (DEV /probe only, testing, nothing on PROD): a card "ID check" (needs teamId and matchId). It reads the team sheet and the squad list itself and reports, for each side on the sheet: how many people it has, how many person numbers are in the squad list, how many also have the same name, any number with a different name, and any number missing from the squad list together with a same-name entry that has another number (a possible duplicate record). Players whose name is hidden are counted but never named.
- Not changed: every other card, the live site and all screens.
- Request limit: DEV testing page only, 2 outside calls per press of the card (team sheet and squad list). No settings-store writes.
- Tests: new test (both lists asked for, counts, same number with a different name, missing number with a same-name entry, hidden names never printed, needs both IDs, squad list refused). It fails on the old code. The existing tests pass.
- Docs: What's new

v3.40.0 - Usage: Cloudflare limits card
- Owner request (19-Nov-2026): see how close the site is to Cloudflare's free-plan limits, read straight from Cloudflare.
- New: the Usage page has a Cloudflare limits card, loaded after the rest of the page. It asks Cloudflare's own analytics (the same CF_ACCOUNT_ID and CF_API_TOKEN secrets, Account Analytics Read, so nothing new to set up) and shows, for the whole account (test and live together) since midnight UTC: settings store reads, writes, deletes and lists against the free limits (100,000 reads, 1,000 writes, deletes and lists a day) with the busiest day of the last 7; site requests against 100,000 a day; requests that did not complete (named in plain words, including "over a resource limit", which covers the 10 ms processing limit); and typical and slowest processing time against the 10 ms limit. Bars turn amber at 70% and red at 90%.
- How: three separate questions to Cloudflare (settings store, Pages Functions, Workers), so if Cloudflare refuses one, only that part says so and gives the reason. The answer is kept in memory for 5 minutes (Refresh asks again after a minute). "Show what Cloudflare returned" lists the exact answers or refusals, for checking against Cloudflare's own dashboard. Without the two secrets the card says Not connected.
- Needs checking on DEV: the Pages Functions question uses a dataset name I could not confirm from Cloudflare's documentation, and processing time is assumed to be in microseconds. If either is wrong the card says so and the raw answer shows what to change.
- Request limit: a separate request made by the Usage page itself (club PIN only), at most once every 5 minutes per server, making 3 outside calls. No other page is touched and nothing is added to any visitor's page or screen. No settings-store writes.
- Tests: new server test (questions asked, figures added up, busiest day, refused part kept apart, 5-minute memory, token never returned, Cloudflare down) and a browser test (card, bars, amber/red, refused part, Refresh, Not connected, broken answer). Both fail on the old code. The existing tests pass.
- Docs: Admin guide, Setup and deployment, What's new

v3.39.8 - Usage: League Leaders named with capitals
- Owner report (19-Nov-2026): on the Usage page, under "What the screens are showing", League Leaders was the only page without a capital first letter ("leaders").
- Cause: the page names on that list come from a small table, and League Leaders had no entry, so the raw word from the log was shown.
- Changed: League Leaders (and League table, which had the same gap) now have proper names in that table. Nothing else on the Usage page changes.
- Request limit: no change.
- Tests: new test (every page the screens can show has a proper name, starting with a capital); it fails on the old code. The existing tests pass.
- Docs: none - the Documentation does not list these page names.

v3.39.7 - League Leaders uses the club's team names
- Owner report (18-Nov-2026): the League Leaders page did not use friendly names; the Vandals showed as "Ivybridge II" under Best attack and the other cards.
- Cause: the leader cards took the leading club's name straight from the RFU league table. The team's own row on the other pages is shown under its friendly name, but the leaders list never swapped it.
- Changed: on League Leaders (the TV board, the page and the phone panel) the team being shown uses its friendly name (the name in the link, or the Admin name), and any other club team that leads, or is level, uses its Admin name from Our teams. Rival clubs keep their RFU names. "Rank" lines were already using the friendly name.
- Not changed: the league table itself and other pages (they already show the friendly name for the team shown).
- Request limit: no change.
- Tests: new test (best attack shows The Vandals, not Ivybridge II; works with no name typed; another club team leading shows its Admin name; a rival keeps its RFU name; level leaders listed by Admin name); it fails on the old code. The existing tests pass.
- Docs: none - the Documentation does not describe how leader names are chosen.
- Not promoted: DEV only until the owner says promote.

v3.39.6 - League Leaders pages are kept at the edge
- Owner observation (18-Nov-2026): 24 hours after the last PROD deploy, the Usage "Pages cut off" panel showed 623 League Leaders builds and almost nothing for the other rotating pages (Fixtures, Match, team page), although all four pages rotate for three teams.
- Cause: finished pages are kept at the edge (the rest of the UK day Monday to Friday, 30 minutes at weekends) only for the Match Centre, Fixtures, Match and team pages (and the Welcome page). League Leaders (view=leaders) was not on that list, so it was built from scratch on every request; each rotating screen plays it for every team on every turn.
- Changed: view=leaders is kept like the other pages. It is built about once per team per day on weekdays (per 30 minutes at weekends), and the kept copy is dropped on a new release or an Admin change (the key holds the version, the team list and the time Admin was saved). A screen name or screen ID (screen=, sid=) does not make a separate copy.
- Freshness: League Leaders can be up to that old, the same as results on Fixtures and the Match page already can.
- Request limit: lower. A kept page is served with no outside calls. Leaders was the page doing the most builds, so this should cut the CPU used by rotating screens noticeably; not measured on PROD yet (the owner plans to run a DEV screen for 24 hours to compare).
- Tests: new test (first request builds, the next one is served from the kept copy even with a screen name and ID, another team builds its own, other views unchanged); it fails on the old code. The existing tests pass.
- Docs: none - the Documentation does not describe which pages are kept.
- Not promoted: DEV only until the owner says promote.

v3.39.5 - Setup page fits an iPad screen
- Owner reports (17-Nov-2026, testing on an iPad): the footer had gone completely; and each time the page refreshed (code not used) it dropped down slightly.
- Cause (footer): the page was as tall as 100vh. On an iPad the browser toolbar makes the visible screen shorter than 100vh, and the page does not scroll, so the bottom of the page (the version line) was cut off. The earlier overlap came from the same cause with the fixed line.
- Cause (dropping): the page is centred in its height, and the height moved with the toolbar each time the page reloaded; the QR code box also had no size until the code was drawn.
- Changed: the setup page is now fixed to the visible screen (top, bottom, left and right at 0) so its height always equals the visible area; the content is centred above the version line, which is last. The QR box has its full size from the first paint.
- Request limit: no change.
- Tests: the setup browser test checks the page is fixed to the screen and the same height, and that the QR box has its full size; measured at 1180x820, 820x1180 and 1366x1024. Not tested in Safari itself (not available here): the owner's iPad is the real check. The existing tests pass.
- Docs: none - the Documentation does not describe the setup page layout.
- Not promoted: DEV only until the owner says promote.

v3.39.4 - Version line last on the TV setup page
- Owner report (17-Nov-2026): the version overlapped other text at the foot of the setup page and should be much smaller; it should be the last thing on the page.
- Changed: the version line (The Stats Board v3.39.4 · date) is now the last element of the page in normal flow (it was fixed to the bottom edge, so on some screens it could land on the countdown line). It is smaller (1.6% of the screen's short side) and sits below the countdown line with its own space; the page keeps the footer centred and the content centred above it.
- Request limit: no change.
- Tests: the setup browser test now checks the version line is below the countdown line, does not overlap it and is inside the screen; the page was also measured at 1920x1080, 1366x768, 1280x720, 1024x600 and the two iPad sizes in landscape and portrait. The existing tests pass.
- Docs: none - the Documentation does not describe the setup page footer.
- Not promoted: DEV only until the owner says promote.

v3.39.3 - Version on the TV setup page
- Owner request (17-Nov-2026): the setup screen should show the app version in the footer.
- Changed: the TV setup page (/setup) shows "The Stats Board v3.39.3 · 17-Nov-2026" centred at the foot, in a larger size than the small "Powered by" line (which is hidden on this page so the version is not shown twice), so it can be read across a room when checking which release a screen is on.
- Request limit: no change.
- Tests: the setup browser test checks the footer line shows once, is visible and has the version and date; the existing tests pass.
- Docs: none - the Documentation does not describe the setup page footer.
- Not promoted: DEV only until the owner says promote.

v3.39.2 - Quick setup: a clear message when a code was not picked up
- Owner request (17-Nov-2026): how to tell a phone user that a code has expired (option 2 chosen: a message on the phone, no new storage writes).
- Changed: after Send to screen the phone checks every 3 seconds whether the screen collected it. After about 20 seconds without confirmation it shows "Not confirmed yet", the code to check against the screen (482 719 style) and a note that a waiting screen gets a new code every 5 minutes, with an "Enter a different code" button to /pair. It keeps checking for about a minute: if the screen confirms late (the settings store can take up to a minute to show a collected code) the message changes to "Screen linked" and the button goes.
- Not done (and why): the screen telling the server about each code so the phone could be told at once. That is one settings-store write per code per waiting screen (about 288 a day for a screen left waiting) against 1,000 writes a day on the free plan.
- Request limit: no change (the same check as before, a little earlier message).
- Tests: new browser test for the unconfirmed message, the button and the late confirmation; the existing tests pass.
- Docs: Setting up a clubhouse screen
- Not promoted: DEV only until the owner says promote.

v3.39.1 - Fewer screen checks, one Usage line per screen
- Owner request (17-Nov-2026): after reviewing how often screens check in, trim the traffic; and show only the most recent page and contact on Usage, not four rows per screen.
- Changed: a running rotating screen now asks for its own address every 5 minutes (was 2), so an Admin change, a new release or a Kick out reaches it within about 5 minutes (the first two were "about 2 minutes" in v3.37.23 and v3.39.0). This is the only regular traffic a screen makes.
- Changed: the list of paired screens is kept in memory for 60 seconds by each running copy of the site (the settings store can take about that long to show a change anyway), so screens that reach the same copy share one read. Admin, the phone page and pairing always read fresh. A failed read counts as "not kicked", so a storage problem never blanks a screen.
- Changed: the phone address is now /pair (was /p), so the setup page says "go to thestatsboard.co.uk/pair and enter 482 719" and the QR code opens /pair/<code>. /p and /p/<code> still work and are behind the PIN too.
- Changed: One page for one team now lists every team in Admin, Our teams, including a team switched off there (hidden from the Match Centre and the rotation), marked "(hidden from screens)", so a hidden team can still have its own single-page screen. The phone page says teams come from Admin, Our teams and must be added there first.
- Changed: the code now lasts 5 minutes (was 10) and the TV shows a countdown ("This code expires in 4:32"); when it runs out the page gets a new code by itself instead of showing a button (it only reloads once the site answers, so an offline screen retries later). A refreshed page checks every 15 seconds instead of 5, so a screen left waiting costs about 5,800 reads a day at most (6% of the free allowance); a first code still checks every 5 seconds (60 reads in its 5 minutes).
- Changed: Usage, Named screens shows one line per screen: the page it showed last, its total loads and when it was last seen (it was one line per screen and page).
- Request limit: lower than v3.39.0. A rotating screen makes at most 288 checks a day (was 720), each with at most one settings read plus one screen-list read, and the list read is often served from memory. 10 rotating screens are at most about 5,800 reads a day of the 100,000 free.
- Tests: the phone tests use /pair and check the old /p addresses still work and are behind the PIN; the self-reload test now uses 5 minutes (one check in 5 minutes, reload at the next); the kick-out browser test waits for the 5-minute check; new check that repeated kicked-screen requests read the list once, and that Admin always reads fresh; Usage card test for one line per screen. The existing tests pass.
- Docs: Setting up a clubhouse screen
- Not promoted: DEV only until the owner says promote.

v3.39.0 - Paired screens: unique IDs and Kick out
- Owner request (17-Nov-2026): a way to kick a screen out from Admin so it goes back to the QR code; paired screens must be unique even if names match.
- New: every pairing makes a random 12-character screen ID (checked against the list for a clash) that travels in the screen's link as sid=. The screen's label is the name typed (or "Screen") plus the last 4 characters of the ID, so two screens called Bar show as "Bar k7f2" and "Bar 09ae" on the Admin and Usage pages. The phone page warns when a name is already in use.
- New: Admin, Paired screens lists each screen (label, what it shows, when paired). Kick out (two taps) marks the ID; Remove then clears a kicked-out screen from the list. The list is kept in the settings store under one key (up to 60 screens; the oldest kicked-out ones are dropped to make room).
- Kick out works like this: a rotating screen checks for changes every 2 minutes and now treats a redirect to the setup page as "go back to setup"; Match Centre and single pages ask on every load and refresh (their refresh frame answers "kicked", and the page goes to /setup?reset=1). /setup?reset=1 clears the saved link and shows a new code.
- Screens paired with v3.38.0 have no ID and cannot be kicked from Admin (use /setup?reset=1 on the screen). A copied link carries the ID, so kicking out stops copies too.
- Request limit: a screen with an ID adds one settings-store read to each Match Centre or single-page load and to each 2-minute rotator check (the rotator's own pages carry no ID, so they are unchanged). That is one extra subrequest of 50 on those requests. Free allowance 100,000 reads a day: one screen on the rotator is about 720 reads a day.
- Tests: new API test (unique IDs across 30 pairings with the same name, PIN on the list and kick, remove only after kick, kicked links redirected on the rotator, /tv, Match Centre and refresh frame, malformed IDs ignored, 60-screen limit, Admin section present); new browser test (a kicked rotator goes to /setup?reset=1 at its next check, a live one stays; a refresh frame answering "kicked" sends the page to setup). The existing tests pass.
- Docs: Setting up a clubhouse screen
- Not promoted: DEV only until the owner says promote.

v3.38.0 - TV quick setup (QR code pairing)
- Owner request (17-Nov-2026): set up a TV screen without typing on the TV; a screen name in the link so the Usage page can show the screen is connected. Codes are 6 digits.
- New: /setup on a TV shows a branded page with a QR code and a 6-digit code. On the phone the QR code opens /p/<code> (or /p and the code), behind the club PIN like the other admin pages. The person chooses Rotating screen, Match Centre or One page for one team (team and page from Our teams) and may name the screen. The TV polls every 5 seconds, collects the link, shows "Screen linked", saves the link in its own browser storage and starts it. Later visits to /setup go straight to the saved link; /setup?reset=1 pairs again.
- Security: the phone sends a choice, never a link; the worker builds the link from the checked choice (team must be in Our teams, page must be a TV page, name cut to letters, numbers, spaces, dots, dashes, 24 characters). The code is stored in the settings store for 10 minutes and works once (the TV deletes it when it collects it). The TV only accepts a link that starts with a single "/". /p and /api/pair-send need the club PIN (same lock-out as the other admin pages); /setup and /api/pair are public like the TV screens. Polling is rate limited (400 a minute per visitor).
- Screen name: the rotating screen now reads ?screen=Name and adds it to every page it plays, so those loads show by name on the Usage page (before, only single-page links could carry a name).
- QR code: drawn in the TV's own browser (about 10 ms, too much CPU for a free-plan request). Library qrcode-generator 1.4.4 (MIT licence, notice in the code), 20 KB, inside the worker file.
- Request limit: /setup makes no outside calls. Each poll is its own request with one settings-store read (a delete when collected). A TV waits at most 10 minutes then stops polling and shows a button for a new code, so an unattended TV makes about 120 reads, not a stream. Settings store free allowance is 100,000 reads and 1,000 writes a day; one pairing is one write. The page views of the website itself are unchanged.
- Tests: new API test (PIN needed, 6-digit codes, single use, 10-minute expiry, bad team/page/link refused, screen name cleaned, rotator frames carry the screen); new browser test (QR code drawn and its content checked, TV collects the link and starts it, saved link, reset, off-site links ignored, expiry stops polling, phone page sends the choice). The QR code was also decoded from a screenshot with a QR reader. The existing tests pass.
- Docs: Setting up a clubhouse screen
- Not promoted: DEV only until the owner says promote. A DEV screen also needs the DEV PIN once.

v3.37.27 - League Leaders shows which team it is for
- Owner request (17-Nov-2026): the League Leaders page did not say which team it relates to.
- Changed: the line under League Leaders now starts with the team name in bold, then the league, for example "Ivybridge 1XV · Regional 2 South West". It uses the same friendly name as the other pages (the team name from the feed if no friendly name is set). Mobile and TV. The header still shows the trophy and not the club crest, so nothing implies the club is a leader.
- Request limit: no change.
- Tests: new test for the team name in bold on both layouts (fails on the previous release); the existing tests pass.
- Docs: none - the Documentation does not describe this page's heading.

v3.37.26 - TV rotation always starts on the first slide
- Owner reports (17-Nov-2026): the screen still started on the 3rd slide, and on a signage playlist it started on slide 6, so it was starting in random places.
- Cause: v3.37.25 waited only 10 seconds for the first page in the list. The Match Centre (first) is the slowest page to build, often more than 10 seconds when it has to be built fresh, so the screen gave up on it and started with whichever page happened to be ready.
- Fix: the screen now always begins on the first page in the list and shows the logo until it is ready. Only if that page fails to load (no answer in 30 seconds) does it begin on the first page that is ready, so a broken page cannot hold the screen up.
- Request limit: no change.
- Tests: the order test now covers a first page that takes 15 seconds to load and a first page that never loads; the first fails on v3.37.25 with the same symptom (starting on the 2nd page) and passes now. The existing tests pass.
- Docs: TV rotation (one rotating link)

v3.37.25 - TV rotation: list order from the first round, steadier timing
- Owner report (17-Nov-2026): the Match Centre is not always shown the first time round, and the timing seems off, with the rotation going round a few slides before the Match Centre appears.
- Cause: the screen started on whichever page was ready first and skipped any page that had not finished loading when its turn came. The Match Centre is the heaviest page and the slowest to load, so it was usually skipped in the first round and only appeared the next time round. Skipped pages also made the first rounds shorter than the total shown in Admin.
- Fix: the first page in the list is shown first (if it is not ready within 10 seconds the first ready one goes ahead). During the first 25 seconds the screen waits for a page that has not loaded yet instead of skipping it (the page on screen stays a little longer), so the first round follows the list. After that, or for a page that has failed, a page that is not ready is still skipped so the screen never stalls. Each page is also timed from when the previous one was due to end, so small delays no longer add up round after round.
- Request limit: no change.
- Tests: new test with the Match Centre as the slowest page (the first round must follow the list and each page must stay its set time); it fails on the previous release. The existing tests pass.
- Docs: TV rotation (one rotating link)

v3.37.24 - TV rotation strip: dots in the centre
- Owner report (17-Nov-2026): the dots could not be seen on the test site.
- Fix: the orange Test environment badge sits in the bottom right corner above everything and covered the dots, which were also at the right. The dots now sit in the centre of the strip (page name on the left, progress line along the top). The live site has no badge, so nothing else changes there.
- Request limit: no change.
- Tests: the existing strip tests pass.
- Docs: TV rotation (one rotating link)

v3.37.23 - TV rotation reloads itself when something changes; Test environment badge once
- Owner requests (17-Nov-2026): a screen that is already loaded should notice Admin changes by itself, and the Test environment badge was showing twice.
- Changed: every 2 minutes the rotator asks for its own address again (one small request, no outside calls). If the pages, seconds, theme, strip options or the release number are different from what it loaded with, it reloads itself, so a change in Admin or a new release shows on the screen within about 2 minutes with nobody touching it. The reload shows the logo screen briefly. A PIN page or an error is ignored (no reload). On the test site the orange Test environment badge was drawn by the rotator and again by each page inside it, now that the pages sit above the bottom strip; the pages inside no longer draw it.
- Request limit: one small request per screen every 2 minutes, with no outside calls.
- Tests: new tests for the self reload (unchanged, changed, PIN page) and the badge in a frame; the existing tests pass.
- Docs: TV rotation (one rotating link)

v3.37.22 - TV rotation in Admin shows team crests
- Owner request (17-Nov-2026): use the team crests on the Admin TV rotation page.
- Changed: each team's header on the Admin, TV rotation page now shows its crest in place of the round initials badge. Crests come through the same /api/crest copy the rest of the site uses (kept for a day, so it costs nothing extra), and a team whose crest cannot be loaded keeps its initials badge. The Match Centre group keeps its badge.
- Request limit: no change to the public pages.
- Tests: the Admin TV test checks a crest is shown and that a missing crest keeps the badge; the existing tests pass.
- Docs: TV rotation (one rotating link)

v3.37.21 - TV rotation: separate page name option, strip no longer covers the pages
- Owner request (17-Nov-2026): the page name should be a separate option from the dots and progress line, and the strip was conflicting with things at the bottom of the pages.
- Changed: Admin, TV rotation now has two switches, Show the page name and Show dots and a progress line, each off by default. A screen that already had the old single switch on keeps showing both. When either is on, the pages are drawn in the space above a thin strip along the bottom of the screen, so nothing on the page (footers, notes, Message us) is covered; with both off the pages fill the whole screen as before.
- Request limit: no change.
- Tests: new test for the four combinations on a TV and a phone preview (no overlap); the existing tests pass.
- Docs: TV rotation (one rotating link)

v3.37.20 - Test release for the TV screens
- Owner request (17-Nov-2026): a small change to check that screens pick up a new release on their own and update their pages together.
- Changed: nothing visible except the version in the footer of every page. Behind the scenes: none.
- Request limit: no change.
- Tests: the existing tests pass.
- Docs: What's new

v3.37.19 - TV rotation: total time in Admin, pages update together after a release
- Owner requests (17-Nov-2026): the Admin TV rotation page should show how long one full round lasts (for digital signage), and after a release the rotator showed a mixture of old and new pages for several minutes.
- Changed: Admin, TV rotation now has a box under the link, One full round lasts, with the total in minutes and seconds, in plain seconds and the number of pages. It counts only pages that are switched on (and teams that are shown) and updates as you change the list, before saving. Each page inside the rotation now reports the release it was built by; when one comes back newer than the others, the rotator refreshes the other pages at once, one every 4 seconds, instead of waiting for each page's own 5 minute timer. A page that arrives older than a newer one is asked for again after 4 seconds.
- Request limit: no change per page. The refreshes are spread 4 seconds apart, the same spacing the pages use when the screen first starts.
- Tests: x_tv_version checks all four pages are refreshed within 16 seconds of the first newer one (it fails on the old rotator); the Admin TV test checks the total matches the summary.
- Docs: TV rotation (one rotating link), What's new

v3.37.18 - TV Match Centre: no Message us link
- Owner report (17-Nov-2026): a "Message us" link showed on the Match Centre on a TV.
- Cause: the Match Centre frame of the TV rotator was asked for as a plain Match Centre page (view=stack), which is also what a phone gets, and phones are shown the Message us link. The other TV pages already carry layout=tv, which keeps the link off.
- Changed: the rotator now asks for the Match Centre with layout=tv as well. The page is otherwise the same (only the home-screen shortcut address inside it differs). Phones and the normal Match Centre link are unchanged.
- Request limit: no change.
- Tests: x_usage_cut checks the rotator asks for the Match Centre with layout=tv; the rotation test still passes.
- Docs: What's new

v3.37.17 - Match Centre: Last result text centred
- Owner request (17-Nov-2026): on the Match Centre TV columns the Last result text was not centred in its box (the team badge sat beside it and pushed the text off the centre line).
- Changed: the Last result label, score and opponent line are now centred on the box, and the badge sits at the left edge (a little smaller so it keeps clear of the text).
- Request limit: no change (styling only).
- Tests: the existing page tests still pass.
- Docs: What's new

v3.37.16 - Usage panel clean tally; mistyped addresses show a not-found page
- Owner request (17-Nov-2026): the Pages cut off panel mixed rows from three versions and could not be read; a mistyped address always landed on the Ivybridge table.
- Changed: the start and done points now carry the version that wrote them (last column), and the panel counts only those, so it starts a clean tally with this release. Any address the site does not answer (for example /ivybridge or /ivybridge/tvv) now shows a "Page not found" page with a button to the welcome page (status 404) instead of the default team table. Real addresses, the API, form posts and /<club>/tv are untouched.
- Also: the test-site PIN now lasts 30 minutes from the last page visit, not 30 minutes from sign-in. A page request with a valid sign-in that has under 25 minutes left gets a fresh 30-minute cookie, so a screen that keeps reloading its pages is not asked for the PIN again, while a device left alone for 30 minutes still is. Deploys never signed anyone out (the session secret is kept in KV); the 30-minute limit was what brought the PIN back. The live site is unaffected.
- Request limit: no change (no outside requests or cache lookups added).
- Tests: x_usage_cut now checks the version tag, that the panel counts only tagged points, that mistyped addresses get the not-found page, that the real addresses are still served, and that the test-site PIN renews while a device is active, expires when idle and is never set on the live site.
- Docs: Setup and deployment, Admin guide, What's new

v3.37.15 - Cosmetic: Match Centre centring, fixtures bar removed, background glow on Match Stats and Leaders
- Owner request (17-Nov-2026): the "last checked" and "Updated" times had no date, and the pages said "refreshes hourly" although weekday pages are kept all day; Match Centre Last result and Table were left aligned; the colour bar down the left of the TV Fixtures page looked unlike the rest of the site; Match Stats and League Leaders lacked the green background glow the team page has.
- Changed: Match Centre (TV columns) now centres the Last result and the Table position in each team column. The left colour bar is removed from the TV Fixtures page. Match Stats and League Leaders (TV and phone, dark theme) now use the same soft green corner glow as the team page. The Updated / Last updated / last checked times add the day when it is not today ("Yesterday 21:03", "15 Nov 21:03"), and the "refreshes hourly" wording is removed because a kept copy can be up to a day old on weekdays.
- Also: Usage page, Teams people look up showed only the team number when a lookup that carries no name (the team builder) was the busiest row for that team; a row with a name now wins.
- Request limit: no change (styling only).
- Tests: the existing page tests still pass.
- Docs: What's new

v3.37.14 - Usage: count background rebuilds
- Owner report (17-Nov-2026): with TV screens rotating for five minutes the Pages cut off counts did not move.
- Cause: screens mostly receive the kept copy, and when it goes stale the page is rebuilt in the background, which was not marked. Only builds a visitor waited for were counted.
- Changed: the background rebuild of a stale kept copy now writes the same start and done points. Served-from-copy requests are still not counted.
- Request limit: no outside requests or cache lookups added; a few more small writes per rebuild.
- Tests: the existing x_usage_cut checks still pass (a background rebuild only happens at weekends, so it is not exercised in the test rig).
- Docs: Admin guide, What's new

v3.37.13 - Usage: pages cut off fix
- Owner report (17-Nov-2026): on the test site the Pages cut off panel showed Match Centre, Fixtures, Match Stats, Leaders and Feedlog as 100% cut off although the pages had shown.
- Cause: "finished" was taken from the full visit record, which is written after the page is sent, so it was missing for pages that did show; and club pages such as Feedlog are only recorded after sign-in, so they could never count as finished.
- Changed: a small "done" point is now written the moment the page is built (before the heavier visit record), and "cut off" is started minus done. Club pages (Feedlog, Admin, Usage, Docs) are no longer marked. Counts from v3.37.12 are not comparable and can be ignored.
- Request limit: still no outside request or cache lookup. Cost: one more small write per page build.
- Tests: x_usage_cut now also checks the done marker is written once after the start, and that Feedlog gets no start marker.
- Docs: Admin guide, What's new

v3.37.12 - Usage: pages cut off
- Owner request (17-Nov-2026): the Cloudflare Metrics page cannot say which page failed with Error 1102, so the site should show it.
- Cause of the gap: a page that Cloudflare stops part-way never finishes, so it never reaches the visit counter and cannot report itself.
- Changed: just before a page is built (not when it is served from the kept copy) the site writes one small "start" point, with the same visit counting method as before. The Usage page has a new "Pages cut off" panel: per page type, how many builds started, how many finished, and the difference. It follows the Count visits switch (off means no start points either).
- Request limit: nothing here is an outside request or a cache lookup, so it cannot use any of the 50 per visit. Cost: one extra small write per page build and well under a millisecond of CPU. The counts are read back with the same Cloudflare token as the rest of the Usage page.
- Tests: x_usage_cut checks a page build writes exactly one start point, a data request writes none, the Usage page carries the cut-off panel, and the outside-request count of a page visit is unchanged.
- Docs: Admin guide, What's new

v3.37.11 - CPU savings: the TV dashboard skips work it does not show
- Owner request (16-Nov-2026): build the page in stages after a cold start, to stop Error 1102 on the free plan.
- Looked at first: the team dashboard is one large piece of code that builds the table, results and side panels together, and a cold request costs two to three times a warm one mostly because the code has to be read and warmed up the first time. Splitting that safely, and having it help, needs the real Cloudflare Metrics (which pages fail and when). Not built yet.
- Changed (a safe first step): the TV layout of the team dashboard hides In the mix, Around you, Luck check and League leaders, and since v3.37.5 it no longer shows the Win Predictor, but it was still working all of them out. It now skips that work (TV pages without format=...). Phone, tablet and data requests are unchanged.
- Measured: no difference with the sample feed (7.3 ms before and 7.5 ms after, within noise) because the sample has no Win Predictor data. On the live site this removes the Win Predictor calculation and its shared-cache writes from every TV page build.
- Tests: all existing tests pass; x_cpu_avg.mjs averages 80 requests for steadier timings.
- Docs: What's new
v3.37.10 - CPU savings (Error 1102 on the free plan)
- Owner report (16-Nov-2026): a lot of CPU errors on the live site in the last 12 hours. The site is on the free plan (10 ms of working time per request) and the owner prefers pages to be made cheaper rather than paying.
- Found by timing each page with the sample feed (new x_cpu_bench): the team dashboard was the most expensive page, and a large part of that was dates being parsed again and again (every list, key and comparison) and a new date formatter being built on every call.
- Changed: each match's date is now worked out once per page and reused, and the "which London day" formatter is built once and shared. Nothing on screen changes.
- Measured with the sample feed (warm, one request): TV dashboard 11.6 to 6.8 ms, Match Stats 7.9 to 5.6 ms, Opposition report 9.0 to 6.5 ms, Fixtures 4.9 to 3.8 ms, phone dashboard 9.8 to 8.7 ms. These are a laptop-style test, not Cloudflare's own numbers, so judge by Cloudflare Metrics after it is live.
- Not fixed here: the first request after a quiet spell (a "cold" start) still costs several times more than a warm one, so some 1102s can remain right after a deploy or a long quiet period.
- Tests: all existing tests pass; x_cpu_bench.mjs prints the timings for next time.
- Docs: What's new

v3.37.9 - TV rotation: stronger zoom lock for iPhone
- Owner report (16-Nov-2026): after v3.37.8 pinch-zoom still worked on the TV preview on an iPhone.
- Cause: iPhone Safari ignores the viewport zoom lock, so v3.37.8 alone was not enough.
- Changed: the TV link also cancels two-finger touches and double-tap zoom, sets the touch rule iOS respects (pan only) and cancels the pinch gesture on the document itself. A real TV is unaffected.
- Tests: x_tv_rotate checks these handlers are present. They need a real iPhone to prove, so check Preview on one.
- Docs: TV rotation (one rotating link), What's new

v3.37.8 - TV rotation: no pinch-zoom on phones
- Owner report (16-Nov-2026): pinching to zoom the TV preview on an iPhone made Safari show "Web Page Crashed"; the preview restarted from the beginning first.
- Cause: the preview draws every page at 1920 x 1080 and shrinks it. Zooming makes Safari redraw those large pages at a huge size and the phone runs out of memory, then the page reloads and does it again.
- Changed: the TV link no longer zooms (viewport locked to scale 1, touch zoom and the iOS pinch gesture switched off). The pages cannot be touched through the preview, so nothing else changes. A real TV is unaffected.
- Tests: x_tv_rotate checks the viewport locks zooming and the pinch gestures are cancelled.
- Docs: TV rotation (one rotating link), What's new

v3.37.7 - TV rotation: always load the current release
- Owner report (16-Nov-2026): Preview on a phone still showed the previous League table layout after v3.37.6 was deployed.
- Changed: every page address the TV rotation loads now ends with the release number (_v=...), so a phone or TV browser that kept an older copy of a page asks for a fresh one after each release. Nothing else changes, and it adds no outside calls.
- Tests: x_tv_rotate checks each page address in the TV plan carries the release number.
- Docs: TV rotation (one rotating link), What's new

v3.37.6 - TV screen: loading message shows the logo
- Owner request (16-Nov-2026): the loading message should show the Stats Board logo so it is obvious what is loading.
- Also changed: the TV League table page now fills the whole screen. The header sits at the top, the Season snapshot is a single line across the bottom (win rate, current run, home and away record, biggest win, worst defeat) and the table takes the full width and all the spare height. When the league has 20 clubs or fewer, rows get taller and club names, numbers, crests, the next-match pill and the snapshot line get bigger. Leagues with more clubs keep the fit-to-screen sizing.
- Changed: while the TV screen link is starting up (and on the "nothing is switched on" message) it now shows the Stats Board logo and name above the word Loading. The logo is the app icon the site already serves, so there are no extra outside calls.
- Tests: x_tv_rotate checks the loading screen has the logo and name.
- Docs: TV rotation (one rotating link), What's new

v3.37.5 - TV League table: no repeated information
- Owner request (16-Nov-2026): the TV pages should not repeat each other now that they rotate.
- Changed: on the TV layout only, the League table page drops the top tiles, Recent form, Latest results and Next fixture panels (these live on Next game, League Leaders and the Fixtures board). The table takes the room, with a Season snapshot at the side (win rate, current run, home and away record, biggest win, worst defeat). The header shows a NEXT MATCH pill (opponent, Home/Away, This Thursday / Next Sunday wording) and the opponent's row in the table is shaded light grey with a NEXT MATCH tag. Fixtures board, Next game, League Leaders and the phone and desktop layouts are unchanged.
- No extra outside calls: the page makes the same requests as before (13 in the test feed for TV, 4 for phone), and the rotator still makes none.
- Tests: new x_nm_check covers the TV page (no tiles, pill, one tagged row, snapshot only, no scrolling) and that the phone layout keeps everything.
- Docs: TV rotation (one rotating link), What's new

v3.37.4 - TV rotation: phone preview shows the TV layout
- Owner request (16-Nov-2026): Preview on a phone showed the phone layouts, which do not suit TV pages.
- Changed: when the TV link is opened in a window narrower than 1280 pixels (a phone or small tablet), every page is drawn at a full 1920 x 1080 TV size and the whole stage is shrunk to fit and centred, so the pages use their TV layouts. Real TVs and desktop windows 1280 wide or more are untouched. A short note under TV rotation explains the shrunk-down preview.
- Tests: x_tv_rotate now also checks that a 390-wide phone gives the pages a 1920-wide window, scales the stage to fit, and that a TV-size window is not scaled.
- Docs: TV rotation (one rotating link), What's new

v3.37.3 - TV rotation: one line per page on phones
- Owner feedback (16-Nov-2026): each page could be on one line on a phone.
- Changed: on phones each page row is one line: on/off switch, name, order arrows (stacked), seconds stepper and a cross to remove. Desktop is unchanged.
- Tests: TV admin check (now clicks the team switch directly so the fixed save bar cannot cover it).
- Docs: What's new

v3.37.2 - TV rotation: phone spacing
- Owner feedback (16-Nov-2026): spacing was out on mobile in the TV rotation list (the Show switch dropped under its label, page controls wrapped untidily).
- Changed: on phones each team header shows its name, then one line with the up/down arrows and the Show switch together; each page is two tidy lines (switch and name, then order arrows, seconds and Remove). Desktop is unchanged.
- Tests: TV admin check.
- Docs: What's new

v3.37.1 - TV rotation: clearer name, Dark/Light fix
- Owner feedback (16-Nov-2026): "Screens" and "TV screen" side by side in the Admin menu were confusing, and Dark/Light stacked oddly on a phone.
- Changed: the Admin section is now called TV rotation (menu, heading, Documentation). The Dark/Light choice stays on one line on phones.
- Tests: Admin check, TV admin check.
- Docs: TV rotation (one rotating link), What's new

v3.37.0 - TV screen: one rotating link
- Owner request (16-Nov-2026): one short link for a clubhouse TV that rotates the existing pages, controlled from Admin.
- Added: /<club>/tv (and /tv) plays the Fixtures board, Match Centre, Next game, League table and League Leaders in turn with a crossfade. Admin has a new TV rotation section: pages grouped by team, per-team Show switch, per-page switch, order, seconds (5 to 120), Remove, add one or add all, whole-team order, theme, optional page name/dots/progress strip, and an off-by-default switch to add new teams automatically. Settings are kept per club.
- 50-call rule: the rotating page makes no outside calls; every page is its own request and budget, starts 4 s after the last, and shows only when ready. A page that fails or does not settle in 30 s is skipped and retried. Each page refreshes about every 5 minutes. The route skips the seasons lookup.
- Not built: a "skip a page with nothing to show" switch (only failed loads are skipped). Preview in Admin needs the changes saved first.
- Tests: t_v3370 (route, club check, settings clean-up, hidden/off teams, auto-add, escaping, zero outside calls, maintenance); x_tv_admin_ui (add, remove, move, save); x_tv_rotate (stagger, never shows an unready page, one frame at a time).
- Docs: TV rotation (one rotating link), What's new

v3.36.3 - Fixtures board header: team name larger than the heading
- Owner request (16-Nov-2026): after v3.36.2 the team name should be larger than the season heading.
- Changed: on the season Fixtures TV board the team name is now the larger line (bold, white, 4.8% of the screen height) and "2026-2027 Season Fixtures" sits under it, smaller (3.2%). The two lines together are still shorter than the crest, so the header height and the rows below do not move. Only this board changes; League Leaders and other headers are untouched.
- Tests: header check now also requires the team name line to be larger than the heading; clipping and alignment checks pass at all six TV sizes.
- Docs: What's new
v3.36.2 - Fixtures board header: team above the heading, no club name
- Owner request (16-Nov-2026): on the season Fixtures TV board the team name reads better above the "2026-2027 Season Fixtures" heading, and the club name on the right is not needed.
- Changed: the team name now sits above the heading (same size and colour as before), and the club name is removed from the top right. The clock and date stay where they were. The header keeps the same height, so the rows below do not move. Branding option D otherwise unchanged (edge stripe, crest, last checked line).
- The club= link setting is still accepted and still used elsewhere; it just no longer prints on this board.
- Tests: new check that the team comes before the heading and the header has no club name; clipping and alignment checks pass at all six TV sizes.
- Docs: What's new
v3.36.1 - Message us link moved into the page footer
- Owner request (16-Nov-2026): on phone pages the small Message us link floated at the bottom right and overlapped the content.
- Fixed: the link is now part of the page's own footer, centred under the version line, so it scrolls with the page and never sits over a game, table or button. Where it shows is unchanged: phone and tablet team pages only, never TV screens, the Links page or the app shell, and only while the Message form switch is on.
- Tests: new phone check at four widths that the link covers no content and the page does not scroll sideways (it fails on the old floating link); the existing link-presence tests still pass.
- Docs: What's new
- Parked idea closed: the picture-card WhatsApp share is not wanted (owner, 16-Nov-2026); the text message stays as it is.
v3.36.0 - Welcome page kept ready-made
- Owner question (16-Nov-2026): why the Welcome page was slow on the Usage page (about 280 ms typical, 0% ready made) when the other pages take about 7 ms.
- Cause: the Welcome page was the only page not kept at the edge, so it was rebuilt, and the saved settings read, on every visit. Recent teams are held in each browser (localStorage), so the page itself is the same for everyone.
- Changed: the bare address is now kept like the other pages, for the rest of the UK day on weekdays (30 minutes at weekends). The key holds the version, theme, other link settings and the time Admin was last saved, so a release or any Admin change (including a Home notice) shows at once. Light and dark are kept separately.
- Unchanged: Maintenance mode is checked before any stored page, so the Back soon page always wins, and the Welcome page returns as soon as it is switched off. The maintenance page itself is never stored.
- Tests: second visit is a stored copy, light and dark kept apart, no recents in the page, Admin notice added and removed at once, next UK day rebuilt, team links unaffected, maintenance on and off with a stored copy.
- Docs: What's new
v3.35.2 - Win Predictor heading now reads Win Predictor / Game Difficulty
- Owner request (15-Nov-2026): soften how blunt the bar can look when a team is clearly the underdog.
- Changed: the small heading above every Win Predictor bar (Match Centre and Competition table) now reads WIN PREDICTOR / GAME DIFFICULTY. The switches (whole site and per team) are unchanged and still cover the bar.
- Tests: the heading text is checked on Modern and Classic, and the fit and alignment checks still pass with the longer heading.
- Docs: What's new
v3.35.1 - Underdog lines removed, Win Predictor bars line up
- Owner request (15-Nov-2026): remove the motivational messages everywhere and from Admin, because with text below the bar the Win Predictor did not line up across the Match Centre panels.
- Removed: the underdog lines, the Underdog line switch and the Underdog lines list in Admin (Screens). Anything saved for them is ignored. The Opposition report and WhatsApp message are unchanged (they never carried them from v3.34.2).
- Kept: the Win Predictor switch under Screens (whole site) and the per-team Win Predictor switch under Our teams. Kept: the 80/20 and 85/15 limits and the Early season note on TV screens.
- Alignment fix: the Early season note now keeps its row on every Match Centre panel (empty when a team has eight or more games), so the bars sit at the same height on every panel whether or not a note shows.
- Kept from v3.35.0: the fix for Admin, Site status, Manage lines, where adding a new pun line replaced every letter "s" with a space.
- Tests: no underdog code or settings left, Admin has no underdog switch or list, the note slot is present on every compact bar, the Match Centre fit check now mixes panels with and without the note, and the switches still work.
- Docs: What's new
v3.35.0 - Underdog lines editable in Admin
- Owner request (15-Nov-2026): see and amend the Win Predictor motivational messages.
- Admin, Screens: a new Underdog lines list under the Underdog line switch. Edit any line, delete it, add new ones (up to 20, 100 characters each) or restore the default eight. Press Save changes to keep edits. With no lines left, nothing is shown. Duplicates and angle brackets are dropped.
- Each fixture still gets the same line every time (picked from the fixture), so adding or removing lines can change which line a fixture shows.
- Fix found on the way: in Admin, Site status, Manage lines, adding a new pun line replaced every letter "s" in it with a space (the Add button read the text through a broken pattern). It now keeps the text as typed. The new Underdog lines list uses the correct pattern.
- Edits show straight away on the Match Centre: its 15-minute saved copy of each team's summary now changes when the lines or the switch change.
- Tests: Admin shows the default lines, saves and returns edited lines, caps at 20 and 100 characters, removes duplicates and angle brackets, keeps an empty list as empty, and defaults for settings saved before this release; a real underdog fixture uses the saved lines and shows none when the list is empty.
- Docs: Admin guide, Win Predictor
v3.34.2 - Early season note and underdog line on TV screens only
- Owner request (15-Nov-2026): show the note and the motivational line on TV views only.
- The "Early season: based on N games each" note and the underdog line now show only on wide screens (900 pixels and up, the same cut-off as the other TV-only items) and are only slightly larger there, kept small so they never push anything out of the panel. Phones, the Opposition report on a phone and its WhatsApp message no longer carry them, and the phone "How is this worked out?" text no longer mentions the early-season limit. The 80/20 and 85/15 limits themselves are unchanged and apply on every screen.
- Tests: a Win Predictor bar with both the note and the line is now part of the Match Centre fit check at 2576x858, 2576x923, 1920x1080, 1366x768, 1280x720 and 1024x600 (the earlier check had no bar in it). Also checked: hidden below 900px, shown from 900px, not in the WhatsApp message.
- Docs: What's new
v3.34.1 - Underdog lines reworded
- Owner feedback (15-Nov-2026): the underdog lines sounded too American.
- The eight lines now have a drier club-rugby voice, for example "Odds are for bookmakers. Get stuck in." and "Nobody has told the ball who is favourite." Nothing else changes: same 35% rule, same switch under Screens, still no team names in the lines.
- Tests: the same checks (short, plain, no names, picked from the fixture) run on the new lines.
- Docs: What's new
v3.34.0 - Win Predictor: gentler early season, and a switch per team
- Owner request (15-Nov-2026): the Women have moved up a league and are playing teams they have not met, so early percentages are rough, and a very low chance could demotivate the team.
- The most lopsided chance shown used to be 97% to 3%. It is now 80% to 20% while the thinner side has played fewer than eight league games, and 85% to 15% from eight (the model itself is unchanged; the same limits are used by the check page). The ordering and the size of the gap are unchanged.
- An "Early season: based on N games each" note sits under the bar until both sides have eight league games, and the How is this worked out? text says so.
- Admin, Our teams: each team has a new Win Predictor switch. Off stops the win chance showing for that team only (Match Stats, team page, Match Centre, Opposition report and its WhatsApp message). It only matters while Win Predictor is on under Screens.
- Owner request (15-Nov-2026): when your own team is the underdog (35% or less) a short rallying line shows under the bar, such as "Odds are for bookmakers. Get stuck in." Eight lines, picked from the fixture so it is the same on every screen and reload. It also shows in the Opposition report and its WhatsApp message. New Underdog line switch under Screens (on by default).
- Cached win chances from before the release are ignored (new cache key), so the new limits show straight away.
- Tests: limits at 4, 7, 8 and 20 games, the old 97/3 limit for callers without a game count, early flag and note, how-it-works text, per-team switch saved, kept and honoured, Admin shows the switch.
- Docs: Win Predictor, Admin guide
v3.33.1 - Opposition report: form chips explained
- Owner question (15-Nov-2026, DEV): the W / L chips looked like the wrong colours. They were right under the one colour rule (green good for your team), but a plain "W" for the opponent showing red was confusing.
- The rows are now labelled with the opponent's name ("North Petherton's last 3 results") and a short key sits under the chips: green is good for your team (they lost), red is bad for your team (they won). Same for the close games row in the Luck check. Colours unchanged.
- Tests: the labels and the key are present.
- Docs: What's new
v3.33.0 - Opposition report redesign and a fuller WhatsApp message
- Owner request (15-Nov-2026): the report needed to be clearer, better organised and aligned, and the WhatsApp share needed to read properly offline. Presentation only: the data behind the report is unchanged.
- New "At a glance" card at the top: win chance, difficulty, their form, head to head and their rest, each with a coloured dot (green good for your team, amber neutral, red bad) and a key. Tap a row to jump to that section. Jump links sit under it (This game, Their form, You v them, Season).
- One colour rule throughout: green is good for your team. Their losses now show green and are labelled "Their loss" / "Their win"; the common opponents table and the form chips follow the same rule.
- Each of the four sections has a numbered badge and a one-line takeaway at the bottom of its box. On a wide screen (&layout=wide) the four sections sit in an even two-by-two grid with equal-height rows, and the season section is open. On a phone it stays folded.
- WhatsApp message rewritten: a title block (opponent, table position, date and time, venue and ground), then Verdict, Their form, Head to head, Common opponents and Match day, each with its own emoji heading. Scores are shown from your team's side. Directions to the ground where the game is played are always included (the exact ground when known, a map search when not, or "ground to be confirmed"), with the ground name written out so it still reads with no signal. Lines with no data are left out.
- Tests: glance card rows and dots, jump links, colour rule, takeaways, wide grid markup, and the WhatsApp text (headings, scores from your side, directions in every case).
- Docs: What's new
v3.32.2 - Inbox list shows details and newest first
- Owner report (15-Nov-2026, DEV): every message in the Inbox list just said Other, with no text, date or time, and the order was not newest first.
- The list is normally filled from details stored with each message. It now checks each entry has them and, if one does not, reads the message itself (up to 30 per refresh, inside the 50-request limit) and fills in the reason, date and time, device and the start of the text. The list is then sorted newest first, on the server and again in the page.
- Could not be reproduced with the test storage, so the cause on DEV is not confirmed; this makes the list correct whatever the storage returns. If a row still says Other with no text after this, the message itself is unreadable.
- Tests: a list with no details stored still shows reason, text, date and device, and is newest first; messages stored out of order list newest first.
- Docs: What's new
v3.32.1 - Messages polish
- Owner feedback (15-Nov-2026) after trying v3.32.0 on DEV.
- The message form and the thank-you now carry the welcome page branding (wordmark and tagline). The thank-you reads: "Thank you for your message." then a short paragraph about reading every message and resolving what we can, and that a requested feature may appear in the next release.
- Inbox: a Refresh button, and it refreshes by itself every three minutes while the page is open and visible (one KV read each time). The list shows the day, date and time each message was received. A coloured tag (Fault, Team request, Idea, Other) sits beside the subject.
- Device type: the form now records a short device description worked out from the browser (for example "Phone - iOS - Safari" or "Computer - Windows - Chrome"; a Mac with a touch screen is an iPad, a smart TV is a TV). The raw browser string is not kept, and the form says the device type is noted.
- Reading view: opens like an email, with the subject (first line of the message), a tag, From, Received (full date and time), Device, Page and Status, then the message, with the actions along the top.
- Filters: chips for All and each reason with counts, plus Hide done.
- Docs: Admin guide, What's new
v3.32.0 - Message the Stats Board (visitor messages and an Inbox)
- Owner request (15-Nov-2026; mock-up Stats Board Messages canvas): a contact form for visitors, readable only by the owner for now, with a discreet envelope in Admin when a new message is waiting.
- Decisions (15-Nov-2026): the page the visitor came from is attached; the visitor's email is optional; old messages clear out automatically but a message can be kept; spam protection yes; no email notification yet (to add later as an Admin option); reading messages should later become a role permission for a signed-in user.
- Visitor side: /contact (public) with four reasons, a message of up to 1,000 characters and an optional email. Linked from the welcome page and as a small Message us link on phone team pages (not TV screens, Match Centre, Links or Admin pages). Admin switch "Message form for visitors" (on by default) turns the form and the links off.
- Storage: one KV record per message (key msg:...) with a 90-day expiry, so clearing out needs no job. Keep removes the expiry; Stop keeping restores 90 days. The list is read from key metadata in one KV read.
- Spam: a hidden field (robots are told it worked, nothing is stored), a three-second minimum fill time, five messages an hour per visitor (hashed, never stored) and ten an hour in total. Counters live in KV with an hour expiry.
- Admin side: an envelope with a count at the top of Admin and an Inbox link under Tools; /inbox and /api/inbox sit behind the club PIN. Messages can be marked done, kept, deleted (press twice) and the page opened. The existing Admin section called Messages (the homepage and TV notices) is unchanged; the new one is called Inbox.
- Request limits: a visit to the form costs at most five KV operations; the Inbox list is one KV read plus two for opening or changing a message; the envelope count is one KV read on opening Admin. No RFU or external requests are involved.
- Docs: Admin guide, What's new
v3.31.2 - Match Centre: the Next game panel no longer clips
- Owner report (15-Nov-2026, two screenshots): on a wide, short screen the coloured Next game panel was cut off at the bottom (the Home/Away tag, the Win Predictor bar, the "1st v 4th" line, and on the four-team screen the Table row too).
- Cause: the panel was given a fixed 60% of each column and the last result 40%, but the last result needs far less than that, so the panel ran out of room first.
- Fix: the panel now gets 72% and the last result 28%, and a fit step shrinks the whole screen's text a little at a time until nothing in a column is cut off (it only runs on the TV Match Centre columns, not phones or other screens).
- Unchanged: phones, the classic rows, and every other screen.
- Tests: a four-column page with a Win Predictor, ground and clash line is checked at 2576x858, 2576x923, 1920x1080, 1366x768, 1280x720 and 1024x600 for any cut-off panel or hidden table row (x_clip_check).
- Docs: none - behind the scenes
v3.31.1 - Our teams: hide a team without deleting it
- Owner request (15-Nov-2026): a slider on the Our teams page to hide a team without deleting it.
- Each team has a "Show on screens" switch. Off hides the team everywhere (Links page, Match Centre, phone team bar, TV banners, calendar and page titles, because the site's team list leaves it out). Its friendly name, colour, league and RFU numbers stay saved, so switching it on restores it as it was. A hidden team is dimmed in the list.
- Limits: up to six teams show at once (as in v3.30.14), up to twelve are kept in the list, and at least one must stay on (switching off the last one, or removing it, is refused, and the server shows the first team if a list ever arrived with everything hidden). Search to add a team is switched off at six showing, with a note to hide or remove one. Saving more than six showing keeps them all but hides the extras after the sixth.
- Unchanged: nothing else changes for a club that does not use the switch; a team link or a Match Centre &teams= list still works for a team that is hidden.
- Tests: hidden flag saved and kept, Admin shows the switch, Match Centre and the teams list leave out a hidden team, all-hidden keeps the first, eight visible gives six showing and two hidden, thirteen keeps twelve, switching back on keeps colour and league.
- Docs: Admin guide, What's new
v3.31.0 - Match Centre prepares each team in its own request
- Owner report (14-Nov-2026, Feed log, 23:08): Colts "Missing: competition 1608 (request limit reached for this visit)". The held answer kept the right game on screen, but the cup feed could not be read.
- Cause: the free Cloudflare plan allows 50 requests per visit, and Cloudflare counts cache lookups as well as outside fetches. A cold Match Centre built every team in one visit, so the later teams and competitions ran out of budget.
- Change: the page is built from what is already kept (one lookup per team). A team that is not ready shows its last complete answer, or "Updating this team", and the page asks the browser to prepare each such team with its own request (the address with &warm=N). Each of those requests has a fresh budget of 50. When they finish, the page refreshes by the usual crossfade (or a reload on a phone). One team missing is prepared in the same visit. A team that is ready costs one lookup, so asking again is cheap.
- Pages that left teams to be prepared are not kept at the edge, and an older kept copy is dropped, so the next visit builds a page that prepares them. The browser tries once every two minutes at most, so a feed that keeps failing cannot cause a loop.
- Unchanged: the held answer for a vanished game, the Feed log, the 15-minute shared copy of each team, the request budget from v3.30.20.
- Tests: a cold four-team page stays well inside the limit and asks for all four teams; each team request succeeds within 50; afterwards the page is complete with almost no outside requests; an unknown team number is refused; a team that is ready costs no outside request.
- Docs: none - behind the scenes
v3.30.20 - Request budget: stop a busy Match Centre running out of outside requests
- Owner report (14-Nov-2026, DEV, Feed log): Colts 22:04 "Missing: competition 1608 (error: Too many subrequests by single Worker invocation)". The wrong next game came back again.
- Cause: the free Cloudflare plan allows 50 outside requests per visit. A cold Match Centre with six teams made 83 (6 competition feeds, 36 team feeds, 16 + 12 website lookups, 6 match records, 6 venue pages). Past 50, Cloudflare refused the rest, and the cup competition feed was one of them. The retry added in v3.30.19 could not help.
- Fix: each visit now keeps a count. Essential feeds (results, fixtures, other competitions) may use 40; extras (venue and match records, website lookups, earlier seasons and cached predictions for the Win Predictor) stop at 8, so they can never starve a feed that decides the next game. Skipped extras fill in on later visits as the cache warms. Cache lookups are counted too (Cloudflare counts them against the same 50; the first version of this fix missed that and the Colts failed again at 22:14). A cold six-team load now stays within 50 in total, down from 156.
- Feed log: a refused-for-budget feed shows as "request limit reached for this visit".
- Tests: cold six-team Match Centre stays within 50 requests plus cache lookups and all six competition feeds are fetched.
- Docs: none - behind the scenes
v3.30.19 - Feed log findings: ask a failed feed once more, and say why it failed
- Owner report (14-Nov-2026, DEV, from the new Feed log): Colts 21:24 "Incomplete answer, nothing earlier to keep: Missing: competition 1608, unlabelled games: 2. Showing: Sat 28 Nov v Kingsbridge Colts" and Brixham 21:29 "Missing: team feed. Showing: Sat 21 Nov v St Austell".
- What it shows: the Colts' cup games come from competition 1608; its feed failed once, so the two cup games had no competition name and the next game came out as the league game. There was nothing earlier to keep because it was the first Match Centre load after the deploy (the last complete answer is only kept from then on). Only one Colts row, not a run of them, so the failure was occasional, not constant. Brixham's own team feed failed once the same way.
- Fix 1: a feed that fails for a quick reason (server error, too many requests, dropped connection) is now asked once more after a short pause, for the team feed and for each other competition a team is entered in. A timeout is not retried (it would double the wait), and a refusal or missing page is not either.
- Fix 2: the reason is now kept and shown in the Feed log, for example "competition 1608 (HTTP 503, asked twice)", "team feed (error: ...)" or "refused (robot check)". In the summary address it is "partialDetail".
- Not known yet: why 1608 failed (it could be the RFU server, or many feeds asked at the same moment right after a deploy). The reason in the log will say.
- Tests: one error is retried and the answer is complete; two in a row are partial with the reason; a timeout is not retried.
- Docs: none - behind the scenes

v3.30.18 - Phone app Links sheet follows Admin names
- Owner report (14-Nov-2026): on a team's mobile view the Links button (top right) still produces links with friendlyName. My v3.30.15 and v3.30.17 fixes did not touch it, because that sheet is built in the browser by the phone app, not by the server.
- Cause: the app keeps a team record that includes the Admin name (and a team picked from the recent or club lists always gets it), and one function that builds every link in the app copied it into the address.
- Fix: that function now leaves friendlyName out when it is just the Admin name or the RFU name; a different name typed into the address is kept. This covers every row of the sheet (This page, Match Stats, Opposition report, Fixtures, Leaders and the clubhouse TV links) and the app's own page and frame addresses.
- Tested in a browser by pressing every Share button in the sheet: with a plain address, with an address that carries the Admin name, and with recent teams remembered, no link has friendlyName; with &friendlyName=Seniors typed in, every link keeps it. The check fails on v3.30.17 for the address carrying the Admin name.
- Docs: none - links only

v3.30.17 - friendlyName back after the DEV PIN page
- Owner report (14-Nov-2026, DEV): a page address still ended with &friendlyName=Ivybridge+1XV after v3.30.15 (competition, division, team, teamName, theme, force, app, then friendlyName).
- Cause: the Admin name is filled into each request first thing, and the DEV PIN page then remembers where to send you back to from that filled-in request, so after typing the PIN you land on an address that carries the name. It was at the end because the filler appends it last. Reproduced in a test (the return address contained friendlyName) and fixed. The DEV PIN page is DEV only, so the live site did not do this; the club PIN page (Links, Admin) has the same shape but those addresses carry no team, so nothing was added.
- Fix: the Admin name is now filled in after the PIN, maintenance and address checks, so those pages see the address as typed. A name typed into a link still survives the PIN page.
- If a page address still shows friendlyName after this, tell me what you tapped to get there: the in-app team switcher and the links made by the pages were also checked and do not add it.
- Docs: none - behind the scenes

v3.30.16 - Match Centre rows with five or six teams
- Owner report (14-Nov-2026, iPad photo): with more than four teams the row view is cramped; the "Next game" box was cut off at the bottom (the Next Saturday tag and the Win Predictor bar).
- Reproduced with five and six teams and the Win Predictor on: every Next game box overflowed by 8 to 17 pixels at 1920x1080, 1366x768, 1280x800, 1180x700 and 1149x640 (1024x768 and 1180x820 fitted with five teams).
- Fix: with five or six teams the rows use a more compact Next game box (smaller day, date and tag, team lines, crests and padding). Rows with four or fewer teams are unchanged, and so are the Modern layout and the phone cards.
- Checked in a browser: with five and six teams and the bar on, nothing is cut off in any box at seven screen sizes from 1024x768 to 1920x1080 (new test in the build).
- Docs: none - layout only

v3.30.15 - Links from team pages follow Admin names
- Owner report (14-Nov-2026): links made from a team's mobile page still carried the friendly name, which is not needed now that names are set in Admin.
- Cause: when a link has no name the server fills in the Admin name so the page shows it, and the page then built its own links (Match Stats, Opposition Report, Fixtures, Share, Add to home screen, WhatsApp text) from that filled-in request, so the name came back out in every one. Measured before the fix: the mobile page had four such links, the TV page three, the opposition page three, fixtures three.
- Fix: when a page is built, any friendlyName that is just the Admin name of one of the club's teams is taken out of its links (plain, escaped and the double-encoded form inside the home-screen and WhatsApp links). A different name typed into a link is kept, and a longer name that begins with an Admin name (for example Admin "Ivybridge" and a link saying "Ivybridge Women") is left alone.
- The calendar file link now also follows Admin when it has no name, since it no longer carries one.
- Cost: one pattern replace when a page is built (about 0.02 ms on a large page); nothing on a cached page.
- Docs: none - links only

v3.30.14 - Our teams: six at most, and a tidier add
- Owner request (14-Nov-2026): limit the club to six teams for now (checked first: a Match Centre of 10 or more rows is cut off on a 1080p TV, 8 fits at 1080p but not at 1366x768, 5 and 6 fit at both).
- Admin > Our teams now holds up to six teams (it was 24). Search is switched off at six with a note to remove one first, and the server also keeps only the first six if a longer list is ever saved. A Match Centre link built with &teams= was already limited to six.
- Fix: when adding a team, the list of search results stayed on screen after you picked one, with the leagues added underneath. Picking a team now clears the results, so only that team's leagues are shown. If the team plays in just one league it is added straight away without asking; with more than one you choose. Change league behaves as before.
- A club that already saved more than six teams would be cut to six the next time it saves; none of the club's own lists are that long.
- Docs: none - admin wording only

v3.30.13 - Win Predictor on the Opposition Report
- Owner request (14-Nov-2026): put the Win Predictor on the Opposition Report.
- It is the first card in "1. This game": the same bar as elsewhere (home side on the left, your team in its accent colour) with the "How is this worked out?" text shown open, because coaches will want to see the ratings gap (for example "Ivybridge 1XV are rated about 18 points better than Okehampton on results; playing at home adds about 5 points").
- Follows the existing Admin > Screens switch (off by default) and the same hiding rules: not for cup games, not when the two sides are in different divisions or have fewer than four league games. Only shown when the opponent in the report is the one the chance was worked out for.
- The report's data (&format=summary&detail=opposition) now carries "win" when on. The team page's lazy "This game" block is unchanged.
- Docs: none - follows the existing Win Predictor switch

v3.30.12 - Feed log
- Owner request (14-Nov-2026): a wrong next game corrects itself on refresh, so it cannot be caught with the debug address; asked for automatic logging.
- New page /feedlog (club PIN, under Tools in Admin as "Feed log"). Whenever the Match Centre finds a game missing from the feed (earlier game kept for a round, or new next game accepted after 15 minutes), an incomplete answer (what was missing; what was kept and what the incomplete answer would have shown) or a team that would not load, it adds a row with the time, team and details. Newest first, last 80 kept; the same event repeated within 10 minutes is one row.
- Stored in the settings store (one small key, "feedlog"), written only when something goes wrong, so a normal day writes nothing. Public pages never show it.
- To use: when a team shows the wrong game, note the time and read /feedlog; the row around that time says what the feed left out.
- Docs: none - admin tool

v3.30.11 - Match Centre fit fix, and a missing game is held
- Owner report (14-Nov-2026, iPad, DEV): alignment was worse after v3.30.10 (the ground line cut off at the bottom of the coloured blocks), and the wrong next game for the Colts came back once, then corrected itself on refresh.
- Fit: the gap reserved for two-line names pushed the lower lines out of the block on 16:9 and wide screens (my earlier check missed it). When any name in the row wraps to two lines, all names in that row are a little smaller (2.5 instead of 2.9) and reserve 7.25 lines of text instead of 8.4; the block gaps and padding are slightly smaller. (Tighter line spacing was tried first and clipped descenders, which the existing layout test caught.) A new test checks that nothing overflows the block at nine screen sizes (1024x600 up to 2560x1440); it overflowed by 5 to 12 pixels at six of them before and by none now.
- Wrong game, third cause (from the code, not seen live): the feed can answer without error yet leave out a game (tomorrow's cup game), and that looks complete, so v3.30.7 and v3.30.8 cannot catch it. Now, if the game shown last time is still to be played and has gone from the latest answer (the next game is later), the Match Centre keeps showing the earlier game for one 15-minute round. If the next build agrees it has gone (postponed or removed) the new next game is accepted. A game that has been played is never held.
- The held answer carries "held" in the summary address, so it can be seen in &format=summary.
- Not verified on live data: whether the RFU feed really drops the game; this protects against it either way.
- Docs: none - behind the scenes and layout

v3.30.10 - Match Centre columns line up
- Owner report (14-Nov-2026, photo of the live Match Centre): where a team had no Win Predictor (and no "2nd v 3rd" line) its NEXT GAME heading, crest and text sat lower than the other columns, because the coloured block centred whatever it held.
- Fix (Modern layout): the block now starts at the top (heading, crest, opponent name, date, Home or Away) so those line up in every column, and the Win Predictor, ground and "2nd v 3rd" lines sit at the bottom in slots that keep their height in every column when any team has one (an empty slot is left blank). A two-line opponent name (15 letters or more) reserves two lines in every column, so the date stays level; a one-line name is centred in that space.
- Checked in a browser at 1920x1080 and 1366x768: heading, crest, date, Home or Away and ground line within 1 pixel across columns with a bar missing from one, a "2nd v 3rd" line missing from another and a shorter name in a third; nothing cut off at the bottom.
- A team with no next game is unchanged (its message stays centred). The Classic layout and the phone cards were not affected.
- Docs: none - layout only

v3.30.9 - Group names with their competition
- Owner question (14-Nov-2026): the Colts show as "Group 1"; is there a competition name to use instead?
- The league title was taken from the group name in the RFU feed (the group is the division: "Group 1" for the Colts), with the competition name used only if there was no group. Now, when the group name is only "Group", "Pool" or "Section" plus a number or letter, the competition name (without a trailing season) goes in front: "Devon RFU Colts Group 1" if the feed's competition is "Devon RFU Colts". Names like "Regional 2 South West" are unchanged.
- The Match Centre (Modern, Classic and phone) also falls back to the league text saved for the team in Admin (Our teams) if the feed gives only "Group 1" with no competition name.
- Not verified on live data: the exact competition name the RFU sends for the Colts. The summary address shows it ("league").
- Docs: none - wording on screen only

v3.30.8 - Fix: next game flipping, second cause
- Owner check (14-Nov-2026, Colts, DEV): the plain summary showed the cup game (Sun 15 Nov at Paignton) with no "partial" flag, yet the Match Centre had just shown the wrong game again. So an incomplete answer can pass the v3.30.7 check.
- Likely second cause (from the code): the cup game also comes from the team's own season feed, which carries no competition name. It is only recognised as a cup game if the team's competition list (which comes from the upcoming-games call and a 30-day memory) includes the cup. If that list lacks it for a moment, the game is added with no name, treated as a league game, and the next game falls back to the league one. No request fails, so v3.30.7 did not notice.
- Fix: a game that is only in the team feed, has no competition or group name, and is in none of the competitions we read now counts as "partial" ("unlabelled games: N"), so it is not stored and the last complete answer is shown instead.
- To check: &format=summary&detail=fixtures&debug=fixtures now shows "unlabelled" under debug when this happens.
- Docs: none - behind the scenes

v3.30.7 - Fix: next game flipping between competitions
- Owner report (14-Nov-2026): the Colts, who play in more than one competition, sometimes show a game tomorrow and sometimes one next weekend on the Match Centre.
- Likely cause (from the code; not reproduced on live data): the next game across every competition is built from several RFU requests (the team's season feed, the team's competition list and each other competition). If one of them is refused or slow, the answer silently falls back to the league alone, so a cup game tomorrow disappears and next weekend's league game shows. The 15-minute summary copy (v3.30.5) and the stored page (v3.30.6) could then keep the wrong answer for a while.
- Fix: the fixtures answer now says "partial" (and which feed: team feed, competition list, or the competition number) when any request fails. A partial summary is not stored, a page built while a feed was missing is not stored, and the Match Centre shows the last complete answer for that team (kept up to 7 days, ignored if its game has already passed) instead of the league-only one.
- To see it happen: open the summary address for the team with &format=summary&detail=fixtures (the answer now carries "partial" and "partialWhy"), or the plain summary ("partial" appears when a feed was missing).
- Not changed: when a feed is down and there is no earlier complete answer, the league-only answer is still shown.
- Docs: none - behind the scenes

v3.30.6 - Page cache rebuilt (stored pages kept longer, old copy shown while a new one builds)
- Owner decision (14-Nov-2026): there are no games Monday to Friday, so nothing changes; the aim is fewer page rebuilds on the free plan (10 ms per request). Applies to the team page, Match Centre, Fixtures board and Match Stats (the pages that were already stored for 2 minutes, or Match Stats for 5 minutes / 2 hours).
- Monday to Friday: a stored page is fresh for the rest of the UK day. Saturday and Sunday: fresh for 30 minutes; after that the older copy (up to 6 hours old, same UK day only) is shown at once and a new one is built in the background, so nobody waits for a rebuild.
- A copy from an earlier UK day is never shown (Today, Tomorrow and This Saturday would be wrong), so the first visit after midnight rebuilds the page.
- The stored copy's key now includes the time Admin was last saved (as well as the version and team list), so any Admin change, and any deploy, shows at once.
- The browser is told to keep a page for 60 seconds only, as before the change, so a TV or phone reload picks up a rebuilt page quickly.
- Now used on DEV as well as PROD (it was PROD only). A deploy shows at once because the version is in the key; data changes on DEV follow the same timing as PROD.
- If a background rebuild fails (for example over the working-time limit) nothing is shown to the visitor and the next visit tries again; the older copy is not shown past its limits.
- Match Stats no longer has its own timings (it was 5 minutes at weekends, 2 hours Monday to Friday); it follows the rules above. The old timing function is left in the code unused.
- Not done (owner decision): an uptime pinger to warm pages after midnight.
- Docs: none - speed only, nothing a visitor sees

v3.30.5 - Working-time savings (free Cloudflare plan)
- Confirmed from Cloudflare's Metrics (14-Nov-2026): 16 "Exceeded CPU Time Limits", none for memory. The site is on the free plan (10 ms of working time per request) and the owner prefers not to pay, so the aim is to make pages cheaper.
- Measured with a profiler (test rig, a 14-team division, which is larger than the real ones): the largest single cost was date formatting, because every toLocaleDateString, toLocaleTimeString and toLocaleString call built a brand new formatter (about 20% of a page). Now one formatter per set of options is kept and reused; the output is identical (checked on 75 combinations including clock changes and invalid dates). Names with no HTML codes skip the decoding loop, and the "Updated" stamp reuses its formatter.
- Each team's Match Centre summary is kept in Cloudflare's shared cache for 15 minutes (and refreshed on a change of settings, team names or the Win Predictor switch), so one Match Centre load no longer redoes the page work for every team.
- Result in the rig (warm, per request): team page TV 35 to about 11 ms, phone 26 to about 14 ms, Match Stats 31 to about 16 ms, Match Centre 92 to about 30 ms. Still over 10 ms on a cold server instance, so some risk remains; the page-level cache at the edge is what serves most visits.
- Next ideas if 1102 still appears: skip building the page HTML when only the summary data is asked for, trim the JSON walks, cache more of the shared pages at the edge.
- Docs: none - speed only, nothing a visitor sees

v3.30.4 - Fix: Error 1102 with Win Predictor on
- Seen on DEV (14-Nov-2026) after the Win Predictor was switched on: Cloudflare Error 1102 ("Worker exceeded resource limits"), which then cleared by itself.
- Cause (measured in the test rig, not confirmed from Cloudflare's own logs): each Win Predictor figure takes about 6 to 10 ms of working time to solve, and the check page about 85 ms per team. The result was only remembered inside one running server instance, so after every deploy or restart each new instance redid the sums for every team on every Match Centre load (four teams and more at once) on top of an already heavy page. Peaks of busy screens and phones starting together went over the limit, then calmed down once each instance had its figures.
- Fix: the solving stops at a thousandth of a point (was a ten-millionth): about three times quicker, same percentages. Predictions are now also stored in Cloudflare's shared cache (24 hours; the check page result 6 hours), so one instance does the work and the others reuse it. The in-memory copy stays as the first stop.
- To confirm: Cloudflare dashboard > the Pages project > Metrics or the real-time logs show the exception type (CPU time or memory). If 1102 returns, look there first.
- Docs: none - speed fix only, nothing a visitor sees

v3.30.3 - This season's data kept longer
- Owner decision (14-Nov-2026): the site is for looking at stats after a game, not during it. This season's results, fixtures and tables from the RFU are now kept for 30 minutes on Saturdays and Sundays and 24 hours Monday to Friday (was 10 minutes and 1 hour). This is the setting behind the "Updated" time on every screen.
- Effect: a result the RFU enters on a weekday can take up to a day to appear; at weekends, up to 30 minutes. If a copy is older than its time, the first visit still shows it at once and refreshes it in the background, as before.
- Open pages still reload themselves every 10 minutes at weekends and every hour otherwise, so dates and countdowns stay right; they simply find the same stored data.
- The Match Stats page kept at the edge for 30 minutes on weekdays (v3.14.2) is unchanged.
- Docs: none - cache timing only, nothing a visitor sees

v3.30.2 - Win Predictor kept for a day
- Owner decision (14-Nov-2026): the numbers are for after a game, not during it, so there is no need to recalculate often. The Win Predictor result is now kept for 24 hours (was 30 minutes). The key includes the number of results in the division, so a new result gives a new key and the figures change as soon as the RFU data does; a changed fixture (different opponent) is also a new key.
- Earlier seasons' matches for a team (used by the Win Predictor and by the Match Stats league meetings) are kept for 24 hours (was 10 minutes on weekends, 1 hour otherwise), because a finished season does not change. The current season's data is unchanged (10 minutes on weekends, 1 hour otherwise) as the rest of the site uses it.
- The memory kept for predictions is emptied if it ever holds more than 300 entries.
- Docs: Win Predictor, What's new

v3.30.1 - Win Predictor on the Match Centre
- Renamed: the win chance is now called Win Predictor in Admin (Screens switch and Tools link), the check page, the Documentation and on every bar, which carries a small-capitals "WIN PREDICTOR" heading.
- New on the Match Centre: a slim bar with the percentage and the team name inside each side, so it is clear whose is whose (the name is left out of a side under 28%, which is then just the percentage). Modern (TV): in the coloured Next game block, our side in the block's reversed colour and the opponent faded. Classic (TV) and the phone cards: in the Next game box under the two teams, our side in the team colour and the opponent slate. The home side is on the left. The phone cards also have the "How is this worked out?" line. A team with no prediction shows no bar and leaves no gap.
- Not on the Fixtures board (owner decision, 14-Nov-2026).
- Still off until switched on in Admin under Screens. Not seen on a real TV yet.
- Docs: Win Predictor, What's new

v3.30 - Win chance on the next game
- A percentage chance for each side, always adding to 100%, as a split bar: the home side on the left, the colours following the teams. It is on Match Stats (the side colours from the crests) and in the Next fixture panel of the team page (the team's own colour against a neutral one; on phones a "How is this worked out?" line opens a one-sentence reason). It is off until switched on in Admin under Screens ("Win chance on the next game").
- The maths: a strength in points for every team from this season's division results (every game says home strength minus away strength plus home advantage equals the margin, solved for all teams together, with teams that have few games pulled towards the middle). Home advantage is measured from the league's own results (shrunk towards 4 points). Last season counts half and the season before a quarter, using only games between teams in this season's division; a team new to the division starts in the middle. The expected margin over how widely results in the league vary gives the chance; a draw is shared evenly; never shown beyond 97 to 3.
- Hidden when either side has played fewer than four league games, for cup and other non-league games, when the other side is not in this league's table, and while the switch is off. The result is kept for 30 minutes so pages agree.
- New Win chance check page (/winchance, club PIN, listed under Tools in Admin): for every finished game this season it works out the chance from the games before it and compares with what happened (how often the favourite won, Brier score against 0.25 for 50/50, points out, and whether a 70% chance happened about 70% of the time), for each club team and overall. Read it on the test site before switching the bars on.
- Tests: the maths on simulated seasons (calibrated, better than 50/50), the switch, the summary data, the bars on the pages (in a browser at TV and phone size) and the check page. Not yet on: Match Centre cards, which need a layout review on a real screen. It is deliberately not going on the Fixtures board.
- Not verified on real data: the container cannot reach the RFU, so the numbers on the live feed are first seen on the test site's check page.
- Docs: Win chance, Admin guide, What's new

v3.29.2 - Our teams: no Short label box
- The Short label was not needed: the phone jump bar and Match sheet tabs now work the label out from the friendly name (a leading "The" and a first word shared by several teams are dropped, so "Ivybridge Women" shows as "Women"). It also fixes a flaw: a short label typed or filled in once did not follow a later rename. Saved lists lose any stored short label on the next save.
- Docs: Admin guide, What's new

v3.29.1 - Renamed teams show sooner
- After renaming a team in Admin, the team table and Match Centre pages still showed the old name when reloaded, because the browser was told to keep those two pages for 5 minutes. It is now 1 minute. Allow up to about two minutes in all after pressing Save (settings are read about every 30 to 60 seconds, then the page).
- Docs: none - behaviour of one setting, no new feature

v3.29 - Our teams: friendly names set once in Admin
- New Our teams section in Admin (second in the menu). It holds the club's list of teams: friendly name, short label, colour, league and order. Add a team by searching the RFU and choosing its league; Change league moves a team to a new division; Move up, Move down and Remove set the order. It replaces the TEAMS list that was written into the code, which is now only the starting default for a club that has not saved a list.
- The friendly name is used wherever that team appears: Links page, Match Centre, phone team bar, TV banners, page titles and the Usage page. A name typed into a link (friendlyName) still wins, so TVs and bookmarks set up earlier keep what they show. A link that repeats the RFU's own name as its friendlyName counts as having none.
- Links made from the Links page and the link builder no longer carry friendlyName for a team on the list, so they are shorter and follow Admin. The phone app and the welcome-page redirect also follow Admin for club teams, so a renamed team does not keep an old name from "Recent".
- The Match Centre link on the Links page no longer lists team names in its description.
- A saved list is cleaned on save: duplicates, bad numbers and markup are dropped, colours are checked, and a list with no valid team falls back to the default. The page store is keyed by the list, so a rename shows straight away.
- Not changed: opposition teams keep the RFU's name; the old "Ivybridge 2nd XV is The Vandals" rule on names in links is still there (Ivybridge-specific, on the audit list).
- Docs: Team settings, Admin guide, What's new

v3.28.4 - Usage: Outside calls chart lines up
- In a bar with website calls, the gold count read "4 web" and wrapped onto two lines on a phone, which made that column taller and lifted its bar and hour label above its neighbours. The gold count is now just the number (the gold colour and the note under the heading say what it is), every label row has a fixed height, and none of them wrap.
- Hour labels are two digits (09, 10, 11) instead of 09:00, so they stop running together on a phone. They are still UTC hours.
- Docs: none - cosmetic fix on a report page

v3.28.3 - Usage: one row per team
- "Teams people look up" showed Ivybridge twice (29 as ours, 8 not ours). Records were grouped by name, league and the "ours" flag, so one team with two spellings of its name, or recorded before and after joining the list, got two rows. Rows are now merged by team number: counts add up, "ours" shows if any record says so, and the team number is shown next to the name. If two rows still appear, they have different team numbers and are different teams with the same name.
- Docs: none - small fix to a report, no change to how anything works

v3.28.2 - Usage: Teams people look up
- The Usage card "Teams that are not in our list" is now "Teams people look up". It lists every team opened by people (phone, tablet or computer) or picked in the link builder, whether or not it is in our list. Our own teams carry an "ours" mark. TV screens are no longer counted in it, so they cannot swamp the list.
- Counting is unchanged: only the team, league ids and county are kept, and typed search text is never stored. The card shows up to 30 teams.
- Docs: Admin guide, What's new

v3.28.1 - Match Stats size jump fixed (real cause found)
- Two scripts were fitting the Match Stats page: its own, and the shared TV one added to every page that has a form strip. The shared one reset the text size 0.4 and 2.5 seconds after load, so the page jumped larger and back about a tenth of a second later. That is the "readjusts after a few seconds" you saw. The page now carries a marker so only its own script runs.
- The page also waits for crests to finish loading (up to 6 seconds) as well as being still for 0.7 seconds before it fades in.
- Found by recording the page's text size every 50 ms in a real browser with slow crests. A test now guards it.
- Docs: none - cosmetic fix, no change to how anything works

v3.28 - Crossfade refresh on big screens
- Every TV and tablet page that reloads itself (Match Stats, Match Centre, Fixtures board, the TV layouts and the stacked views) now refreshes by crossfade. The new page loads in a hidden frame the size of the screen, fits itself, and when it has stopped changing it fades in over the old page for about a second. The old page is removed once the fade ends.
- If the new page fails or takes more than 20 seconds, the old page stays up and the next refresh tries again. A refresh never blanks the screen.
- Phones and small windows (800 wide or less) keep the ordinary reload. The first load of a page is unchanged.
- Refresh timing is unchanged (hourly on weekdays, every 10 minutes at weekends where it was). The hidden copy is a normal page load, so it counts as a screen load on the Usage page, as the reload did.
- Docs: Setting up a clubhouse screen, What's new

v3.27.7 - Match Stats waits until the page is still
- v3.27.6 faded the page in after a fixed half second, but crests and fonts arriving later made it resize again, once while fading in and once about a second after. The page now stays hidden until nothing has changed for 0.7 seconds (up to 3.5 seconds at most, 4.5 as a last-resort timer), so it appears once, fitted.
- Docs: none - cosmetic fix, no change to how anything works

v3.27.6 - Match Stats page flicker on big screens
- The Match Stats page (view=match) shrinks its text to fit the screen. It showed at full size first, then shrank in steps as crests, fonts and weather arrived, which looked like flicker. It is now hidden until fitted (about half a second) and fades in once. A 2.5 second safety timer shows it anyway. Phones and small windows are unchanged.
- Docs: none - cosmetic fix, no change to how anything works

v3.27.5 - One club entry point: Club access opens Admin
- The public welcome-page footer shows only the version and Club access. Release notes and Documentation links are gone from it (both need the PIN anyway).
- Club access signs in and opens Admin. Links, Usage, Match sheet, Documentation and Release notes have an "Admin" link at the top to return.
- Admin Tools order: Team links, Usage, Match sheet, Documentation, then Release notes (test site only; the live site has no Release notes page).
- Docs: Admin guide, What's new

v3.27.4 - Admin Overview tidy-up
- The Settings tiles on the Overview repeated the menu (left menu on wide screens, tabs on a phone), so they are removed. The Overview shows the status cards and any live notices only.
- Docs: Admin guide, What's new

v3.27.3 - Admin date boxes fit on an iPhone
- The two "Hide automatically after" date boxes had a fixed iPhone style that made them wider than their card and left them empty and tall. They are now width-limited, left-aligned and the same height as the other boxes.
- Docs: none - cosmetic fix, no change to how anything works

v3.27.2 - Admin on a phone: tabs instead of a full-screen menu
- A swipeable row of section tabs sits across the top on a phone (the side menu stays on wide screens). The Overview opens first; there is no separate list screen and no Back link.
- Sections are in a new order: Overview, Messages, Screens, Match day, Site status, Data sources, Privacy and counts, Access, then Tools.
- The Save bar is only shown once something has been changed (with Discard), and it hides a few seconds after a successful save. The page no longer jumps to the top when you switch section.
- Docs: Admin guide, What's new

v3.27.1 - Documentation brought up to date, and a release check for it
- Admin guide rewritten around the new Admin sections (menu, Overview, Save bar, phone layout, deep links).
- Added to the Documentation: Modern and Classic Match Centre layouts (ly), screen names (screen) and the Screen name box on the Link builder, the England Rugby website back-up switch, the Match sheet, Powered by line, maintenance mode steps, and cup games with no name.
- New release rule: every release's README entry must carry a line "- Docs: <sections updated>" naming existing Documentation sections, or "- Docs: none - <reason>" for changes nobody sees. check_release.py stops the build otherwise.
- Docs: Which page is which, Setting up a clubhouse screen, Admin guide, How the data works, What's new

v3.27 - Admin organised into sections
- Admin now has a menu: Overview, Messages, Screens, Match day, Data sources, Privacy and counts, Access and Site status. Every setting moved into one of them; nothing was removed. The Overview shows site status, visitors and screens today, the website back-up state and any live notices.
- Tools (Usage, Documentation, Release notes, Match sheet, Team links, and Probe on DEV) are in the same menu.
- One Save bar stays at the bottom. It shows "Unsaved changes" with a Discard button until you save, and the browser warns before you leave with unsaved changes.
- On a phone the menu is a list; each section opens with a Back link. Addresses like /admin#screens open a section directly.

v3.26.1 - Screen name on the Link builder page only
- The Screen name box is on the Link builder page (/builder), as intended. I had put it on the find-your-team page by mistake; it is removed from there.

v3.26 - Modern and Classic, screen name in the link builder
- The Match Centre layouts are now called Modern (was Next game first) and Classic (was Classic rows) in Admin. The settings and &ly=next / &ly=classic links are unchanged.
- The Link builder page (/builder) has a Screen name box. Whatever you type is added to every link as &screen=, so the screen shows by name on the Usage page.

v3.25.1 - Website back-up switch fix
- The new website back-up switch shared an id with the weather switch, so saving Admin read the weather switch for both. It now has its own id, and a test checks that no two controls on the Admin page share one.

v3.25 - Website back-up switch
- Admin > Features has a new switch, "England Rugby website as a back-up", on by default. Off means the site only uses the RFU data service: the league-table page, the ground (venue) page and the team-search fallback on englandrugby.com are not called, and a table, ground or team list the data service cannot supply is left blank (the team builder says so). The setting is checked on each request, so it takes effect within a minute or two. Watch the RFU web page row on the Usage page before turning it off.

v3.24 - Named screens
- Add &screen=Clubhouse+Bar to any TV link (Match Centre, Fixtures, team screens) and the Usage page lists that screen by name with its loads and when it was last seen. The label is only what the club types (letters, numbers, spaces, - _ .; 24 characters). It is ignored if absent, does not change the page, and is kept only for TV screens. A browser cannot give its host name, and the site keeps no IP address.

v3.23.3 - Picked teams show their name
- When a team is chosen in the link builder, its name (as listed by the RFU search) is now recorded with its number, so the Usage card "Teams that are not in our list" shows names. Only the team name and numbers are kept, never typed search text.

v3.23.2 - Usage: other teams
- The Usage page card "Teams that are not in our list" was empty even though 16 teams had been picked. Picks were being counted without the team (the code looked for id= but the link builder sends team=), and the card only listed page and screen views, not picks. Picks are now recorded with the team number and shown in the card (as "Team 41" if no name is known). Only the number is kept, never typed text. Picks made before this release have no team and cannot be recovered.

v3.23.1 - No resize flicker on TV screens
- TV and tablet screens measure themselves and shrink text to fit. That ran several times as the page loaded (once straight away, again when crests and fonts arrived, and once more 0.4 seconds later), so the layout visibly jumped. The page is now kept invisible while it fits and fades in once, after the last fit (at most 2.5 seconds). Phones are unaffected.

v3.23 - Board layout removed
- The Match Centre Board layout (one row per team) is removed because it was not bold enough. Admin now offers Next game first and Classic rows. A club that had saved Board now gets Next game first. With more than four teams the Match Centre uses Classic rows instead of the Board. The ground and "2nd v 3rd" lines stay on Next game first.

v3.22.5 - Cup tag clipping, second fix
- The cup tag on the Fixtures TV page is now its own box with its own line height; if the name is too long for the space it is shortened inside the tag instead of being cut at its edge.

v3.22.4 - Real cup name
- Cup games the RFU team feed lists without a name (such as the Premiership Cup) now take the cup name from the RFU match record, for example Prem Rugby Cup, instead of just Cup. Pool and round wording is dropped so the tag stays short. If the record has no name, it still says Cup.

v3.22.3 - Fixtures TV cup tag
- The gold cup tag (for example Investec Champions Cup) under each opponent on the Fixtures TV page was clipped at the top and bottom. The line under the opponent name now has enough height for the tag.

v3.22.2 - Match Stats and Opposition Report on cup games
- For a cup game the RFU lists without a competition (such as an Exeter Premiership Cup tie), Match Stats now shows that game as the next game with a "No cup stats yet" note, and the Opposition Report says there is no report for it, instead of showing the next league game.

v3.22.1 - Cup games on elite teams
- An elite side (such as Exeter Chiefs) showed a later league game as its next game on the Fixtures TV page and Match Centre when it was playing a Premiership Cup game that night. The RFU lists those cup games in the team feed with no competition name, so they were mistaken for league games. For elite teams they are now labelled Cup, and the nearest game is shown. Match Stats still compares the two teams in the league until a cup table is available.

v3.22 - Ground and table line on the Match Centre, and the admin Match sheet
- Owner request (13-Nov-2026): after probing the RFU data service (match record, team sheets, scorers, match stats), build the parts that are new. The ground, directions and head-to-head already existed (v3.16 and v30s), so they are not rebuilt.
- Match Centre on a TV (Next game first and Board layouts): each next game now shows the ground (from the RFU match record, as before) and a line such as "2nd v 3rd - 1 point apart", from the public league table. It appears for league games only. Classic rows and phones are unchanged. No kick-off time, no QR code and no difficulty rating are shown.
- New page /matchsheet (club PIN, linked from Admin): for the chosen team, the next game and the last game with both team sheets (shirt number, position, captain and vice captain) and, for the last game, the scoring (tries, conversions and missed conversions with the minute and player). When no sheet has been entered it says so.
- Names: under-18 teams (by team or league name) and any player the RFU marks as under 18 are shown by shirt number and position only. "Name withheld" is shown as the RFU supplies it. The staff who entered the data, and the players' own ID numbers, are never read into the page.
- Scorers are only listed for clubs that enter match events (normally our own club), so the other side may show none. The page is never cached, not indexed, and is not on PROD pages that need no PIN.
- No change to the data the other pages read; the RFU team sheet and scorers calls are kept for two minutes and appear on the Usage page as "RFU team sheet".

v3.21.8 - Probe page: five more RFU endpoint cards
- Owner request (12-Nov-2026): look at the full RFU explorer list (api.england-rfu.com/explorer/openapi.json, version 1.94.3) for data we do not use yet. The Probe page already had cards for most of it, and earlier rounds (06-Nov-2026) found previousMatch and headToHead empty.
- New cards, testing only (DEV /probe, club PIN): (1) POST matches/all for a team and one group; (2) the same with no group, to see whether one call covers every competition; (3) /gms/matchparticipants (who played); (4) /gms/matchevents (tries, conversions, cards); (5) /stats/matchCentreStats (match stats, expected to be elite games only). Player names appear in (3): for under-18 sides do not put those on a public screen.
- The probe's request builder now accepts a request body made of objects as well as a list of numbers. No change to any public page.

v3.21.7 - Opposition report tag spacing
- Owner feedback (12-Nov-2026, iPhone screenshot): under the heading, the position, "Away at ..." and cup tags wrapped onto two lines with no gap between the lines, so they looked bunched.
- The tags now have 6px below them as well as beside them, so wrapped tags have an even gap. No other change.

v3.21.6 - Crests shown plain
- Owner feedback (12-Nov-2026): some crests (for example Winscombe) still showed a dark band across the top in the new layouts. Crests come in different shapes (round badges with clear corners, white squares, wide or tall pictures), so any circle behind them shows somewhere.
- Fix: in the two new layouts the circle is gone. Each crest is shown whole, at its own shape, straight onto the card or the team colour, with only slightly rounded corners. If a crest cannot load, the initials still show in a circle. Classic and the phone cards are unchanged.
- Replaces the v3.21.5 corner-colour method.

v3.21.5 - Crest circles match the crest
- Owner feedback (12-Nov-2026): where a crest has its own background (for example a white square), the circle around it was a different, darker colour.
- In the two new layouts each crest now sits on a hugely enlarged copy of itself showing only its top-left corner, which is the crest's own background colour, so the circle matches the crest and no ring shows. (A blurred copy was tried first and left a pink ring.) The Classic layout and phone cards are unchanged. If a crest cannot load, the initials show as before.
- Why this way: the crest pictures come from the RFU's image site, which does not allow the page to read their pixels, so the colour cannot be measured directly; an enlarged corner needs no permission.

v3.21.4 - Space around the score dash
- Owner feedback (12-Nov-2026): in the last-result score the dash touched the numbers (10-48) in both new layouts. The dash now has a small space each side (0.14 of the text size), so it reads 10 - 48 without a wide gap.

v3.21.3 - More room under names
- Owner feedback (12-Nov-2026): on the Board, the g in "Paignton II" was still cut off on the owner's screen. Cause: names are kept inside a box that hides overflow (so long names can be cut with an ellipsis), and the heavy bold font on that screen has a deeper tail than the one used in testing, so a line height of 1.2 was too tight. Names, league lines and score lines in both new layouts now use a line height of 1.45 to 1.5, which covers fonts with tall ascenders and deep tails.
- Test: a check that no name or sub-line has a line height under 1.35 times its font size, since that is where clipping starts with the deepest fonts.

v3.21.2 - Match Centre text clipping and Board headings
- Owner feedback (12-Nov-2026): on the Board, letters that hang below the line (the g in Paignton) were clipped. Cause: names are kept to one line and cut with an ellipsis, and the line height was too tight for the cut-off to leave room for the tails. Line heights are now looser on names, league lines and scores in both new layouts.
- Board: the next opponent name can now wrap to two lines instead of being cut with an ellipsis (it showed "Paignton C…").
- Board column headings (Team, Table, Last result, Next game) are larger and brighter.
- Test: every name and sub-line in both layouts is at least as tall as its text, so descenders fit.

v3.21.1 - Match Centre Next game first tidy-up
- Owner feedback (12-Nov-2026): the coloured Next game blocks changed height when a team had no last result; some text looked clipped; crests inside the colour were large and a low-quality crest looked poor; the Next game label was small.
- The coloured block is now a fixed share of each column (about a quarter smaller than before), so every team's block is the same height whatever else is shown. The Last result and Table area below fills the rest and has more room for its text.
- The crest inside the colour is smaller and sits inside the circle with a margin, so square crests are no longer cropped. The Next game label is larger. Table position and points have more room.

v3.21 - Match Centre layouts (Next game first, Board, Classic)
- New setting in Admin > Screens: Match Centre layout. Next game first (the default) gives each team a column with the next opponent's crest, name and date in the team colour, then the last result and the league position. Board gives one row per team: table, last result and next game, each with the opponent's crest. Classic rows is the previous layout, unchanged.
- Crests: the club's own crest and every opponent's crest come from the same place as on the other pages, with initials shown if one is missing.
- Phones always get the stacked cards, whatever is chosen. With more than four teams, Next game first switches to the Board so nothing gets cramped. No kick-off times and no Game Difficulty on these screens.
- A link can force a layout with &ly=next or &ly=classic (used by the Admin preview links). The page store key includes it.
- Changes in Admin reach screens within a few minutes on the live site (up to a minute for the setting, plus the two-minute page store).
- Tests: setting default and cleaning, each layout renders on desktop and the cards on phones, the layout link override, the notice strip still fits, more than four teams falls back to the Board, the Admin selector saves, and screenshots at 1920x1080 and 1366x768 have no overflow.

v3.20.1 - Page store ignores made-up settings
- Owner test (12-Nov-2026): a link with an extra made-up setting (&sillylink=here) still showed the team, which is correct, but each different extra gave the live site a new page to build, because the short-term page store was keyed by the whole address.
- Fix: the store key now uses only the settings the site reads, in a fixed order, so unknown extras (tracking tags, guesses) and the order of settings make no difference. Real links are unchanged and still show the same page. DEV never used the store, so nothing changes there.
- Tests: extras and order share one stored page; real differences (another team, season, theme) still get their own; and a check that every setting the code reads is on the list, so a future setting cannot be forgotten.

v3.20 - Address checks and a limit on different lookups (security part b)
- Team, competition and division in a link must be 1 to 8 digits, and season must look like 2026-2027 (two consecutive years from 2000 to 2099). An id on the API pages must be 1 to 9 digits. Anything else gets a plain "That link does not look right: the <name> value is not valid." (HTTP 400) before the site does any work, so nothing reaches the RFU. Empty values are treated as not given, as before. A link longer than 4,000 characters is refused.
- Limit: one visitor (by network address) may ask for 30 different team/competition/division/season combinations a minute across pages, the calendar and the competition list, and 60 team searches a minute. Beyond that they get "Please slow down and try again in a minute." (HTTP 429, Retry-After 60). The same team asked for again and again does not count towards the 30. Clubhouse screens and phones are nowhere near the limit. The count is kept by each running copy of the site, so it is a brake rather than an exact meter.
- Usage page: new "Address checks" card (after the Club pages and Wrong PIN row): not-valid and slowed-down counts, which part was wrong (only the name of the part, for example "season", never what was typed), a short per-day list and where from (country and county). Records are kind "sec" (one-way daily source code, as for wrong PINs; robots included) and are left out of the visit counts.
- Tests: 14 kinds of bad value refused with nothing sent to the RFU, valid links untouched, no bad value or address stored, the 30-lookup limit per visitor, other visitors unaffected, same team repeated is fine, the limit resets after a minute, the search limit, and the Usage card in a browser.

v3.19 - Safer sign-in and a temporary lockout (security part a)
- Sign-in cookies (club PIN and test-site PIN) are no longer a fixed code made from the PIN. They are random, expire (club: the sign-in length set in Admin; test site: 30 minutes) and are signed with a secret that is not the PIN. A captured cookie therefore cannot be used to work out the PIN, cannot be copied after it expires, and cannot be made up. Changing the PIN still signs everyone out at once.
- The signing secret is the SESSION_SECRET variable if you set one (16 or more characters), otherwise a random secret created once and kept in the settings store. Without either (no settings store) the site falls back to the old strength.
- Lockout: 5 wrong PINs from the same address within 15 minutes pauses that address for 15 minutes; a repeat pause is 1 hour, then 4 hours. The pause is per address, never permanent, and never affects anyone else. During a pause the correct PIN is refused too, with a message saying how long to wait. A correct PIN clears the count. The 1.2 second delay on wrong PINs stays. Wrong PINs typed in the maintenance-mode confirmation box count too. If you lock yourself out: wait, use another network (phone data), or change CLUB_PIN in Cloudflare.
- Everyone is asked for the PIN once more after this update, because old cookies are not accepted.
- Usage page: the "Wrong PIN entries" card now also shows how many temporary pauses started and how many guesses were refused while paused.
- Tests: new cookie format, tampered and expired cookies, PIN change, different cookie each sign-in, the old cookie format refused, lockout after five, other addresses unaffected, pause ends, second pause longer, correct PIN clears the count, test-site PIN and maintenance box covered, usage records written.

v3.18.3 - Release table order
- Owner report (12-Nov-2026): the release table was not in order. Rows v29e to v30v had been listed oldest first and sat above v30w to v30y; they are now newest first like the rest.
- The release check now fails the build if any row in the table has a later date than the row above it.

v3.18.2 - Match Stats footer and welcome page height
- Owner report (12-Nov-2026): on Match Stats the "Powered by" line sat tight under "Last updated"; and the welcome page needed scrolling when three recent teams were listed.
- Match Stats (TV and laptop layouts): more space is kept under the page so the two lines no longer touch (at least 10 pixels at 1280x720, 1366x768 and 1920x1080).
- Welcome page: when recent teams are listed the long introduction and the "To get started" line are hidden (the short no-warranty notice stays), the Recent block sits closer to the search box, and the separate footer is dropped there; Documentation now sits beside Club access. New visitors still see the full introduction.
- Tests: spacing measured at three screen sizes; welcome page height with three recent teams.

v3.18.1 - Tagline
- The tagline is now "Your club’s rugby fixtures, results and tables at a glance." (owner choice: the old line promised "always up to date", which the RFU feed cannot guarantee). Changed on the welcome page and the link-preview picture.

v3.18 - Branding
- New logo (rugby ball with a bar chart and a gold highlight) and wordmark "THE STATS BOARD". Tagline: "Rugby fixtures, results and tables, always up to date." (chosen from the mock-up; easy to change).
- New tab, iPhone and home-screen icons.
- Welcome page: logo header with the tagline. PIN pages and the maintenance page carry the logo too.
- Menu pages (welcome, links, Documentation, Admin, Usage) get a footer with the logo, name and a Documentation link.
- Shared links (WhatsApp, social) now show a branded picture, the site name and the team name, using the page's own address.
- Team pages, Match Centre and TV screens show a quiet "Powered by The Stats Board" line with the version. A new Admin switch (under Screens) turns it off, leaving just the version. TV boards and team dashboards keep the club's colours and crest.
- Calendar names now end "(The Stats Board)".
- Not in this build: a Contact link in the footer (comes with the contact form).
- Tests: link-preview tags, picture and icon files, welcome header, footers, PIN page logo, Powered by on and off, nothing club-specific on the maintenance page, plus all earlier suites and the screen-fit checks.

v3.17.2 - Maintenance preview shows unsaved choices
- Owner report (12-Nov-2026): Preview page showed the last saved pun line, not the one currently picked on the form.
- Fix: Preview now passes the selected pun line, extra message and line list from the form, so it matches what you see before you save. Nothing is stored by previewing.
- Tests: preview with a chosen line, None, extra text, unsaved lines, and hostile characters.

v3.17.1 - Maintenance mode asks for the PIN
- Switching maintenance mode on now needs the club PIN typed again: a PIN box appears under the switch, and the site checks it on the server. A missing or wrong PIN leaves the site as it was (wrong guesses are counted like other PIN failures). Switching it off, or editing lines while it is already on, needs no PIN.
- Tests: refused without a PIN, refused with a wrong PIN, accepted with the right one.

v3.17 - Maintenance mode
- New "Maintenance mode" section on the Admin page: a switch that makes every page, TV screen, calendar and data call show a centred "The Stats Board / Back soon / Undergoing maintenance" page (rugby posts, ball and stat bars; nothing club-specific). Only the Admin page, its save call and the PIN pages stay open so you can switch it off.
- Optional extra line for visitors (for example a return time) and a "Pun line" drop-down: Random each visit, one chosen line, or None. "Manage lines" lets you add, edit, delete and restore the default lines (up to 20, 100 characters each). Press Save changes to keep edits.
- "Preview page" opens the page without switching anything on (/maintenance-preview, club PIN).
- The page answers 503 with Retry-After, is never cached or indexed, and reloads itself every minute so clubhouse screens recover on their own. Calendar and data calls answer 503 plain text, so calendar apps keep their last copy.
- Tests: switch on/off, which paths stay open, 503 and headers, pun choices, escaping, settings clean-up, and Admin page script compile.

v3.16.4 - Clear "Get directions" button on Match Stats
- Owner report (12-Nov-2026): on a phone the "Tap for directions" hint after the ground was cut off at the screen edge, and it was easy to miss.
- Change: the ground address now wraps freely (up to three lines on a phone) and a blue "Get directions" button sits under it. The whole address is still tappable. On big TV screens the button stays hidden, as the old hint was, because nobody can tap a TV.
- The Match Centre keeps its small hint but it can now wrap instead of running off the edge.
- Directions now use the ground's own address and postcode from the RFU match record (for example "Queens Park, Queens Road, PAIGNTON, TQ4 6AT") rather than searching for "<club> Rugby Club", which could land in the wrong place. Grounds that come from the feed or the website keep the old behaviour.
- Tests: browser check at 390 and 360 pixel phones (button fully on screen, nothing cut off, no sideways scroll) and on a 1920 TV (hidden); plus a check that the link carries the postcode.

v3.16.3 - Usage page: outside calls per day
- Owner request (12-Nov-2026): see whether the website calls are falling, as a trend rather than one total.
- New card "Outside calls per day" (per hour on the Today view) between Club pages and Speed. Each bar is the number of times the site went outside for fresh data that day, split into the RFU website (gold, the one we want to shrink), the RFU data service (green: results feed, match record, season list, other) and the weather and postcode services (grey). The gold number under a bar is that day's website calls, and a line above the chart gives the period's totals.
- It follows the same range buttons as the rest of the page: Today, Last 7, 14, 30 and 90 days. (The Today button was added in v3.14.1; it was not visible while the page was stuck loading before v3.16.2.)
- Counts are real outside fetches only (stored copies are not counted), so a quiet day with everything cached shows low bars. A request killed by Cloudflare's CPU limit writes no record. If the query is refused the rest of the page still loads, and the card is simply left out.
- Test: the browser test now clicks Today, 7 and 30 days and checks the card draws with the right wording for each.

v3.16.2 - Usage page loads again
- Owner report (12-Nov-2026): the Usage page was stuck on "Loading...".
- Cause: in v3.14.1 (the Today view) one line of the page's script was mis-quoted (the "People per hour / People per day" chart), so the browser refused to run the page's script at all. The page itself and its data call were fine; only the drawing step never ran.
- Fix: that line is corrected.
- Why the tests missed it: they only checked the page text, never ran its script. Two new checks: every inline script on the main pages (usage, admin, documentation, links, release notes, welcome, team, TV, Match Stats, Fixtures, Opposition, Match Centre, phone app page and the DEV probe) must compile, and the Usage page is opened in a real browser with sample data for the Today, 7-day and 30-day views and must draw. Both fail on v3.16.1.

v3.16.1 - Cup game venue on the Match Centre
- Owner report (12-Nov-2026): the Colts' cup game (away at Paignton) showed its venue on Match Stats but not on the Match Centre.
- Cause: the Match Centre takes a team's next game of any competition from the Fixtures list, and for a cup game that list only used a venue if the RFU feed itself carried one. Match Stats goes through the fuller route, which had the lookup. League games were not affected.
- Fix: both routes now use the same lookup (RFU match record first, website page as the fallback). The lookup for the website page was moved into one shared function so there is a single copy. Fixtures game entries now carry the match id (public data, already in the RFU feed).
- Test added: a cup game with no venue in the feed shows the ground from the match record, and falls back to the website page when the record is down. The same test fails on v3.16.

v3.16 - Venues from the RFU data service
- Owner request (12-Nov-2026): stop reading the RFU website for venues. The DEV probe found that the RFU match record (cluster.england-rfu.com/gms/matches/{matchId}) holds the ground address, postcode and map position.
- The next game's ground is now read from that record first (street, area, town; for example "Showfield, Oaklands, Okehampton"). It is one small call per match, kept for 24 hours. The old website page is only used if the record has no ground or the service is down.
- The forecast uses the record's map position directly, so the postcode and place lookups are skipped when it is there. (Positions outside Great Britain are ignored.) The usage page lists the new call as "RFU match record".
- DEV only: add &venueweb=1 to a team page address to force the old website lookup, for comparison. &debug=venue shows which source supplied the ground.
- The venue text now reads with commas ("Showfield, Oaklands, Okehampton") where the website gave spaces. The map link and forecast work the same.
- Not tested against real data beyond the probe: other teams, cup games and games with no ground set (those fall back to the website).
- Numbering: maintenance mode moves from v3.16 to v3.17.

v3.15.6 - Match Centre: version line no longer overlaps the team rows
- Owner report (12-Nov-2026): v3.15.5 fixed the standard dashboard but the version line still sat over the bottom edge of the last team row on the real Match Centre (the four-team board).
- Fix: the Match Centre page now leaves a deeper strip at the bottom of the screen for the version line. Checked clear at 1920x1080, 2000x1080, 1366x768, 1280x720 and 1024x768. On DEV the orange "Test environment" badge still sits over the bottom-right corner; that is DEV only.

v3.15.5 - Venue probe checks, and the version line no longer overlaps the dashboard
- Owner request (12-Nov-2026): find out whether the RFU data service can supply venues, so the website lookup could be dropped.
- DEV probe page (/probe) has nine new "Venue check" calls: one match by ID (two different records), Match Centre availability, the club record (using the team ID, the opponent ID, or a club ID typed into the new clubId box), and the Find Rugby club entry (same three ways). The match ID fills itself in from the upcoming-games call. The scan for venue-like fields now also looks for town, city, street, lat, lon and lng. Nothing else changed; the probe is DEV only and saves nothing.
- Owner report: on the standard TV dashboard the small version line at the bottom overlapped the bottom of the panels. The fit script now leaves a strip below the panels for it and draws it at a fixed size whatever the page scale. Very small screens that already hit the 50% scale floor can still be tight.

v3.15.4 - Competition tag no longer cut off on fixture rows
- Owner report (12-Nov-2026): on the Fixtures board "NATIONAL UNDER 18 C..." was clipped (the row allows one line and cuts the rest).
- Fix: the tag shows a shortened name ("Under 18" to "U18", so "National U18 Cup"); the full name is in the tooltip. Other long names can still be cut off if they are very long; shorten more here (shortComp) if a case turns up.

v3.15.3 - Competition buttons on the Home page only
- Owner decision (12-Nov-2026): Match Stats picks its next game from every competition, so the buttons did nothing there either. Removed from Match Stats and Opposition; they stay on Home (team table, form, leaders by competition) in the phone and iPad app page. The older copy that was injected into plain pages is deleted (it never showed in the app page and the plain Home page has no bar for it).

v3.15.2 - Competition buttons off the Fixtures page
- Owner report (12-Nov-2026): the Fixtures page lists games from every competition whichever one is selected, so the buttons did nothing there.
- Change: the buttons now show on Home and on Next game (Match Stats and Opposition) only; hidden on Fixtures and Leaders, in the app page and on plain touch pages.
- Open question: Match Stats also picks the next game from every competition and switches to the cup view by itself, so the buttons may have little visible effect there too. Remove them from Match Stats if that proves right.

v3.15.1 - Fix: competition buttons missing on phones and iPads
- Owner report (12-Nov-2026): no buttons on DEV for Kingsbridge Colts (?app=1 address).
- Cause: phones and iPads open the app page (?app=1), which shows each view inside a frame (?embed=1). v3.14 added the buttons only to the plain pages, and skips frames, so they never showed on touch devices (only on a plain touch page, e.g. "use sideways anyway").
- Fix: the app page now has the row under the team bar (above the Match Stats / Opposition switch). It looks up the team's competitions (/api/builder/team) and shows buttons when there are two or more, on Home, Fixtures and Next game (Match Stats and Opposition); hidden on Leaders. Tapping one switches the competition, reloads the views and keeps Back working. The row scrolls sideways if there are many.
- Note: Kingsbridge Colts (11613) may well play in only one competition, in which case no row is correct. The Ivybridge Colts (11057) have the Devon Colts league and the National Under 18 Cup.
- Checked in a real browser at phone and iPad (portrait) width with a mocked lookup; not on the real feed.

v3.15 - Competition lists and team search from the RFU data service
- Why (12-Nov-2026): about half of the lookups to the englandrugby.com website were refused or failed, and the probe showed the RFU data service (cluster.england-rfu.com) answers in tens of milliseconds and carries competition and group ids on a team's upcoming games.
- Team search (/api/builder/search): asks the data service first (search?type=team); falls back to the website when it fails or finds nothing.
- Competition list (/api/builder/team): for the current season, built from the team's upcoming games (nextmatch, up to 60). Each distinct competition and group becomes a league. Games labelled "Manual Fixture" (friendlies) are not competitions and are left out. Competition names lose a trailing season ("Devon RFU Colts 2026-27" becomes "Devon RFU Colts"). Team name comes from the data service; the club line (shown only in the link builder) is blank on this path.
- Remembering: a competition seen once for a team and season is kept 30 days (edge cache plus memory), so a cup the team has finished does not vanish from "last result". The memory is per Cloudflare location.
- Falls back to the website (as before) when: a past or other season is asked for; the team has no upcoming games or only friendlies (off-season, knocked out of everything); the data service errors or is slow.
- Seasons list: now from the data service (current season worked out from dates, not the RFU "current" flag, which lags) and shows the latest 8.
- DEV check: add &webonly=1 to /api/builder/team or /api/builder/search to force the website and compare; every answer says which was used in "via".
- Caching: upcoming games 3 hours, team record 7 days, season list 1 day (unchanged).
- Still on the website: venues (24 hour cache, 6 hour failure memory), crest images, the competition-list backup above. The website table fallback was left in place.
- Not tested against the real feed: a team whose league has finished but whose cup is still running; teams in several leagues; a team whose only upcoming games are friendlies.

v3.14.5 - Probe page additions (DEV only, diagnostics)
- First probe results (12-Nov-2026, Ivybridge 1XV): the RFU data service has no venue, no crest and no competition names on a team's match list (full-matches by team has no competition or group on each match; teams/{id} holds only the name). Upcoming games (nextmatch) DO carry competition and group with ids. So a team's competition list may be buildable from nextmatch with a large count, but only for games still to be played; venues and crests still need the website.
- New call "Upcoming games, up to 60": lists each competition/group (with ids) in a team's upcoming games and how many games each has. To decide whether it can replace teamSelect/competitionSelect, run it for the Colts (team 11057, which plays cups) and for a team with no games left to play.
- "Copy all results" now includes the "found" block per call.

v3.14.4 - Fewer calls to the RFU website
- Owner decisions (12-Nov-2026): keep venues 24 hours; remember a failed lookup; skip the weather lookup when there is no venue; explore removing the RFU website lookups altogether.
- Venues: the RFU match-centre page (read only when the feed has no venue) is kept 24 hours and refreshed in the background during the last hour of that, keeping the old copy if the refresh fails.
- Failures: a refused or failed venue lookup is remembered for 6 hours, in the edge cache as well as in memory, so every copy of the site stops trying (before: 5 minutes, in one place only). Nothing is cached when it fails, so "until the cached result expires" cannot be used literally; 6 hours is the stand-in (VENUE_FAIL_SECONDS). Other pages keep the 5-minute memory.
- Weather: no forecast lookup when no venue is known (before, the club name was guessed). Games without a published venue show no forecast until one is found.
- DEV probe page: every result now has a "found" block listing venue, crest and competition/group fields in that response; new "This season: all matches for the team" call; the match summary lists each competition and group with the ids when present. Run "Run all" on DEV with the Ivybridge ids and send the copied results: this shows whether the RFU data service can replace the website for (1) a team's competition list, (2) venues, (3) crests.
- Still on the RFU website (candidates to remove once the probe answers): builder API (teamSelect, competitionSelect), search-results page (competitions the API omits, table fallback), match-centre page (venue), crest images.

v3.14.3 - Match Stats weekday cache 2 hours
- Owner request (12-Nov-2026): there are no games on weekdays, so Match Stats can be kept for 2 hours Monday to Friday. Weekends stay at 5 minutes; other pages 2 minutes. Effect: a result entered on a weekday can take up to 2 hours to show on Match Stats. If midweek fixtures are played, shorten pageTtlFor in the worker.

v3.14.2 - Match Stats kept longer
- Owner request (12-Nov-2026): Match Stats should be cached for longer (Cloudflare reported CPU-limit overages on the live site; 46 requests cut off, median CPU well above 10 ms).
- Change: on the live site the finished Match Stats page (?view=match) is kept at the edge for 30 minutes Monday to Friday and 5 minutes on Saturday and Sunday (UK days), instead of 2 minutes. Team, Fixtures and Match Centre pages keep 2 minutes. The test site is never cached. Repeat views inside the window cost almost no computing.
- Effect: a result entered on the RFU feed can take up to 30 minutes longer to reach Match Stats on a weekday; at weekends the delay stays short. The page cache is per exact address, so it helps most when the same link is opened often.
- Still to do if the overages continue: the started-versus-finished tracker, longer memory of failed RFU website fetches and caching the Match Centre page (suggested 12-Nov-2026, not built).

v3.14.1 - Usage page: Today view and a correct daily limit figure
- Owner report (12-Nov-2026): the "Cloudflare free limit" card said it showed a day but the figure looked like a longer period, and there was no Today view.
- Cause: the card counted a rolling 24 hours (now minus 24 hours), not Cloudflare's day, which restarts at midnight UTC. Everything else on the page covers the chosen range (7 to 90 days), as labelled.
- Fix: new Today button (first in the range row) shows everything since midnight UTC, with People per hour and Screen loads per hour charts. The free-limit card now counts since midnight UTC and shows the percentage used. If Cloudflare's database refuses the start-of-day calculation the page falls back to a rolling 24 hours and says so on the card (not tested against the real database; check Today and the card on DEV).
- The count is still a lower bound: it includes only requests the site records (pages, screens, calendar, club pages, searches), not robots, images or other files.
- Not changed: the default period setting in Admin stays 7/14/30/90.

v3.14 - Competition buttons, sign out, search engines
- Other-competition buttons: team, Fixtures and Match Stats pages show a row of buttons for the team's other competitions (league, cups) on phones and iPads only (touch screens); never on TV layouts or embeds. Each button keeps the page and swaps the competition and division. Shown only when the team plays in two or more competitions. The welcome-page team search now goes straight to the league when exactly one non-cup competition remains; the other competitions are the buttons on the team page. Links by address still work for any competition.
- Match Stats cup view: the footer line now says "Form and stats here cover the <cup> only".
- Search engines: team, Fixtures, Match Stats, Match Centre and Opposition pages carry noindex; the welcome page stays findable. No robots.txt.
- Sign out: /club-signout clears the club sign-in on that device (links at the bottom of the Links, Documentation and Admin pages and in the Usage page header).
- Admin > Access: how long a PIN sign-in lasts (1, 7, 14 or 30 days, default 30). Applies to the next PIN entry; devices already signed in keep their length; changing CLUB_PIN signs everyone out.
- Competition lists from englandrugby.com (teamSelect, competitionSelect and the team search-results page) are kept 12 hours.
- Documentation: new section "Usage data columns" for stats_board_usage; Admin guide, Privacy and freshness text updated.
- BUILD_DATE corrected to 10-Nov-2026.
- Not done: the probe of whether the RFU data service can supply a team's competition list (still to do on DEV); untested on the real feed: multi-competition teams and the cup note.

v3.13.1 - Fix: test visits showed on the live Usage page
- Cause: DEV and PROD both had the USAGE binding on the same dataset (stats_board_usage), and the report filtered only by club id, so both sites' records were mixed. The earlier advice to use a separate dataset name on DEV was optional and the report could not read a renamed dataset anyway.
- Fix: every record (page, tv, cal, club, search, pick, pinfail and the outside-fetch "up" records) is tagged club + "|live" or "|test" (test = the project has ENV_LABEL set). The report reads only its own tag. One shared dataset is now fine and is the setup to use.
- Effect: counts start afresh. Records written before v3.13.1 carry the plain club id, match neither tag and are left out (about 3 months until they age out). Nothing to change in Cloudflare.

v3.13 - Speed
- Owner concern (10-Nov-2026): pages across the site sometimes take several seconds. Cause found in the code (not measured on live): RFU data went out of date on a fixed clock (1 hour weekdays, 10 minutes Sat/Sun) and the next visitor then waited for the outside fetch, up to 8 s per stage; pages now make many more feed requests since v3.7/3.8 (all competitions, 5-season head to head); rarely-changing lookups used the same short clock.
- Stale-while-revalidate in cachedText: if a stored copy is past its clock but younger than 6 times the clock (weekends 1 hour, weekdays 6 hours), it is returned at once and refreshed in the background with ctx.waitUntil (SITE_CTX is the latest request's context; at worst a refresh is dropped and the next request retries). One background refresh per key per 15 s. Older than that, or no copy: the page waits for RFU as before, with a 4 s timeout when an older copy exists (fallback to it) and 8 s when none does. "Updated" on screen still shows when the data was really fetched, so up to an hour old on a Saturday after a quiet spell.
- Per-kind clocks (ttlFor): postcodes.io and Open-Meteo geocoding 30 days; Open-Meteo forecast 3 hours; RFU season list 1 day; everything else live (1 h weekdays, 10 min Sat/Sun). Cache API entries live for the longer of 7 days and the clock.
- Weather chain (postcode, place, forecast) was NOT parallelised: with the long clocks only the first lookup for a venue pays for the chain, so it was not worth the risk.
- Not done (decided against, 10-Nov-2026): scheduled cache warming (Pages has no cron triggers; a pinger would only warm one location), a shared KV cache for feeds (free KV allows 1,000 writes a day), smooth in-place TV refresh (left as an optional later item).
- Instrumentation: the outer fetch is now wrapped so every counted response records how long the worker took (double 2, ms), the HTTP status (blob 13) and whether it was served from the 2-minute page cache (blob 14: hit or miss). Every real outside fetch (never cache hits) writes a kind "up" data point: source label (RFU results feed, RFU season list, RFU feed (other), RFU web page, Postcode lookup, Place lookup, Weather forecast), outcome (ok, http, blocked, timeout, error), whether a visitor waited or it ran in the background, and the time in ms. No personal data. Both follow the Count visits switch. A Server-Timing: total;dur=N header is added to every response that passes the gates (visible in browser developer tools, Network tab).
- Usage page: new Speed panel with page build time (typical, slowest 1 in 20, share over 2 s, share ready made from the page cache) and outside data (fetches, typical, slowest 1 in 20, failed, visitor waited). The queries use quantileWeighted and IF; they were NOT tested against real Cloudflare, so they are wrapped so a refusal only hides the Speed panel ("Speed figures could not be read this time" if so). The requests-today figure now ignores the new kind "up" and "pinfail" data points. Timings only exist for traffic after this version; older data points have no time and are left out.
- Check after deploying: open /usage a day later; the "Visitor waited" column should be near zero for RFU sources and the "Over 2 s" share low; a Saturday after a quiet spell may still show one slow load per source (no old copy to show).

v3.12 - What the screens show, club page opens, wrong PINs
- Owner requests (09-Nov-2026): show which pages the clubhouse screens are loading; record how many times the Usage, Admin and Documentation pages are opened; show the number of wrong PIN entries.
- "What the screens are showing": screen loads by screen page (Match Centre, Fixtures board, Team dashboard TV layout, and so on) and team, with a share bar and the most different screens seen on any one day (a per-day maximum, because the screen code changes daily). Follows the Count clubhouse screen loads switch.
- Club pages: kind "club" records for /usage, /admin, /docs and the Links page, counted only after the PIN has been accepted (the PIN gate runs first), bots skipped, shown as opens and person-days. The Links page was added to the three asked for because it shares the same gate.
- Wrong PIN entries: kind "pinfail" written from the club PIN page and the test-site PIN page when a PIN is wrong (a blank entry counts). Stored: which PIN page, a one-way daily source code, country and county. The PIN text is never stored. Bots are NOT filtered for this one. Shown as a total, source-days, a per-day list and the top places. It follows the Count visits switch.
- Correction found while building: the Clubhouse screens tile used to count distinct screen codes over the whole range, which overstates it (the code changes daily, so 3 screens over 14 days read about 42). It now shows the most screens on one day. The Calendar tile is labelled subscriber-days for the same reason.
- Docs: Privacy, Admin guide, Usage description and What's new updated.

v3.11 - Reporting section and screen loads per day
- Owner request (09-Nov-2026): chart clubhouse screen loads per day, with an admin option to turn that off, a dedicated Reporting section on the Admin page, and a default period for the Usage page.
- Admin page: the "Visit counting" section is now "Reporting" with three settings: Count visits (features.count), Count clubhouse screen loads (features.screens, default on) and Default period on the Usage page (reporting.days: 7, 14, 30 or 90; default 14). Settings are per club in KV as before.
- Screens switch off: TV loads (layout=tv or view=stack) are not written at all, so the screens box and chart stay empty. Counting of people and calendars carries on.
- Usage page: new "Clubhouse screen loads per day" chart (loads per day, with the number of different screens under each bar). The page opens on the default period; the 7/14/30/90 buttons still work. /api/usage without a days value uses the default period.
- Note: screens are identified by connection plus browser details, so two identical screens on one network count as one screen (loads are still all counted).

v3.10 - Visit counting and the Usage page
- Owner decisions (09-Nov-2026): count in the worker with Cloudflare Workers Analytics Engine (not Web Analytics); report on a Usage page behind the club PIN; show the county for teams not in the club list; do NOT store typed search text (only the team and competition that were picked); more detailed per-club reporting for paying clubs later.
- What is stored per counted request (blobs): club id, kind (page, tv, cal, search, pick), view, team id, team name, competition, division, device (phone, tablet, computer, calendar), country, county, "team is on the club list" flag, and a one-way visitor code. No cookies, no IP address, no typed text. Robots (user agent matching bot, crawler, curl, preview and similar, or no user agent) are skipped. Data fetches (format=, embed=1, app=1), the links page, release notes, icons and the admin pages are not counted.
- Visitor code: first 8 bytes of SHA-256 of IP + user agent + today's UTC date + secret (USAGE_SALT, else CLUB_PIN). It changes every day, so a person counts once a day and cannot be followed across days. The report therefore shows person-days, not unique people over a range. TV screens (layout=tv or view=stack) and calendar feeds are separate kinds.
- Counting happens in the outer fetch before the 2-minute page cache, so cached pages are counted too. It runs through ctx.waitUntil and never delays or breaks a page; any failure is ignored.
- /usage (club PIN, not cached, not indexed): 7/14/30/90 day ranges; people per day (weekends gold), page views, screens, calendars, what people look at, our teams, teams NOT in our list (with competition ids and county; shows other clubs), device split, searches and picks (counts only), and requests counted in the last 24 hours against the Cloudflare free limit of 100,000 a day (a lower bound). /api/usage is the data call behind it.
- Admin page: new "Visit counting" section with a Count visits switch (features.count, default on). Counting also needs the USAGE binding.
- Set up once per project (also in Documentation, Admin guide): Pages project > Settings > Bindings > Add > Analytics Engine, variable USAGE, dataset stats_board_usage; secrets CF_ACCOUNT_ID and CF_API_TOKEN (Account Analytics Read) so /usage can read the data back; optional USAGE_SALT. Redeploy. Without the binding nothing is counted and /usage explains what to connect. Use a separate dataset name on DEV if you want it apart.
- Costs (checked 09-Nov-2026 against Cloudflare docs): Analytics Engine free plan allows 100,000 data points written and 10,000 read queries a day, and Cloudflare says it is not currently billing for it (paid rate quoted as $0.25 per extra million writes). The real limit is 100,000 Workers/Pages Functions requests a day across the whole Cloudflare account (DEV included); static files are exempt but _worker.js runs for nearly everything. Over the limit the free plan stops serving until midnight UTC rather than charging; Workers Paid is about $5 a month with 10 million requests a month included (price not confirmed on the pages read). Rough guide: one TV refreshing every minute is about 1,440 requests a day, so around 15 to 20 clubs with three screens each would need the paid plan.
- Data kept about 3 months by Analytics Engine. For paying clubs a nightly roll-up into longer-term storage is a later item.
- Privacy section, Admin guide, Reference (/usage, bindings) and What's new in the Documentation were updated.
- Not tested against the real Cloudflare SQL API from here (mocked). Check on DEV after adding the binding and secrets: visit a few pages, wait a minute, open /usage.

v3.9.1 - Colts friendly name
- The Colts' name in the TEAMS list is now "Colts" (it was "Ivybridge U18s"), so the Match Centre row, Links page card and admin tick list read "Colts". Their short label is also "Colts".
- Side effect handled: with a friendly name of just "Colts", the text "Home at <club>", the Directions search ("<club> Rugby Club") and the weather place guess were built from the friendly name and would have said "Home at Colts". They now use the club name taken from the team's real name in the RFU data (Ivybridge U18s gives Ivybridge), with the friendly name only as a last resort. This also fixes the same quirk for The Vandals ("Home at The Vandals" becomes "Home at Ivybridge").
- Checked with the mock feed: friendly name Colts gives "Home at Ivybridge" in the Opposition data and the Fixtures banner.

v3.9 - The Colts join the team list
- "Ivybridge U18s" (team 11057, Devon RFU Colts 2026-27, group 1: competition 2388, division 77306) is added to the TEAMS list in _worker.js, colour blue (#3d8fd6, change "accent" to alter it), label "Colts". That list drives: the Links page cards (dashboard, Match Stats, Fixtures, Opposition report, TV links), the "chosen teams" tick list on the admin page and the "club teams" scope of TV notices, and the Match Centre (view=stack).
- Match Centre with four teams: the four rows share the screen, so the text is scaled down when there are four or more rows (four: about 74%, five: 63%, six: 55% of the three-row size). With three rows nothing changes. Checked at 1920x1080, 1366x768 and 1280x720, with and without a TV notice: nothing is cut off.
- TV notice on the Match Centre: it used to assume three rows. It now counts the rows on the page, so four (or custom 5 and 6) fit under the notice.
- The Colts' league entry rolls over each season like the others (the link is re-pointed when their competition or division changes), through the same check as the other teams.
- Reminder for resale: the team list is still a fixed list in the code (audit item). A per-club team list in the admin page is on the later list.

v3.8.1 - Match Stats form follows the view
- Owner decision (09-Nov-2026): recent form stays in the competition being shown. On a cup game, Recent match form now lists each team's results in that cup only (it briefly showed all competitions in v3.7 to v3.8). In the early rounds it can read "No results yet", which is correct for that cup. League games are unchanged. The Match Centre form strip stays league only.

v3.8 - Every next game and last result covers all competitions
- Rule from the owner (09-Nov-2026): anywhere a next game is shown, it includes every competition the team plays in.
- Match Centre (view=stack, TV and phone) and the plain team summary behind it: the "Next game" box shows the team's next game of any competition and "Last result" the latest result of any competition. A cup game is tagged with the cup's name (gold text under "Next game", after the date on "Last result").
- Opposition Report: when the next game is a cup game the report is about that game and its opponent, read from the cup's own data (the cup name appears as a tag in the heading; "Group position over time" replaces "League position over time"). The report's other cards work as before, so a first-round cup opponent can show "too early to say" notes. The "Opposition Report" button is back on the Next fixture panel for cup games.
- Where it already covered every competition (unchanged): Fixtures page and board, calendar file, Match Stats (v3.7), Next fixture panel (v3.7.1).
- Form on the Match Centre and the old "Now and Next" form strip is still league only; say if you want it to cover all competitions.
- Checked with the mock feed: cup game first, league game first, first-round cup (Match Centre, plain summary, Opposition Report, Match Stats, Next fixture panel).

v3.7.1 - Next fixture panel follows cup games
- The "Next fixture" panel on the standard team dashboard (and its TV layout) took the next LEAGUE game, so a cup game due sooner was missed (seen on the Colts: cup game at Paignton on Sun 15 Nov, panel showing Kingsbridge on Sat 28 Nov). It now shows the team's next game of any competition. For a cup game the panel shows the date and kick-off time, the cup name with Home or Away fixture, the two teams with crests, and the venue if the RFU has one.
- For a cup game the phone buttons show Match Stats only. The Opposition Report still reads the next league game, so its button is left off for cup games until that is changed too.
- When the next game is a league game nothing changes. The "Next 5 opponents" and "This game" difficulty blocks are league-only and are not shown for a cup game.
- Not changed yet: the Match Centre (view=stack) screen and the Opposition Report still use the next league game.
- Checked with the mock feed: cup next, first-round cup, league next.

v3.7 - Match Stats for cup games
- Match Stats used to look at the next LEAGUE game only. It now takes the team's next game of any competition. If that game is a cup game it:
  * shows the cup name as a gold tag beside "Next game day";
  * reads the two teams from that cup's own RFU feed, so Games played, Wins, Points scored and conceded, Home wins and Away wins count only their games in that cup;
  * shows "Group position" and "Group points" bars only when the cup has a table of three or more teams (a straight knockout has none, so those two rows are left out);
  * says "First game in this cup" instead of empty bars when neither team has played in the cup yet;
  * (v3.7 kept Recent match form as all competitions; from v3.8.1 it is that cup only, see below);
  * uses the existing cup head-to-head: earlier meetings in that same cup over the last 5 seasons (it relies on the RFU naming the cup in earlier seasons; unnamed games are treated as league games, as before).
- League games behave exactly as before: when the next game is a league game there is no tag and the bars still say League position and League points.
- Not changed: the Opposition report still looks at the next league game only. Say if you want it to follow the cup too.
- How it works: the Fixtures data now carries the competition and division numbers for each game, and Match Stats asks for that cup's data in place of the league's. If the cup's data has no usable next game it falls back to the league game.
- Checked with a test team and a mock RFU feed: league game first (no tag), cup game first (tag, cup bars, Exmouth as the opponent, footer names the cup), and first round (message, no bars). Needs checking on DEV with a real cup game: the Colts' National Under 18 Cup game at Paignton on Sun 15 Nov is the live example.

v3.6.4 - Fix: age-group teams in the Fixtures TV heading
- The Colts are listed in the RFU feed as "Ivybridge U18s", and the heading read "IVYBRIDGE U18S RFC": the label-stripping rule knew "U18" but not "U18s". The rule that removes a team label from a club name (used for the heading, "Home at <club>" tags and the Directions links) now also removes U18s, U15's, Under 18s and similar, and Girls. Note: this is pattern based. If another team label turns up (for example "Ivybridge Colts"), send me the feed name and it is a one-line addition.

v3.6.3 - Fix: club name in the Fixtures TV heading
- The heading at the top right of the Fixtures TV board is the club name. For The Vandals it read "The Vandals RFC", because it was built from the team's display name. It is now built from the real team name in the RFU feed (Ivybridge II or similar), so all three Ivybridge teams read "Ivybridge RFC". A link can still set its own heading with &club=.

v3.6.2 - Fix: opponent name clipped on the Fixtures TV board
- In the Next game / Last game banner the opponent name has a fixed single-line height with overflow hidden (so long names are shortened with "..."). That also trimmed the bottom of letters that drop below the line (g, p, y, j, q), e.g. the g in "Paignton". The name now has a little extra room underneath, with matching negative margin so the banner layout and row sizes do not change. No other change.

v3.6.1 - Documentation correction (no change to the site's behaviour)
- The Documentation said the calendar file (/calendar.ics) covers league games only. It does not: it reads the same data as the Fixtures page, so cup, plate and friendly games are already in it (checked with a test team that has a league game and two cup games: all three are in the file). The Documentation now says so.
- Match Stats looks at the next LEAGUE game only (checked: with a cup game due tomorrow and a league game in 3 days, Match Stats compares the league game). The Documentation now says this plainly. Whether Match Stats should cover cup games is an open question: its bars compare league position and points, which a cup opponent from another division may not have.

v3.6 - Documentation page, and the PROD/DEV switch removed
- /docs (still behind the club PIN, locked on PROD until CLUB_PIN is set, never cached, noindex) is now called Documentation. The old Link variables page is one section of it. The Links page footer link now reads "Documentation".
- Layout: a contents list down the left on a wide screen (jump buttons across the top on a phone), then one block per section, each marked for who it is for (Everyone, Club admins, Site owner). Sections: Start here; Which page is which; Setting up a clubhouse screen; Link variables (with the "how a link is built" picture and a Try it button for each variable); Admin guide; How the data works; Definitions; Troubleshooting; Setup and deployment; Releases and versions; What's new; Privacy and security.
- To change it: everything is in one list in _worker.js (DOC_SECTIONS for the sections, DOCS for the link variables, both just above notesPage). Add or edit an entry and the page, its contents list and its Try it buttons follow. Keep it free of the DEV site's address.
- Documentation rule (from v3.27.1): every release updates the Documentation or says why not. The README entry for the version needs a line "- Docs: <section titles, comma separated>" (each must be a real Documentation section) or "- Docs: none - <reason>". check_release.py fails the build without it.
- When a feature is added that changes what the site collects or how it behaves (visit counts, the Message form, the QR code), update the Privacy, Admin guide and What's new sections in the same release.
- The PROD/DEV switch is gone from the Links page ("You are on PROD / Switch to DEV"). The DEV site's address is no longer written anywhere in the code (the SITES list holds only the public address), so no page can point visitors at it. Moving between the two sites is now done by hand. A test checks that no PROD page mentions the DEV address or a switch. Side effect: on the DEV site, links created or shown on screen use the address the page was opened on.
- Old entries below still mention the switch and the DEV address; they are history and are only served on the DEV site.

v3.5 - Admin page and per-club settings (Cloudflare KV)
- New page /admin, behind the club PIN like the Links page and Link variables (PROD stays locked until CLUB_PIN is set; DEV is behind the DEV PIN). It is never cached and not indexed. There is an "Admin" link in the Links page footer.
- SET UP (once per Pages project): Cloudflare > Workers & Pages > the project > Settings > Bindings > Add > KV namespace. Variable name: SETTINGS. Pick a namespace (create one first under Storage & databases > KV). Use a separate namespace for DEV and PROD so test notices never reach the live site. Redeploy afterwards. Without the binding the site works exactly as before, every setting stays at its default, and /admin explains what to connect.
- Settings are stored per club (key club:ivybridge). Only one club exists today. Changes reach the screens within about a minute (a 30 second copy in the worker plus KV's own 60 second read cache); finished PROD pages are also kept for 2 minutes, so allow up to about 3 minutes on PROD.
- Homepage notice: a coloured block at the top of the page where visitors pick a team. On/off, text (up to 200 characters), style (Information blue or Warning amber) and an optional "hide automatically after" date. Everyone sees it (the homepage has no team, so it has no "applies to").
- TV screen notice: a slim one-line strip (up to 120 characters). On the Fixtures TV board it sits under the header and the fixture rows shrink slightly to make room, like the around-the-league strip. On other TV pages (layout=tv, and the Match Centre, view=stack) it is added at the top of the page and the page fits around it. It is not shown on phone pages.
- "Applies to" for the TV notice: Club teams only (the default: the teams on this club's Links page, so another club's screen never shows it), All screens, or Chosen teams (tick which). The Match Centre counts as a club screen.
- Switches (all on by default): "Around the league today" strip, weather on the TV banner, "last checked" feed time, walkover colours (off = the winner is just bold). These apply to the Fixtures TV board.
- Hide-after dates use UK time. On DEV, ?today=YYYY-MM-DD tests them.
- Saving checks everything: text is trimmed and stripped of control characters, unknown styles fall back to Information, unknown teams are dropped, only a real "off" turns a switch off. Saves must come from this site (same-origin check) and carry the club PIN cookie.
- Not in this version (planned, see Parked ideas): QR code, Message the Stats Board form, visit counts and their switches, the message address.

v3.4 - New version numbering (no change to the site)
- Version numbers are now major.minor.patch. v33 is treated as v3.3, so this release is v3.4. A new feature raises the minor number, a fix raises the patch number (v3.4.1), and a big change to how the site works raises the major number (v4.0). The old letter versions (v31a to v31h) are no longer used.
- Only the version label changes: the footer stamp, /version, the X-Stats-Board-Version header and the zip name now read v3.4. Nothing else on any page or screen is different.
- The rule is written into the release notes (How releases are controlled) and the worker header. The parked idea "Version numbering" is closed.
- Next builds and the design rule for a possible multi-club future are recorded under Parked ideas.

v33 - Link variables documentation page (/docs)
- A new page at /docs lists every setting you can add to a link, in sections: Team settings, Choosing the page, Screen and look, Colours and names, Data (JSON), Diagnostics and testing, Other addresses. Each entry shows the variable, its values, where it works, what it does, and "Try it" buttons that open a working example (using Ivybridge 1XV). It starts with a colour-coded picture of how a link is built.
- It is protected by the club PIN, the same as the Links page: on PROD it asks for CLUB_PIN (locked until that variable is set), on DEV it sits behind the DEV PIN. It is never cached and is marked noindex so search engines skip it. There is a "Link variables" link in the footer of the Links page.
- DEV-only items (debug=season, today=, /release-notes, /probe) show as plain "DEV only" labels on PROD.
- To keep it accurate: the list lives in one place in _worker.js (the DOCS list, just above notesPage). When a new variable is added, add one entry there; the page, its examples and its test all follow.
- This is also a first step towards an admin area; anything added later can be placed behind the same PIN.

v32 - Fixtures TV board: club branding
- Top right of the header: the club name (for example IVYBRIDGE RFC), the time and the date. The time is the screen's own clock (UK time) and updates by itself. The old league line and the Played / Won / Lost record that used to sit there are gone from the TV board (phones still show them).
- A narrow stripe down the left edge, the next-game highlight and banner outline, and the club name all use two colours taken from the team crest (the same method Match Stats uses). Win / loss badges stay green / red. A faint glow in the bottom corner uses the first colour. If the crest has no usable colours (mostly white or grey) or cannot load, it falls back to green and gold.
- Overrides on the link: &colour=1b7f3b sets the first colour (the second is still taken from the crest, or gold); &club=Ivybridge%20Rugby%20Club sets the club name text. By default the name is the team name without U18 / XV / Women etc, with RFC added unless it already looks like a club name (RFC, Rugby, Chiefs, Albion, Saracens).
- A small low-contrast line at the bottom left: "Data from the RFU fixtures feed - last checked 17:05". That is when this system last pulled the RFU data (not a time supplied by the RFU), which is why it says "checked" rather than "updated".
- Light theme (&theme=light): same layout, no dark glow, the club name in the first colour.
- No large logo or watermark. The full season is still listed, as before.

v31h - Around the league today: walkover colours
- In a walkover the side awarded the win is now green and the side that conceded is red (both bold), so it stands out from normal results. Normal results are unchanged (winner in bold white).

v31g - Around the league today: walkover winner
- A walkover in the strip showed only "W/O" with no sign of who got the win. The RFU kick-off code says: HWO = the home side is awarded the win, AWO = the away side. That side's name is now in bold, as for a normal win.

v31f - Fixtures TV board: "Around the league today"
- On a match day, a strip under the fixture list shows the other finished results in the same division (for example Newquay 24-17 Bideford), with the winner in bold and "N still to come" for games not yet in. Your own team's game is not repeated. It appears only on a day when at least one other game in the division has a score, so on quiet days and before the first result it is not there. Walkovers show W/O. Up to 8 results.
- To make it feel live, on Saturdays and Sundays (UK time) the RFU data is now cached for 10 minutes instead of an hour, and the Fixtures TV board reloads every 10 minutes then. Monday to Friday is unchanged (hourly). This applies to every view on those days, not just this strip.
- Only the division the team is linked to is used (the league, not cups). Phone views are unchanged.

v31e - Fixtures TV banner: weather for away games
- The "Forecast for the day" box on the Fixtures TV banner used to appear for home games only. It now also appears for away games, using the venue in the RFU feed (or the opponent's town or club name). If no forecast is available (more than about 15 days away, or the place cannot be found) the box is simply left out, as before.

v31d - Fixtures (phone): long cup names
- A long cup name such as National Under 18 Cup was split over two lines inside its amber chip on a phone. The chip now stays in one piece: if it does not fit beside Home / Away it drops to its own line, and if it is still too wide it is shortened with an ellipsis.

v31c - Fixtures page: cups read from their own competitions
- Diagnosis (U18s, from the v31b debug output): the RFU's team season feed returned only the 10 league games and carried no competition names at all, so tagging by name could never work. Cups live in their own competition/division.
- Now the Fixtures page reads the same list the link builder uses (every competition and division the team is entered in this season, including cups the RFU team page lists), fetches each one, adds the team's games from it and labels each game by the competition it came from. Games in the linked division are labelled League unless that division is itself a cup. Void games and walkovers behave as before.
- If the competition list cannot be read the page falls back to the league games only.
- &debug=fixtures now also shows "leagues" (what the team is entered in, with the linked one marked) and "otherDivisions" (what each added).
- If a cup still does not appear, open /api/builder/team?team=ID&season=2026-2027 and check the cup is listed; if the RFU does not list it there, it is not available to the dashboard.

v31b - Fixtures page diagnostics
- Added &debug=fixtures to the summary link: /?season=..&competition=..&division=..&team=..&teamName=..&format=summary&detail=fixtures&debug=fixtures . The "debug" part of the answer shows the version, how many games the league feed had, what the team's own season feed returned (matches found, how many are the team's, which competition names, how many were already in the league feed, how many were added) and the final count by competition and status. Use it when a team's cup games do not appear.

v31a - Fixtures page shows every game in the season, with the competition
- Teams such as the U18s, or elite sides, play league and cup games. The Fixtures page (phone and TV) used to show only the league division you linked to. It now also reads the team's own whole-season feed from the RFU and adds every other game: cups, plates, friendlies. Anything already in the league feed is not doubled up.
- Tags show whenever the team plays in more than one competition OR plays any cup game at all (so an elite team whose linked division is itself a cup is tagged too). Cups appear as amber chips on phone and TV.
- When a team plays in more than one competition, each row says which: "Home - League" or "Away - Devon Cup" (cup names in amber, stage words such as Pool, Semi Final removed). A team that only plays league shows no tags and looks exactly as before. The summary line says "All competitions: Played ... Won ..." in that case.
- Void games (kick-off code V: not played, no score) are shown in the Results list marked "Void" with a V badge, with their competition, and are not counted in Played / Won / Lost (the summary adds "Void n"). The RFU records no winner for a void game, so there is no win or loss to show; walkovers still show W/O with a W or L. If the team feed cannot be read, the page falls back to the league games only.
- Which words mean "not league" is the NOT_LEAGUE_RE list in _worker.js (cup, plate, vase, trophy, shield, bowl, friendly, festival, sevens, tens).
- Not changed yet: Match Stats and the calendar (.ics) still use the league feed only. Say if you want them to include cups too.
- Tests: t_v31a.mjs (16 checks).

v31 - Match Stats on TV fits any screen height
- On a TV or big screen whose window is short (for example 2000 x 746), the bars were squashed together, the Away wins label ran into the Head to head heading and the bottom was cut off. The page now measures itself and shrinks the text a step at a time until everything fits, and keeps a visible gap between the bar rows (not just touching), then re-checks whenever the window is resized or anything on the page changes (weather, crests and other late-loading content), so it cannot slip back. Full-height screens (for example 1920 x 1080) look as before. Phones still scroll as before.

v30z - Tap a row in the Send or copy a link sheet to open that page
- Each row (This page, Match Stats, Opposition report, Fixtures, Leaders and the clubhouse screen links) is now a link: tap anywhere on the row to go to that page. The Share / Copy button on the right still shares or copies instead. Keyboard: Tab to a row and press Enter.

v30y - Match Stats on a phone held sideways
- The stat bars were laid out in two columns in landscape on a phone, which made them hard to read. They are now a single column like portrait (the page scrolls if needed). TV and portrait layouts are unchanged.

v30x - Automatic season
- A link with no season= now follows the RFU season dates and switches to the new season by itself. A link with season= in it is pinned and behaves exactly as before. The eight places that had "2026-2027" typed in are now one calculation.
- To make a TV or sign follow automatically, remove season=2026-2027& from its link. Links already out there keep working, pinned to 2026-2027, until you change them.
- How the season is chosen: the season list is read from the RFU (cached about a day). The RFU "current" flag is not used because it lags. If the RFU list cannot be read, the date decides (August onwards = the new season), so screens never go blank.
- Summer gap (between the end of one season and the start of the next): the screen keeps showing last season's final table with a small amber notice, "New season fixtures not published yet. Showing the 2026-27 final table. This switches to 2027-28 automatically." It switches as soon as the RFU publishes that team's new-season fixtures (or on the new season's start date). Tap the notice to hide it. It shows on pages only, not inside the phone app's frames, and not in data feeds. (v31: it is a slim strip at the very top of the page, in the page flow, so it never covers the header; TV pages shrink slightly to make room.)
- Promotion / relegation: when a link has no season, the league is re-checked. If the team is not in that division this season, the worker looks up where the team plays and uses that (same competition and division name as last season, else the team's only league). If it cannot tell, the link is left as it is.
- Links page: a Season menu at the top. "Follow the current season" (default) gives links with no season in them; "Pin to 2026-27" etc. puts the season in every link. Screens themselves have no season menu.
- Link builder: new tick box "Follow the current season", ticked by default, which leaves season= out of the links it makes.
- DEV only: ?today=YYYY-MM-DD pretends today is that date (try 2027-06-20 for the summer gap, 2027-09-20 for next season); ?debug=season shows which season was chosen and why, the league check, and the banner.
- Tests: t_v30x.mjs (30 checks) covers in-season, mid-season, the gap with and without new fixtures, new season with a stale league, pinned links, RFU season list down, links page, stack view and builder.
- Not changed: the team names/league text shown on the links page still come from the TEAMS list in _worker.js (it only affects the label, not the data).

v30w - Head-to-head: cups count when the next game is in that cup
- Elite sides: the next game is often in a cup (for example Exeter Chiefs v Bath in the Premiership Rugby Cup). League-only meant those meetings were dropped. Now, when the next game is in a cup, earlier meetings in that same cup also count (matched by competition name, ignoring pool, group, round, stage and leg words, so "Premiership Rugby Cup Pool A" matches "Premiership Rugby Cup Pool B"). League meetings still count, and meetings in a different cup (for example a county cup) are still left out. When the next game is a league game, cup meetings are left out as before.
- h2hMeta.sameCup says how many meetings were counted this way; ?debug=h2h marks them "added (same cup as the next game)". Cup detection uses the group name and the competition name together, so a cup recognised only by its competition name is now caught too.
- To change which words mean "cup", edit NOT_LEAGUE in _worker.js.

v30v - Head-to-head: void games explained
- Found on DEV (2XV v Torquay Athletic II): both 2024-2025 games had kick-off time "V", no scores and matchNotSetup true. The RFU time field uses HWO (home awarded win), AWO (away awarded win) and V (void: not played, not counted). So the pair genuinely has no played league meeting, and head-to-head is working. Many pairs in a league have no recent meeting (promotion and relegation).
- Void games are now reported instead of leaving a silent gap. Match Stats: "No played league meetings in the last 5 seasons (2 games void in 2024-2025)", or a "Not counted: 1 game void in 2024-2025" line under a list that has meetings. Opposition report: the same, in the head-to-head card. h2hMeta.voided lists them (season and date). Void games never count as a result, a win, a loss or a score. A void game in a cup competition is ignored.
- ?debug=h2h marks them "skipped: void game (kick-off code V)".
- (Elite cup question answered in v30w.)

v30u - Head-to-head: what happens to each game against the opponent
- DEV result (2XV v Torquay Athletic II, &debug=h2h): the earlier-season lookup works (team IDs are the same across seasons; Brixham II and Brixham Crusaders both show ID 3319), and the 2024-2025 list shows The Vandals did play Torquay Athletic II [22970], yet no meeting was counted. So that game is being rejected somewhere.
- ?debug=h2h on the match summary now adds h2hMeta.candidates: every game against the opponent found in the feeds (up to 30), with season, type, date, time, scores, notSetup, group name and a result: "added", "skipped: no usable score", "skipped: no date" or "skipped: not a league game". h2hMeta also counts skippedUnplayed and skippedNoDate. Likely culprits: a postponed or void game with no scores, or a group name caught by the cup filter.

v30t - Head-to-head: find out why no meetings show
- Found on DEV (2XV v Torquay Athletic II): all five earlier seasons loaded (seasonsOk 5, seasonsFailed 0, nothing skipped) but no meetings were found. So either the pair genuinely have not met in a league game, or the opponent has a different team ID in older seasons.
- Fix 1: the opponent is now also matched by name (case, punctuation and "&" ignored) when the ID does not match. h2hMeta.matchedByName says how many meetings were found that way.
- Diagnosis: h2hMeta.perSeason lists, for each earlier season, how many matches the RFU returned and how many involve your team. Add &debug=h2h to the match summary address (/?format=summary&detail=match&...&debug=h2h) to also list every opponent your team met that season, with their ID and group name. Look for the opponent under another spelling or ID.
- Match Stats now says "No league meetings in the last 5 seasons" instead of showing nothing when the earlier seasons loaded but there are no meetings.
- Still to learn from DEV: whether older seasons carry the same team IDs. If the &debug=h2h list for 2025-2026 shows Torquay Athletic II under a different ID, name matching covers it. If it is not in the list at all, they did not meet in a league game that season.

v30s - Opposition report grouped, with head-to-head
- The opposition report was 12 cards in one long list. It is now four named groups, each in one panel with sub-headings:
  1. This game: game difficulty, rest and workload, and a one-line forecast (the full weather card stays on Match Stats).
  2. Their form: last results, last 3 games v their season average, their home or away record.
  3. You v them: head-to-head (new), common opponents, league position over time.
  4. Their season in numbers (folded away, tap to open, one-line summary on the header): close and heavy games, record v stronger and weaker sides, bonus points, luck check.
- Head-to-head on the report uses the same data as Match Stats (this season plus the previous five, league only): a bar of your wins, draws and their wins, the last three meetings as coloured tiles (green you, blue them, amber draw, W/O for a walkover), the average score (walkovers left out), and "Show all N meetings" for the full list grouped by season. With no meetings it says so. The opposition and Match Stats summaries share one helper (h2hFor), so the two screens always agree.
- Removed from the report: "Around you this weekend" (it is about your own league position, and it is still on Home). Forecast on the report is one line.
- Wide layout (&layout=wide): groups 1 and 2 on the left, groups 3 and 4 on the right. Light theme supported.
- Unchanged: the share-on-WhatsApp text, the Directions button, the data behind each card. The opposition summary JSON gains h2hAll, h2hSum, h2hMeta and h2hIds.
- Tests changed on purpose: the two weather checks now look for the one-line "Forecast".

v30r - Head-to-head history
- Match Stats now shows every league meeting between the two sides: this season plus the previous five seasons. It asks the RFU for each earlier season (full-matches with season and the team ID, five extra requests, cached for an hour like everything else) and keeps only games against the next opponent.
- League games only: a meeting is skipped if the competition or group name contains cup, plate, vase, trophy, shield, bowl, friendly, festival, sevens, tens (or 7s/10s). Games with no name are assumed to be league games. If a cup game slips through, or a league game is wrongly skipped, add or remove a word in NOT_LEAGUE (search for it in _worker.js). DEV ?debug=1 style check: the match summary JSON (format=summary&detail=match) has h2hMeta with seasonsFailed, skippedNotLeague and skippedNames.
- Big screen (option 1B): a split bar of wins / draws / wins, then up to five tiles, newest first. Each tile is coloured by the winner (the left team's colour, the right team's colour, or amber for a draw), shows the score, and says who won ("KINGSBRIDGE WON", "DRAW"). A walkover shows W/O and "(WALKOVER)". Under the tiles: average score (walkovers left out) and number of draws. The rest of the screen is tightened slightly so it still fits one screen.
- Phone (layout A): the same split bar, three tiles, the average line, and a "Show all N meetings" button that opens the full list grouped by season, with a colour bar for the winner, the date, the competition name, and the score.
- A failed season request is ignored (that season is missing), never an error. If there are no meetings at all, the old "Earlier this season" line is used when there is one, otherwise nothing is shown.
- Counts include walkovers as wins and losses; averages do not. Duplicates are removed.
- Not checked against the live RFU for past seasons from the build environment (no access). Please check on DEV: pick a team with a long-standing rival and compare the list with the RFU website.

v30q - Walkovers counted
- The RFU data marks a walkover with a kick-off "time" of HWO (the home side is awarded the win) or AWO (the away side is awarded the win) and no scores. These used to be ignored by everything worked out from match results. Checked against the league table on 06-Nov-2026: Salcombe v Plympton Victoria (HWO), Paignton II v Dartmouth (HWO), Plympton Victoria v Old Technicians (AWO, dated the day after, but the RFU already counts it).
- A walkover now counts as a played game with a win or a loss in: the form strip, the recent results list, home and away records, the fixtures list and its counts, the Match Stats form and home/away win counts, and the Opposition report (games played, recent results, recent form chips, the difficulty rating's "last 3" and venue record, the top-half and bottom-half record).
- It shows as "W/O" instead of a score (W/O WIN, W/O LOSS; the TV banner says "Won by walkover").
- It is left out of everything score-based, and no score is ever made up: points scored and conceded, averages, trend, close games, biggest win and defeat, the luck check, common opponents, head-to-head scores, and the "last result" on the Now and Next screen (which shows the latest played game with a score).
- The league table needs no change: it already comes from the RFU feed and counts walkovers.
- DEV ?debug=1 lists each unscored match with a "walkover" note saying which side was awarded the win.

v30p - Unscored matches debug (DEV only)
- DEV ?debug=1 now has an "unscored" section: results with no usable score (full raw records and their field names), duplicate results, past fixtures that never got a result, and "playedGap" (teams whose games played in the league table differ from the results we count). Purpose: find out what walkovers and conceded matches look like in the RFU data (seen on 06-Nov-2026: Women's league 1 such game, 1XV league 0, 2nd XV league 3), so they can be counted in form and win/loss records. No change to any live page.

v30o - League table from the RFU feed
- The league table (position, played, won, drawn, lost, points for and against, try and loss bonus points, points) now comes from the leagueTables section of the RFU data we already read for fixtures and results. It needs no extra request, so pages build faster, and it no longer depends on the englandrugby.com page (and its robot check).
- Order of use: 1) the RFU feed table, 2) the englandrugby.com table page (as before), 3) the table calculated from results (bonus points estimated). If the feed table is missing, has no table for the division, or has a row that cannot be read, the next one is used automatically.
- The page footer says where the table came from ("League table from the RFU feed" or "from englandrugby.com"); the calculated table keeps its "bonus points are estimated" wording.
- DEV only: add &debug=1 to a team link to see tableSource, any errors, and tableCompare, which compares the feed table with the englandrugby.com page table team by team (same, sameOrder, differences). Check this on DEV for a few leagues before deploying to PROD.

v30n - More RFU API probe checks (DEV only)
- Three new cards on /probe: what is inside "leagueTables" in the full-matches answer (does it hold the league table with bonus points?), the current season (seasons marked isCurrent), and last season's matches for the team and the opponent using the team ID only (to look for head-to-head history beyond this season).

v30m - RFU API probe (DEV only)
- New page on the DEV site only: /probe (behind the DEV PIN). PROD answers Not found. It opens with the team, season, competition and group filled in from the link (e.g. /probe?season=2026-2027&competition=1782&division=76176&team=124080&teamName=Ivybridge) and finds the next opponent's ID by itself; any box can be edited.
- "Run all" calls a fixed list of cluster.england-rfu.com endpoints taken from https://api.england-rfu.com/openapi.json (previous meetings, standings, team and league stats, team comparison, next match, search, teams, competitions, groups, players) and shows for each: the address called, status, time, size, the shape of the answer and the raw answer. Each card also has its own Run button.
- "Copy all results" copies a compact summary of every call, to paste back for review.
- It only calls the fixed list (not a general proxy), nothing is saved or cached, and nothing on the live pages uses it. Ideas it is checking: head-to-head history (previousMatch), league table without scraping (opta/standings), and extra team stats.

v30l - Build date fix
- The version label on the pages and the /version page showed 05-Nov-2026 for v30 to v30k, because the build date setting (BUILD_DATE) was not updated with the version. It now shows 06-Nov-2026. Release rule reminder: bump VERSION and BUILD_DATE together every time.

v30k - Rotate your phone message
- A phone turned sideways (short touch screen, 500px high or less) now shows "Rotate your phone" with a "Use sideways anyway" button. Tapping the button hides the message for the rest of that browser session. Turning the phone upright removes it.
- iPads, desktops and the TV screens never see it. It only appears inside the phone/iPad app (?app=1). The sideways layouts from v30i and v30j stay as the fallback for people who choose to stay sideways.

v30j - Match Stats on a phone turned sideways
- Match Stats used the fit-to-one-screen TV layout on a sideways iPhone (844px or wider), squeezing the bars into about 250px of height so they overlapped. Short screens now use the scrolling phone layout, with a compact sideways version: smaller crests and the stats in two columns.
- The "Tap for directions" link keeps working on a sideways phone (it was switched off at 900px wide and above).
- The Match Stats / Opposition toggle is slimmer on a sideways phone to leave more room.

v30i - Turned sideways, and the island / notch
- The green marker on the active tab (Home, Fixtures, Next game, Leaders) was misplaced when the device was turned sideways and could cover the words. It is now centred on the bottom bar, or sits as a bar down the left edge of the side rail on iPads.
- The side rail is now only used on iPad-sized screens. A phone turned sideways keeps a slim bottom bar so the page gets the height.
- The side rail and the page now keep clear of the Dynamic Island, camera and notch when turned sideways (safe-area spacing).

v30h - Faster team home page
- The team page used to wait for the "This game" difficulty, which re-reads the opponent's data and the weather, before showing anything. It now shows straight away and the "This game" block says "Checking..." then fills in a moment later (no weather lookup for that block). If it cannot load, the block quietly disappears.

v30g - Light mode form chips
- Opposition report, light mode: the W / D / L chips in "Recent form (oldest to latest)" and "Close games (oldest to latest)" were grey on the green, amber and red cards. They are white again, as in dark mode.

v30f - Lightbulb toggle and readable light mode
- The Light / Dark mode button is now a lightbulb icon on every page that has one (outline in dark mode, filled in light mode), with a tooltip and screen-reader label. In the phone and iPad app view the bulb sits beside the Links button at the top, so it is always visible (it was inside the team menu before).
- Light mode: the WIN / LOSS / DRAW labels in Latest results were pale and hard to read; they are now dark green, red and amber.

v30e - Next fixture panel order
- The phone Next fixture panel now reads: Next 5 opponents, then This game, then the opponent details (crests, venue). "This game" sits directly above the opponent it rates.

v30d - This game and the run-in, side by side
- The phone dashboard Next fixture panel now has two labelled blocks: "This game" (Easy / Medium / Hard for the next opponent, with a one-line reason such as "Kingsbridge: 11th, won 1 of last 3, at home: 0 wins from 1.") and "Next 5 opponents" (the run-in, with their average position). Under 3 games played, "This game" says "Too early to say".
- The rating is the same one shown on the Opposition report. It is only worked out for phone layouts, so TV screens are unchanged.

v30c - Clearer difficulty wording
- The bar on the phone dashboard is now headed "Run-in: your next 5 opponents" and underneath says, for example, "Medium run-in: these 5 opponents are on average 7th of 13 in the table. This is not a rating of the game above."
- The Opposition report card is now headed "Game Difficulty: this game only".

v30b - Native sharing
- On the Links sheet each row now has one Share button that opens the phone or iPad's own share menu (WhatsApp, Messages, Mail, Copy and so on). Where a device has no share menu (a desktop browser) the button is Copy. The separate WhatsApp button is gone.

v30a - Search goes straight to the team
- "Another club" then search: on phones and iPads, choosing a team now opens that team's home page directly. The links page (all the links for the team) is still shown on desktop, where it is useful for setting up TVs.
- The Share button beside the team name is now labelled "Links" so it is easy to find.

v30 - App navigation for phones and iPads
- Phones and iPads (touch devices up to iPad Pro size, and narrow windows) now open an "app" page: a team chip at the top, a Share button, and four tabs (Home, Fixtures, Next game, Leaders). The normal views load inside it, so you move between them without the browser Back button and without searching for the team again.
- Next game holds Match Stats and the Opposition report as a two-way toggle. On an iPad held sideways they show side by side. Match Stats, Opposition report and Home also use two columns on a wide iPad.
- The team chip opens "Choose a team" (the club teams, your recent teams, and "Another club" which goes to the search page). The team is remembered on the device: opening the bare address on a phone or iPad goes straight to the last team.
- The Share button replaces the old link buttons: This page, Match Stats, Opposition report, Fixtures, Leaders with WhatsApp and Copy, plus TV dashboard, TV fixtures and TV leaders links for clubhouse screens. Shared links are clean (no app parameters) and open in the right layout on any device.
- Light/Dark mode, Add to Home Screen and the version are inside the team chip sheet.
- Not changed: TV and desktop screens. Links with layout=tv or layout=wide, and wide non-touch screens, behave exactly as before. A link with layout=mobile opens the app page on any device. The links page now writes layout=tv on its "Standard / TV view" links.
- How it works: ?app=1 is the app page; each view loads inside it with ?embed=1.

v29g - Weather on Match Stats
- A weather card sits under the venue line on the Match Stats page, for home and away games: a factual headline, temperature, chance of rain and wind. Until about two weeks before the game it says "Weather not available yet". No kick-off time is implied. On wide screens the card is one slim line and the team crests are slightly smaller so the comparison bars keep their room. Uses the same free forecast and location lookup as the Opposition Report; a failed lookup simply shows no card.

v29f - Directions for elite sides
- Elite fixtures (feed flag "elite") now send Google Maps the official stadium name as the destination, for example the Premiership ground. Community fixtures are unchanged: "<club> Rugby Club" plus postcode if known.

v29e - Directions use the club name
- All Directions links (opposition report, WhatsApp message, Match Stats and Match Centre on phones) now go to "<club> Rugby Club" in Google Maps, for example "Ivybridge Rugby Club" for Ivybridge Women, Ivybridge II or Ivybridge 2nd XV. Team labels (Women, Ladies, Girls, Vandals, 1XV/2nd XV, and trailing I, II, III, IV, V, VI) are removed from the end of the name, up to three times. If the venue text contains a postcode it is added ("Tavistock Rugby Club PL19 9DR"). If there is no club name the venue text is used instead.
- The ground line shown on the report is still the venue text from the RFU, so it can be read against the map result. The separate "map search" fallback is no longer needed because every link now uses the club name.
- Limits: clubs whose Google Maps listing is not called "<name> Rugby Club" (for example Richmond FC, or a stadium used by an elite side) may still need a check. The destination is the club, which is where the game is played for community sides.

v29d - Phone links from Next fixture
- Phone layouts: the Next fixture panel on the team dashboard now has "Match Stats" and "Opposition Report" buttons for that team. The Match Centre next-game box has the same two buttons on narrow screens (800px and below). Neither appears on the TV layouts.

v29c - No directions link on TV screens
- Match Stats and Match Centre: the "Tap for directions" text and the venue link are hidden on wide screens (900px and up, which covers TVs and wall displays). Phones and small tablets still show the link. This follows the rule that map links never appear on TV screens.

v29b - Compact ground and directions
- Opposition report: the separate "Your ground / Their ground" card is gone. The ground name is now one line under the date, and the Directions button (or the map-search button when the address cannot be read) sits beside Share on WhatsApp.

v29a - Table headings and weather location
- League table column headings (#, Club, P, W, D, L, PF, PA, PD, TB, LB, Pts) are now bold, larger and bright on a filled band with a green underline, on the TV and phone dashboards, dark and light.
- Weather predictor and the TV banner forecast: the RFU venue text often has no postcode (for example "Hartley Park & Pavilion, Plymouth"). The location is now found from the postcode if there is one, otherwise from the town in the venue text, otherwise from the club name (Open-Meteo place search, Great Britain only). The forecast is for that town, so it is a close guide rather than the exact pitch. If no place is found the card is still left out.
- To see why a forecast is missing, open the opposition summary with &debug=weather, e.g. /?<team settings>&format=summary&detail=opposition&debug=weather. It lists the venue text and each lookup step.

v29 - Game preparation batch
- Opposition report: new Game Difficulty card at the top (Easy / Medium / Hard bar from the opponent's table position, their last 3 results and their record at the venue you play them at, with the three reasons and W/D/L chips, oldest to latest). It says "Too early to say" until the opponent has played 3 games. It is deliberately NOT shown on any TV screen, because the opposition could see it.
- Venue tag now reads "Away at Tavistock" or "Home at Ivybridge" (the club name is your team name without Women / 2nd XV / 1XV). The venue record card says whose ground it is.
- Ground strip with a blue Directions button (Google Maps), at home and away. If the address cannot be read it offers "Search for <club> RFC on the map" (a search, labelled as one). Match Stats and Match Centre venue lines are links too ("Tap for directions").
- Weather predictor card: forecast for the afternoon of the game from Open-Meteo (venue located from its postcode with postcodes.io; no keys). No kick-off time is shown. Factual headlines only (Dry with light wind, Some showers possible, Rain likely, Strong wind, Cold with a chance of frost, Mild for the time of year, Wet and windy). More than about two weeks ahead it says "Not available yet"; if the venue cannot be located the card is left out.
- Share on WhatsApp button on the report: a pre-written message (opponent, venue tag and date, Game Difficulty, scoring/conceding at the venue, last 3, close games, rest, forecast, directions or map search, report link). Lines with no data are left out. Nothing is sent automatically.
- Luck check card (opposition report for the opponent; phone dashboard for your own team): league table position against position by points difference per game, close-game W/L chips. Hidden until the club has played 5 games. Scores only.
- League position over time: two lines (your team and the opponent) from a Start point (all clubs level, alphabetical), weekly tables rebuilt from results (points, points difference, points scored, then name). Try bonuses are estimated, so earlier rounds are approximate; the latest position is exact. Line colours come from the crests (override with &colour= and &oppColour=); light mode darkens pale colours.
- Around you this weekend (opposition report and phone dashboard): clubs within 3 places of yours playing this Monday-Sunday, "A <club> win helps you", amber "Mixed" when two nearby clubs meet, and "Rest weekend" when your team has no game.
- Next fixture panel: the "Run-in" line is replaced by an Upcoming fixture difficulty bar (Easy / Medium / Hard from the opponents' average current position, next 5, at least 2 known)). Shown on phone layouts only, never on the TV screen, because a rating of named opponents should not be visible to visiting sides.
- League leaders wording (pane and phone panel): "Ivybridge Women: currently 6th, averaging 18.3 points scored per game" and similar; unit lines say "average points scored per game", "total points difference, all games" and so on.
- Fixtures TV board: a neutral banner above the list. "Next game" (opponent crest, name, position, Home/Away tag, This Saturday / Next Saturday wording, and a factual forecast for home games) or, after a result, "Last game" (score, W/D/L, margin) until the end of Sunday, then back to "Next game". No difficulty or form. Played rows are dimmed and unplayed rows say "To play". The banner is hidden when the next game is more than "Next Saturday" away.
- Test on DEV first: check the weather and Directions on a venue with a postcode, the position chart on a mid-season division, and the Fixtures TV banner.

v28g - Opposition report: common opponents for elite teams
- When the opponent plays in several competitions and your own team does too (elite sides such as Exeter), the common opponents card counts both teams' games across all competitions. For clubs in a single league it stays league-only. The footer says which applies.

v28f - Opposition report: all competitions
- For clubs that play in several competitions (e.g. Exeter: Prem, PREM Rugby Cup, Champions Cup) the opposition form cards (home/away, last 3 v season, close and heavy games, last results, rest and workload, their next game after yours) now count the opponent's games in every competition, found through the builder lookup. Each last result shows its competition, and the footer lists the competitions and game counts. Common opponents, top/bottom half and bonus points stay league-only, because positions and common opponents are only meaningful within one table. Competitions that cannot be read are skipped.

v28e - Link builder: competitions missing from the RFU API
- The RFU API lists only some of a team's competitions (Exeter Chiefs: Gallagher Prem and Champions Cup but not PREM Rugby Cup, which the website shows). The builder now also reads the RFU team page and adds any competition and division it links to (e.g. "PREM Rugby Cup Pool A"), so they appear in the League box. The "fromPage" field of /api/builder/team shows which ones came from the page.

v28d - Link builder diagnostics
- Some teams (e.g. Exeter Chiefs) appear in more competitions on englandrugby.com than the builder offered. The builder now lists any competition the RFU returns for the team but that gave no divisions or failed, in the message under the League box, instead of dropping it silently. Adding &debug=1 to /api/builder/team?team=<id> shows the raw competition list and what each returned, so the cause can be pinned down.

v28c - Opposition crest and W/D/L headers
- The opponent's crest (initials until it loads, or if the club has none) sits beside the report heading.
- The "stronger and weaker sides" card now has W / D / L as column headers with the numbers beneath, instead of a "1 · 0 · 0" string.

v28b - Opposition trend wording
- The trend card now says in words, separately for scoring and conceding, whether the opponent's last 3 games are MORE, LESS or about the same (within 2 points) than their season average, with the difference in points per game and the season average underneath.

v28a - Opposition report wording
- Every card and statement now names whose figure it is (the opponent's, or your team's), e.g. "Kingsbridge in their last 3 games, compared with their own season average: scoring about the same, conceding less". Rows say "Their ..." / "They ...", results are marked as the opponent's point of view, and the common-opponents columns are headed with both club names.

v28 - Opposition report
- New page for coaches: /?view=opposition (phone, stacked cards) and &layout=wide (wide-screen grid). No TV layout and no auto-refresh. Open by address like the other screens. Links added to the links page, the link builder and the share text as "Opposition Report (Mobile)" and "Opposition Report (Wide Screen)". No button on Match Stats.
- The opponent is the team's next fixture, counted from today (London date) onward, so it moves to the following opponent the day after a game. Home/away of that fixture decides whether the "At home" card shows their home or away record. No fixtures gives "No upcoming fixture found".
- Cards: at home/away, recent trend (last 3 v season), close and heavy games, last three results, common opponents, rest and workload, v top/bottom half, bonus points. Cards with no data are left out.
- Worked out from scores and the table only (no tries, penalties, set piece, cards, players). Small samples early in the season are flagged.
- Not built: &opponent=<club id> override and a builder dropdown.

v27c - Leaders trophy
- The League Leaders page (Mobile and TV) shows a trophy icon in the corner instead of the club crest, so nothing on the heading points at one club. The club still appears on each card as the rank line.

v27b - Leaders heading
- The League Leaders heading now shows the league name under "League Leaders" (same size the club name had) instead of the club name, since the club may not be a leader. The club still appears on each card as the "you" line with its rank.

v27a - Leaders: names when clubs are level
- On League Leaders (the view and the phone card), when several clubs share a top figure the card still says "4 clubs level" and now lists their names underneath (up to 8, then "+N more").

v27 - League context
- League points tile: shows the gap to the clubs either side, e.g. "6 behind 5th - 4 ahead of 7th" (red for the club above, green for the one below, "level with" when tied; at the top it reads "Top of the table - N clear of 2nd").
- Next fixture panel: a run-in line, "Run-in: next 5 opponents average 8th", from the opponents' current league positions (shown when at least 2 known opponents remain).
- Season snapshot: a highlights row with Current run (Won 3 / Lost 1 / Drew 1), Bonus points, Biggest win and Worst defeat.
- Phone layout: new "In the mix" panel (two clubs above and below with the points gap) under the stats, and a "League leaders" card near the bottom. Both are hidden on TV/tablet layouts, where the full table is already on screen.
- New League Leaders view: /?view=leaders plus the usual team settings (season, competition, division, team, teamName, friendlyName, theme); add &layout=tv for the full-screen board. Four cards - best attack and best defence (per game played), best points difference, most bonus points - each with the leader and this team's rank ("joint" when tied). It uses this team's own division. A note appears while any club has played fewer than 3 games.
- Links page and link builder: "League Leaders (Mobile)" and "League Leaders (TV View)" for every team; the share text includes the Leaders link.
- Match Centre: each team card shows the same gap line under the position / points / played tags.
- Everything is worked out from the live league table and the match results already fetched; nothing new is requested from the RFU.

v26b - Browser tab icon
- Every page now has the club icon in the browser tab and bookmarks (it was only used for the phone home-screen app before). The links page, PIN pages and release notes show it too.
- The icon files are open on DEV even before the PIN is entered; they contain nothing private.

v26a - Performance and resilience
- RFU data is still refreshed hourly, but the last good copy is now kept for up to 7 days. If the RFU site is slow, down, or shows its robot check, the screens carry on with that copy instead of an error; the "Updated" time shows when the data was really fetched.
- Requests to the RFU site time out after 8 seconds so one slow call cannot hold a screen up.
- PROD only: finished team dashboards, Match Centre, Match Stats and Fixtures pages are cached at the edge for 2 minutes, so several screens and phones opening at once share one build. DEV is never page-cached, so changes show straight away. Error pages are never cached, and a new release clears the cached pages automatically.
- Links page, link builder, welcome screen, calendar, PIN pages and release notes are not page-cached.

v26 - Auto-fit for TVs and tablets
- Standard team dashboard (TV layout): the page now measures its own content. If everything would not fit the screen (for example a long league table on an iPad), the whole page is scaled down just enough that every team and panel is visible; if there is spare height, the league table and the lower panels share it so the page fills the screen exactly. It will not scale below 50%.
- Match Centre and Fixtures TV: if a team name would be cut short (common on 4:3 screens such as iPads) the text is reduced a step at a time until it fits.
- Re-checks on rotation, resize and when crests finish loading. Phone layouts are unchanged.
- Known limit: the standard dashboard is designed for landscape screens. An iPad held upright (portrait) now fits the screen but the stat boxes and results list are tight; use landscape for a wall display.

v25c - Match Centre day names
- The badge on the Next game panel no longer counts days. It reads "Today", "Tomorrow", "This Saturday" (later in the current Monday-Sunday week), "Next Saturday" (the following week) or "Result due" (date passed, no result yet). Games further away show no badge; the big weekday and date are still there.

v25b - Match Centre countdown
- The weekday/date and the countdown now both use London time (the date used the server clock before, which could differ by a day around the clock change).
- A game whose date has passed but has no result yet now shows "Result due" instead of "Today". "Today" is only used on game day itself.
- Counting is by calendar day, so Tuesday to Saturday is "In 4 days" and the evening before is "Tomorrow". The page refreshes hourly, so the badge can be up to an hour behind right after midnight.

v25a - Match Centre
- The "Now and Next" screen is now called "Match Centre": the screen heading reads "Ivybridge RFC - Match Centre" and the links page card is renamed. Nothing else changes; existing links keep working.

v25 - Bolder Now and Next
- The Next game panel is now double width. It shows the weekday very large (SAT), the date and any kick-off time beneath it, and a countdown badge in the team's colour ("In 4 days", "Tomorrow", "Today"). The two teams are stacked beside it with larger crests and names, the Home/Away tag is top right of the panel, and the venue (when known) sits underneath.
- "Last game" is now "Last result", shown as a smaller panel with the date, the two teams and bigger scores; the winner stays highlighted.
- The team column is narrower, and the crests are larger. The phone layout keeps its stacked cards, with the new wording and a compact version of the Next game panel.

v24d - Links use the public domain
- Links created or shown by the site (the welcome screen and link builder, the links page, Home buttons) now always use https://thestatsboard.co.uk on PROD and https://dev.thestatsboard.co.uk on DEV, even when you opened the site on its irfu-tables.pages.dev or irfu-dev.pages.dev address. On the public domains nothing changes.
- The web addresses are the SITES list near the top of _worker.js, so a different domain only needs changing there.

v24c - Calendar events are all-day
- Every fixture added to the calendar is now an all-day event on the day of the game, whether or not the feed has a kick-off time. The time is not used. The venue is still included when the feed has one.

v24b - No duplicate fixtures
- The Fixtures pages and the calendar file now keep one entry per opponent per day. If the RFU feed lists the same fixture twice (for example once with a kick-off time and once without), only one appears, preferring the one with a time. Fixes fixtures being added to the calendar twice.
- If you still see doubles after this, check whether the event was added twice from your phone (each tap of "Add to calendar" imports again; the games have fixed IDs so most calendars replace rather than duplicate, but some do not).

v24a - Subscribe button removed
The "Subscribe" button on the phone Fixtures and Results page is gone; "Add to calendar" is the only calendar button. (The /calendar.ics file itself is unchanged.)

v24 - Head-to-head, Add to Home Screen, Add to calendar
HEAD-TO-HEAD
- Match Stats shows an "Earlier this season" line under the stat bars listing each earlier game between the two teams (date and score, home team first, winner in bold). Nothing is shown if they have not met yet. It uses the RFU results for this competition, so only this season's games appear.
ADD TO HOME SCREEN
- Every page now carries a web app manifest and icon (new Stats Board icon), so "Add to Home Screen" installs the page you were on: add the Mobile view and it opens the Mobile view; add Match Stats and it opens that. It opens full-screen with the Stats Board icon (the team's crest is not used for the icon).
- On phones, team pages show a button in the top bar: "Install app" on Android (Chrome) and "Add to Home Screen" on iPhone (it shows how: Share, then Add to Home Screen). The button disappears once the app is installed.
- Not included: working without a signal. The links page and PIN pages are not installable on purpose.
ADD TO CALENDAR
- The phone Fixtures and Results page has an "Add to calendar" button that downloads an .ics file of the team's upcoming games (/calendar.ics plus the team settings). (From v24c every game is an all-day event.) The venue is included when the feed has one.
- (A "Subscribe" button was added here and removed again in v24a.)
- The calendar needs no PIN. It is not on the TV board.

v23c - One crest rule on every screen
- Every screen now follows the same rule: show the club's crest when the RFU has one, otherwise a white circle (or rounded square on the dashboard) with the club's initials. The RFU default logo is no longer used anywhere (dashboard header, next fixture, league table).
- Initials are tidier and at most two letters. Words like FC, RFC, AFC, The, Rugby, Club and squad labels (1XV, 2nd XV) are skipped, then the first letter of the first and last remaining word is used: Richmond FC Women = RW, Exeter Saracens Women = EW, Ivybridge Women = IW. A one-word name uses its first two letters: Ivybridge RFC = IV, Cullompton = CU.
- Applies to the team dashboards (Standard and Mobile), Now and Next, Match Stats, Fixtures pages, and the welcome screen and link builder.

v23b - Team name back on the fixtures pages
- The team name is back top left on both fixtures pages, under the "2026-2027 Season Fixtures" heading and beside the crest. The smaller text on the right (TV board) and under the header (phone page) now shows only the league and the played/won/drawn/lost record.

v23a - Fixtures buttons and header
- The two fixtures buttons on the links page, link builder and welcome screen are now "Fixtures and Results (Mobile)" and "Fixtures and Results (TV View)". On the links page and welcome screen the Mobile one shows on phones and the TV View one on TVs and computers (use "Show all links" to see both).
- On both fixtures pages the team's crest is top left and the heading is the season, e.g. "2026-2027 Season Fixtures". The team name moves to the smaller text on the right (TV board) or under the heading (phone page), and the words "Season fixtures" / "Fixtures and results" are no longer repeated there.

v23 - Fixtures TV view
- New TV board: add &layout=tv to a Fixtures link (/?view=fixtures&layout=tv plus the usual team settings). It shows the whole season in date order, split across two full-screen columns with no scrolling (first half of the season on the left, second half on the right). Each row has the date, the opponent's crest and name, Home or Away, and the score with a W/D/L marker once the game has been played. Games not yet played show no score; the next game has a green outline. A game past its date with no result shows "Awaited". The row size adjusts to the number of games, and the page reloads itself every hour.
- Kick-off times are removed from both the TV board and the phone Fixtures page, so they match the other pages.
- "Fixtures TV view" is a new button on the links page (TV devices only), the link builder and the welcome screen.
- Fix: on the welcome screen, switching between light and dark mode would have pointed the "Fixtures and results" button at the wrong page (introduced in v22y). It now keeps the right link.

v22z - Fixtures page button label
The "Match Stats" button at the top of the Fixtures and results page is now "Next Match Stats", as it opens the next game's stats.

v22y - Fixtures and results page
- New page for each team: /?view=fixtures plus the same team settings as the dashboard (season, competition, division, team, teamName, friendlyName, theme). It lists the whole season: Upcoming (soonest first, the next game highlighted) and Results (most recent first, with score, W/D/L marker, Home or Away and the opponent's crest). The top shows the team's played, won, drawn and lost.
- A fixture whose date has passed but has no result yet shows "Result awaited". Kick-off times show only when the feed has one.
- Fixtures and results is a new button on the links page and the link builder (welcome screen and /builder), and is included in the "email/WhatsApp" share text. Like the other screens it needs no PIN.
- Limit: the page shows what the RFU feed returns for the team's competition this season. Earlier seasons are not included.
- The "Menu" button on the public pages (Match Stats, Now and Next, phone dashboard, link builder) is now "Home" and goes to the welcome screen. It used to go to the links page, which now asks for the club PIN. Use "Club access" on the welcome screen for the links page.

v22x - DEV PIN remembered for 30 minutes
- After a correct DEV PIN the device is remembered for 30 minutes (it was 30 days), then asks for the PIN again. The 30 minutes count from when the PIN was entered, not from the last page view.
- Only the DEV PIN changes. The club PIN on the links page still remembers a device for 30 days.

v22w - Custom domains
- The "Switch to DEV" / "Switch to PROD" buttons now go to https://thestatsboard.co.uk (PROD) and https://dev.thestatsboard.co.uk (DEV). The old irfu-tables.pages.dev and irfu-dev.pages.dev addresses keep working.
- SET UP (Cloudflare): in each Pages project > Custom domains > Set up a custom domain: thestatsboard.co.uk on the PROD project, dev.thestatsboard.co.uk on the DEV project. Wait for Active.
- PINs and cookies are per address, so each device enters the PIN once more on the new domains.

v22v - Club PIN for the dashboard links page
- The dashboard links page (/?view=teams or /teams) now asks for a PIN. A "Club access" link at the bottom of the welcome screen takes you there, and a correct PIN opens the page and remembers the device for 30 days.
- Every screen stays open to anyone with its address: team tables, Now and Next, Match Stats, the link builder and the welcome screen. TVs and phones need no PIN.
- SET UP (once, on PROD): Cloudflare Pages > the PROD project > Settings > Variables and Secrets > add a Secret called CLUB_PIN with the PIN you want, then redeploy. Until it is set, PROD keeps the links page locked and says so.
- DEV: already behind DEV_PIN, so the links page only asks for the club PIN if you also add CLUB_PIN to the DEV project (add it to test the PIN there).
- Changing CLUB_PIN signs every device out again. Wrong guesses are delayed by about a second. The PIN cookie (rfuClub) is separate from the DEV one.
- The link builder's "Menu" button is now "Home" and goes to the welcome screen, so visitors are not sent to the PIN page.

v22u - Now and Next headings
The "Last game" and "Next game" headings and their dates are now the same (larger) size, joined by a hyphen, e.g. "Last game - Sat 25 Oct". Only the Now and Next screen changes.

v22t - Release notes page on the DEV site
- The DEV site has a Release notes page at /release-notes (also reachable from the "Release notes" link after the version in the footer of the welcome, links and link builder pages). It shows this file. It exists only on DEV (behind the PIN); on PROD the address returns "Not found" and there is no link.
- The page shows a copy of this file that is built into _worker.js. The copy is refreshed whenever a new zip is made (see the CHANGE CONTROL notes at the top of _worker.js).

v22s - No venue wording when there is no venue
- When a venue cannot be read, nothing is shown: the "Venue details to be confirmed" line is gone from Match Stats, Now and Next and the Standard/Mobile dashboards, and the layout closes up. Venues are still shown whenever they can be read.
- Background (Topsham v Weston-super-Mare, match 1279084): the browser capture shows the venue ("Bonfire Field Exeter Road Topsham Exeter") is only in the HTML of the RFU match-centre page, with no separate data call, and that page returns a robot check to the worker. The page sends no CORS headers, so a script on another site cannot read it either. The worker still reads it whenever the RFU lets a request through (retried every 5 minutes, see v22r).
- Older notes below that mention "Venue details to be confirmed" describe earlier versions.

v22r - RFU robot-check pages are not cached
- Finding (Topsham v Weston-super-Mare, match 1279084): the RFU match-centre page sometimes returns a "verify that you are not a robot" challenge page to the worker instead of the real page, so no venue can be read. The feed itself had no venue for that game.
- The worker does not try to get past the challenge. It now recognises that page, never saves it as data (it used to be saved for an hour as if it were the real page), and retries after 5 minutes. The same protection applies to the league table page (the calculated table is used meanwhile).
- Dev only: the venue trace shows blockedByRfuChallenge: true for that case.
- Limit: if the RFU keeps challenging the worker, the venue stays "to be confirmed" for those games. Nothing in the dashboard can read it.

v22q - Venue trace shows small match-centre pages
- Dev only: when the match-centre page has no Location/Venue/Ground label, or is under 20 KB, &debug=venue now includes "head": the start of the page text (scripts and styles removed). Found because Topsham v Weston-super-Mare (match 1279084) returned only 2,566 bytes with no label.

v22p - More venue sources and a better venue trace
- Venue is now also read from feed fields named venueName, stadiumName, groundName, locationName, matchVenue and similar (previously only a few exact names such as venue, location and ground were recognised).
- The match-centre page lookup has a fallback: any "Location", "Venue" or "Ground" label followed by text is accepted, and a value of TBC is ignored.
- Dev only: &debug=venue on a plain team URL now also lists every venue-like field in the feed for the next game, and for the match-centre page shows the address used, its size, whether a Location/Venue/Ground label exists and the text around it.

v22o - Welcome call to action
- "To get started, search for an English rugby team." (was "club"), to match what the search finds.

v22n - Welcome screen wording
- Welcome text replaced with the new wording (description, free-of-charge and no-warranty paragraph, "To get started, search for an English rugby club."). The page description used by search engines and link previews matches.
- The search box placeholder is now "Try Exeter Chiefs" because the longer text was cut off on phones. "Search by club or team name." under the box is unchanged.

v22m - Recent teams on the welcome screen
- The welcome screen remembers the last 3 teams chosen (saved when a league is picked) and lists them under the search box with crest, name, league and season. Clicking one goes straight to its links.
- Choosing a team again moves it to the top without duplicating it. Each entry has an x to remove it and there is a Clear link.
- Stored only in that browser's local storage (key statsBoardRecent): team, league and season IDs and names, nothing personal, never sent to the server. It is per device and per site (DEV and PROD keep separate lists), and is lost if site data is cleared or in a private window. If storage is blocked the welcome screen works as before without the list.
- Saved entries keep the season they were chosen in, so when a new season starts, pick the team again to get the new season.

v22l - Form ring on the dashboards
- The Standard/TV and Mobile team dashboards now ring the most recent result in "Recent form - last five" with the same outline Match Stats uses (white in dark mode, dark in light mode). Nothing else on those pages changed.

v22k - DEV frame removed
- The amber border around every page on the DEV site is gone because it covered on-screen elements. The amber environment badge (bottom-right), the [DEV] tab title prefix and the PIN gate are unchanged.

v22j - UK dates and version on every page
- Build dates use UK DD-MMM-YYYY (03-Nov-2026) in the code header, /version, the page footers and these notes.
- Every generated page now shows "The Stats Board v22j - 03-Nov-2026". Pages that fit the screen (TV views, Match Stats, Now and Next, standard dashboard) get a small stamp centred along the bottom edge; pages that scroll (phone layouts) show it as a footer at the end. The PIN screen shows it too.

v22i - Change control and team crests
- Change control: version header and changelog in _worker.js, /version endpoint, version footer on the welcome, links and link builder pages, X-Stats-Board-Version header, release table above.
- Link builder (both the welcome screen and /builder): selecting a team now shows its crest and club name next to the team name, so you can confirm it is the right team. If the RFU has no crest for the team, its initials are shown instead. The crest also appears in the summary line once a league is chosen on the welcome screen.

---- Earlier notes ----
RFU Club Dashboard - match-centre venue fix

Deploy _worker.js and index.html to your existing Cloudflare Pages Advanced Mode project.

Venue behaviour:
- Uses venue/location fields already present in the fixtures JSON when available.
- If the fixture JSON has no venue, fetches the RFU match-centre page for that fixture ID.
- Extracts the Location value from the official match details section (the same HTML field confirmed in the supplied browser HAR capture).
- Falls back to “Venue details to be confirmed” only if neither source provides a location.

All existing dashboard features are retained, including club crests and RFU fallback logo, full league table priority, supporting statistics, and hourly refresh/cache.

Latest display adjustment (v5): league table club names increased from 13px to 15px for improved readability while retaining the existing table layout.

v8: points fix - bonus points now calculated consistently for both teams (losing bonus + 4-try bonus where tries supplied); 0-0 placeholder results no longer counted in table. Add ?debug=1 to the URL for a JSON diagnostic.
v9: ?debug=1 now also lists any bonus/tries/points-style fields found in the RFU feed and dumps two raw match objects, to locate where RFU supplies bonus data.
v10: league table now read from the official englandrugby.com table (TB, LB and Pts columns) because the results feed has no bonus-point data. If that page cannot be fetched or parsed, the calculated table is used as a fallback. ?debug=1 shows which source was used (tableSource / rfuTableError).
v11: league table shows Try Bonus (TB) and Lost Bonus (LB) columns instead of a single BP column.
v12: fixed double-encoded HTML entities (e.g. "&amp;amp;") in venue and club names so "Penzance & Newlyn" displays correctly.
v13: optional phone layout. Add &layout=mobile (always phone layout) or &layout=auto (phone layout below 700px wide) to the URL. Default (no layout parameter, or layout=tv) is unchanged. Phone layouts: scrolling single column, trimmed league table (PF/PA/PD hidden), safe-area padding for iPhone, Add-to-Home-Screen tags, and a refresh that only fires when the page is visible and at the top.
v14: in phone layouts (layout=mobile or layout=auto) tapping a club name in the league table opens the dashboard for that club. friendlyName is dropped for the other club; the TV layout is unchanged.
v15: links page listing Standard/TV and Mobile links (with copy buttons) for each team. Open /?view=teams (or /teams). Edit the TEAMS list at the top of _worker.js to add or change teams.
v16: new stacked all-teams screen view: add ?view=stack to the URL (optional &theme=light, &season=, &clubName=). Shows 1XV, 2nd XV and Women on one 16:9 page with last game and next game for each. Each team loads independently so one failing team does not blank the page. Also fixed opponent crest initials on the single-team page. Links page has a new "All teams, stacked" card.
v17: stacked view heading is now "Ivybridge RFC - Now and Next" (override with &clubName=); "P" now reads "Played"; Won/Lost/Draw tags removed from the last-game panel; Last game and Next game headings larger and bold; Ivybridge 2nd XV is now Ivybridge 2XV everywhere (including old links that still say 2nd XV, and our own side in fixtures/results); links page reorganised into sections (Club screens, Team dashboards) driven by a SECTIONS list in _worker.js, with the stacked view added.
v18: stacked view heading is now "Ivybridge RFC - Now and Next" (override with &clubName=). Links page card renamed "Now and Next".
v19: Last game and Next game panels now share the same layout (heading, date/time and Home/Away tag on one line, then the two teams, with the venue under Next game). Phone layout of the stacked view reworked: each team is one card with a sticky team header, panels separated by dividers, a sticky jump bar (1XV / 2XV / Women) at the top, and a refresh that only reloads when the page is at the top.
v20: removed the sticky team headers in the phone layout of the stacked view (they made the next card slide under the previous one while scrolling). The jump bar at the top stays pinned.
v21:
- Refresh is now hourly. RFU data (results feed, league table, match-centre pages, link builder lookups) is cached for one hour, using the Cloudflare Cache API plus an in-memory copy. Pages reload hourly (phones still only reload when visible and scrolled to the top).
- The "Updated" time now shows when the RFU data was last pulled, so it no longer changes on every page load. It only moves when the hourly cache expires. Single-team pages now show it too.
- The 2nd XV is now "The Vandals" everywhere (jump bar label "Vandals"). Old links saying "Ivybridge 2nd XV" or "Ivybridge 2XV" still work and display as The Vandals.
- Phone layouts (mobile team pages, Now and Next on a phone, link builder) have a "Menu" button back to the links page and a Light mode / Dark mode toggle. The choice is saved in the browser and applies to every page on that phone. TV layouts ignore the saved choice and keep using &theme=.
- Now and Next on a phone: each team card has a "Table & Stats" button that opens that team's mobile dashboard. Not shown on the TV layout.
- Links page: one Now and Next link. Every link on the page follows the Light/Dark toggle at the top, so copied links carry the selected theme. Plus a link to the new link builder.
- Link builder: /?view=builder (or /builder). Search any team on englandrugby.com, pick season and league, set the display name and theme, and copy Standard/TV, Mobile and Auto links.
- Builder API routes: /api/builder/search?name= and /api/builder/team?team=&season= (proxy englandrugby.com's own fixtures-and-results search API).
Note: Cloudflare's Cache API is most dependable on a custom domain. If the Updated time still moves on every load on a *.pages.dev address, the in-memory cache is the only layer working there.
v21b: link builder has a "Share links" button. On phones it opens the native share sheet (email, WhatsApp, Messages, Teams, etc.) with the TV, Mobile and Auto links, each with a one-line explanation of when to use it; on desktop it shows Email, WhatsApp and Copy all instead.
v21d: optional environment banner. In a test Pages project, add a variable ENV_LABEL (e.g. TEST) under Settings > Variables and Secrets, then redeploy. Every page then shows an amber frame, a "TEST environment" badge bottom-right, and "[TEST]" in the tab title, and is marked noindex. The banner floats over the page so no layout moves. Production has no ENV_LABEL, so the same zip shows nothing extra there.
v21e:
- PROD/DEV switch at the bottom of the links page ("You are on PROD - Switch to DEV" and vice versa), opening the same page on the other site. Addresses are set in SITES at the top of _worker.js. A site is DEV when its project has ENV_LABEL.
- Link builder button now uses /builder and all buttons/links use touch-action: manipulation, to stop missed or delayed first taps on phones.
v21g: Now and Next rows are colour-coded per team (1XV green, The Vandals gold, Women purple): coloured bar and tinted team panel on the TV layout, coloured top band on phone cards, matching jump-bar buttons. Change colours via "accent" in TEAMS; other teams get colours from a built-in palette.
v21h (preview): four row styles for Now and Next, selectable with &rows=a|b|c|d (a solid team panel, b title bar per row, c framed row, d coloured side tab). Without &rows the current style is used. Theme scripts now only swap the light/dark class.
v21i: framed rows (option C) are now the default on Now and Next. Women's colour changed to dark red (#a3202f, later lightened to #c0303f) to match their kit. Other styles still available via &rows=a|b|d.
v21k: Now and Next default row style switched to the coloured side tab (option D): a solid tab with the team's short name (1XV / Vandals / Women) on the TV layout, a coloured header strip on phone cards. Women's colour #c0303f. Other styles via &rows=a|b|c.

Fix: "Home record" and "Away record" headings are centred over their win/draw/loss figures (stronger rule, applies in the standard and mobile layouts).

v22: new Match Stats view. Add view=match to a team link (same season, competition, division, team, teamName and friendlyName settings as the dashboard), e.g. /?view=match&season=2026-2027&competition=1782&division=76176&team=124080&teamName=Ivybridge&friendlyName=Ivybridge%20Women&theme=dark
- Shows the selected team's next match (opponent, date, time, venue) with large crests and names, the home team always on the left, and seven mirrored bars: league position, points, wins, points scored, points conceded (fewer is better), home wins and away wins.
- Bars never fill the track (the leader is capped at 88%), the weaker side is faded, and a tally shows how many stats each side leads.
- Bar and crest-ring colours are taken from each club crest (crests are served through /api/crest so the page can read their colours). If both clubs come out similar, the opponent switches to a contrasting colour. Override with &colour=hex (selected team) and &oppColour=hex (opponent), e.g. &colour=1b7f3b.
- Light and dark via &theme=. On phones the crests sit above the date and each stat label sits above its pair of bars; the Menu button and saved Light/Dark toggle are shown. Reloads hourly.
- "Match Stats (next match)" links added to the links page for each team and to the link builder.

v22b: Match Stats refinements.
- The "Match Stats" heading is gone from the page (the browser tab is still titled Match Stats). NEXT MATCH, the date/time and the venue are now the large page header.
- Removed the "fewer is better" note and the stats-led tally at the bottom.
- Position and points under each crest removed. "Games played" is now the first bar (neutral: neither side is faded).
- HOME and AWAY are larger, bolder and filled with each team's colour.
- Recent form now reads oldest to latest, left to right, for BOTH teams, with the latest game ringed and labelled "latest", so it no longer looks reversed on the away side.

v22c: Match Stats fixes.
- Form: the away side's form is now right-justified (its class name clashed with the bar rows). "oldest" sits under the first result box and "recent" under the latest one (which is ringed), for both teams. The heading is now just "Form".
- Bars are now scaled against the best in the division (most points, wins, points scored and so on; fewest points conceded), so the leader's bar length changes from row to row instead of always being the same. League position is still scaled by rank. Add &scale=duel to the Match Stats link to go back to scaling the two teams against each other only. Bars still never fill the track (maximum 88%).

v22d: the ?debug=1 diagnostic (JSON view of the RFU feed and table calculations, mentioned in the v8-v10 notes above) now only works on the development site, i.e. a Pages project that has the ENV_LABEL variable set. On production, ?debug=1 is ignored and the normal page is shown.

v22e: Match Stats header now reads "NEXT GAME DAY"; the HOME and AWAY tags under each crest are smaller.

v22f - Venue for elite (Premiership) fixtures
- The RFU feed carries elite venues in a "stadium" field on the fixture. The worker now reads it first, then the other fields, then the community match page.
- Dev only: add &debug=venue to a plain team URL for a JSON trace of the venue lookup.
(An Opta feed lookup was tried and removed: Opta refuses requests from the worker with 403.)

v22g
- Match Stats: Recent Match Form is now newest -> oldest, left to right, for both teams (latest game keeps its white ring and "recent" caption; "oldest" removed). Heading is "Recent Match Form".
- Dashboard links page: shows only the links that suit the device (Standard / TV view on desktop and TV, Mobile view on phones). A "Show all links" link at the top reveals everything. Force with &device=mobile, &device=desktop or &device=all.
- Copy link buttons removed (links page and link builder rows). The builder keeps Share links; "Copy all" appears only as the fallback where the browser has no share sheet. The builder is not device-filtered on purpose, as it is used to make links for other devices.
- DEV PIN: the dev site (the project with ENV_LABEL) now asks for a PIN before showing anything. Set a variable DEV_PIN (as a Secret) on the DEV Pages project and redeploy. A correct PIN sets a 30-day cookie; changing DEV_PIN locks everyone out again. If DEV_PIN is not set, the dev site shows a "locked" message instead of its pages. Production is unaffected. Remove OPTA_USER/OPTA_PSW if you added them.

v22h - The Stats Board welcome screen
- Opening the site with no team, view or competition in the link (the bare address) now shows "The Stats Board" welcome screen instead of the default 1XV dashboard. Every link that carries parameters works exactly as before, including /teams and /builder.
- Search for any English rugby union team; results unfold underneath the search box. Choosing a team shows its leagues in place (a team with one league goes straight through, and a season picker appears when there is more than one season). The results then fold away, leaving a summary line with "Change team" and the links: Standard / TV view on desktop and TV, Mobile view on phones (Show all links reveals both), Match Stats, and Share links. Links follow the light/dark toggle.
- Uses the existing /api/builder/search and /api/builder/team endpoints, so no new variables are needed.
