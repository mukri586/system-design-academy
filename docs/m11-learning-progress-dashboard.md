# M11 — Learning progress dashboard

## Included
- Curriculum completion count and percentage.
- Completion breakdown by topic/category.
- Next incomplete lesson recommendation.
- M8 challenge completion, stage progress and best score.
- Knowledge-check correctness summary.
- Signed-in/guest status and account navigation.

## Data and privacy
- Reads the existing `sda-completed-lessons` and `sda-challenge-progress-v1` browser keys.
- If signed in, reads the learner's M8 cloud progress row from Supabase.
- Does not collect page views, keystrokes, clickstream, or third-party analytics.
- Lesson completion remains browser-local; M8 challenge progress can be cloud-synced.

## Limitations
- Knowledge-check score is not a full architecture-quality score.
- No time-on-task, streak, cohort or behavioral analytics are claimed because those events are not collected.
