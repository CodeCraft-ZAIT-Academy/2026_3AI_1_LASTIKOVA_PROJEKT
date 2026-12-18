import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { AttractionsListComponent } from './features/attractions/attractions-list/attractions-list';
import { AttractionDetailComponent } from './features/attractions/attraction-detail/attraction-detail';
import { PlannerComponent } from './features/planner/planner';
import { SavedTripsComponent } from './features/saved-trips/saved-trips';
import { NotFound } from './features/not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'attractions', component: AttractionsListComponent },
  { path: 'attractions/:id', component: AttractionDetailComponent },
  { path: 'planner', component: PlannerComponent },
  { path: 'saved', component: SavedTripsComponent },
  { path: '**', component: NotFound },
];