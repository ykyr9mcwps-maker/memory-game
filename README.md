# 🧠 משחק זיכרון – Memory Game

משחק זיכרון קלאסי בדפדפן: הופכים קלפים, מוצאים את כל 8 הזוגות מהר ככל האפשר ובכמה שפחות מהלכים, ומתחרים בלוח מובילים משותף.

**לשחק:** https://memory-game-36b36.web.app

## תכונות
- מסך פתיחה עם הוראות
- כניסה עם כינוי בלבד (הזדהות אנונימית ב-Firebase Authentication)
- ניקוד לפי זמן ומספר מהלכים
- שמירת תוצאות ב-Cloud Firestore ולוח מובילים משותף (Top 10) שמתעדכן בזמן אמת
- מותאם למחשב ולנייד
- כללי אבטחה ב-Firestore: כתיבה רק למשתמש מאומת, ולידציה לשדות, בלי עריכה ובלי מחיקה

## טכנולוגיות
HTML, CSS, JavaScript · Firebase (Auth, Firestore, Hosting) · GitHub Actions

## מבנה המאגר
| קובץ | תפקיד |
|---|---|
| `PRD.md` | מסמך התכנון: חוקים, ניקוד, מסכים ומבנה נתונים |
| `CLAUDE.md` | הנחיות קבועות לסוכן Claude Code |
| `public/` | קובצי המשחק |
| `firebase.json`, `firestore.rules` | הגדרות Firebase וכללי אבטחה |
| `.github/workflows/deploy.yml` | פרסום אוטומטי ל-Firebase Hosting |

## הרצה מקומית
אפשר לפתוח את `public/index.html` דרך שרת סטטי כלשהו, למשל `npx serve public`.

---
נבנה כמטלת כיתה בקורס, בעזרת Claude.
