# CLAUDE.md – הנחיות קבועות לסוכן

## על הפרויקט
משחק זיכרון בעברית (RTL) עם Firebase: Anonymous Auth, Cloud Firestore ו-Hosting.
פרויקט Firebase: `memory-game-36b36`. התכנון המלא נמצא ב-`PRD.md`. כל שינוי צריך להתאים לו, או לעדכן אותו.

## מבנה
- `public/index.html`, `public/style.css`, `public/app.js`: קובצי המשחק
- `public/firebase-config.js`: הגדרות החיבור ל-Firebase (ציבוריות, לא סוד)
- `firestore.rules`: כללי אבטחה
- `firebase.json`, `.firebaserc`: הגדרות פרסום

## כללים
- JavaScript נקי, בלי framework ובלי שלב build. Firebase SDK נטען מ-CDN של gstatic.
- **פרטיות:** לא לאסוף שום מידע מעבר לכינוי. לא להוסיף Google Analytics או כלי מעקב.
- כל שינוי במבנה המסמך ב-`scores` מחייב עדכון מקביל ב-`firestore.rules` וב-`PRD.md`.
- טקסטים בממשק בעברית, ו-`dir="rtl"` נשמר.
- לבדוק בכל שינוי שהמשחק עובד גם ברוחב 360px (נייד).
- לעשות commit קטן עם הודעה ברורה אחרי כל שלב.
- כדי לפרסם: `firebase deploy --only hosting,firestore:rules`. יש גם פרסום אוטומטי דרך GitHub Actions בכל push ל-main.
