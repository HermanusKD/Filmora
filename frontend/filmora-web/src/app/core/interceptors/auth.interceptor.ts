
import { HttpInterceptorFn } from '@angular/common/http';
import { API_BASE } from '../api.config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  if (!token || !req.url.startsWith(API_BASE + '/')) {
    return next(req);
  }

  return next(req.clone({
    setHeaders: { Authorization: 'Bearer ' + token }
  }));
};
