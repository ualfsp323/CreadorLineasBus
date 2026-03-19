import {Routes} from '@angular/router';
import {Home} from './home/home';
import {LineaForm} from './linea-form/linea-form';
import {LineaList} from './linea-list/linea-list';
import {LineaDetail} from './linea-detail/linea-detail';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Paradas de Bus',
  },
  {
    path: 'lineas/nueva',
    component: LineaForm,
    title: 'Crear linea',
  },
  {
    path: 'lineas',
    component: LineaList,
    title: 'Lineas',
  },
  {
    path: 'lineas/:id',
    component: LineaDetail,
    title: 'Detalle de linea',
  },
];
