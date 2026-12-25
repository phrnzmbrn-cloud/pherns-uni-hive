# Pherns Uni Hive

Static GitHub Pages starter bundle with all fixes applied:
- Added missing `loadState()`, `saveState()`, and `daysFromToday()` helpers in `app.js`.
- Removed duplicate `#eventsNextBtn` listener and synced `eventsStage.dataset.step`.
- Added viewport resize clamping for dragged items.
- Styled `.events-stage`, `.notebook-wrap`, and `.under-box-cloth` in `styles.css`.
- Bumped asset cache-busting query to `?v=20261226-3` in `index.html`.

## Upload Structure
Place these files at the **root** of your GitHub repository (`main` branch):
- `index.html`
- `styles.css`
- `app.js`
- `assets/` (put all 20 lowercase `.png` files here)

## Required `assets/` PNGs (20 total)
1. `bg-static.png`
2. `bg-parallax.png`
3. `box-closed.png`
4. `box-open.png`
5. `under-box-cloth.png`
6. `btn-home.png`
7. `btn-medicine.png`
8. `btn-calendar.png`
9. `btn-key.png`
10. `btn-ace.png`
11. `btn-film.png`
12. `page-course.png`
13. `page-course-cta.png`
14. `page-calendar.png`
15. `page-calendar-cta.png`
16. `paper-events.png`
17. `paper-todo.png`
18. `counter-doomsday.png`
19. `counter-freedom.png`
20. `btn-events-flip.png`
