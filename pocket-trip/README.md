# PocketTrip

Webová aplikácia na plánovanie cestovných itinerárov postavená na **Angular 18+** so správou stavu cez **Signals**, perzistenciou v `localStorage` a prvkami **Angular Material**.

## Funkcie aplikácie

- **Katalóg atrakcií (`attractions`):** Filtrovanie a prehľad miest podľa destinácie, kategórie, ceny a trvania s vlastnou pipe na formátovanie času.
- **Denný itinerár (`planner`):** Automatické rozloženie vybraných atrakcií do jednotlivých dní podľa zvoleného počtu dní (1 – 21) a synchronizácia cez query parametre.
- **Uložené cesty (`saved-trips`):** Vytváranie nových ciest s validáciou formulára, mazanie záznamov a opätovné otvorenie cesty v plánovači.

## Použité technológie a knižnice

- **Angular 18+** (standalone komponenty, Signals, `computed`, `effect`, Router)
- **Angular Material** (`MatIconModule`, `MatButtonModule`, `MatFormFieldModule`, `MatInputModule`, `MatSelectModule`)
- **uuid** — generovanie unikátnych identifikátorov pre uložené cesty
- **`localStorage`** — ukladanie vybranej destinácie, počtu dní, zvolených atrakcií a uložených ciest

## Spustenie projektu

```bash
npm install
ng serve