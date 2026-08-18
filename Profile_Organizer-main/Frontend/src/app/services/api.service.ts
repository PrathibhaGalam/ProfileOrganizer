import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private BASE = '';

  constructor(private http: HttpClient) {}

  private apiFetch<T>(
    path: string,
    token: string | null,
    options: any = {}
  ): Observable<T> {
    const method = (options.method || 'GET').toUpperCase();
    const headers = new HttpHeaders({
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });

    return (this.http.request(method, this.BASE + path, {
      ...options,
      headers,
      responseType: options.responseType || 'json',
      observe: 'body' as const,
    }) as Observable<T>).pipe(
      catchError((error) => {
        let message = `Request failed (${error.status})`;
        try {
          if (error.error instanceof ErrorEvent) {
            message = error.error.message;
          } else if (error.error) {
            message = error.error;
          } else {
            message = error.message || message;
          }
        } catch {}
        return throwError(() => new Error(message));
      })
    );
  }

  // Authentication endpoints
  loginStudent(username: string, password: string): Observable<any> {
    return this.apiFetch('/api1/Student/login', null, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
  }

  registerStudent(formData: FormData): Observable<any> {
    return this.apiFetch('/api1/Student/register', null, {
      method: 'POST',
      body: formData
    });
  }

  loginAdmin(username: string, password: string): Observable<any> {
    return this.apiFetch('/api2/Admin/login', null, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
  }

  registerAdmin(username: string, password: string): Observable<any> {
    return this.apiFetch('/api2/Admin/add', null, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
  }

  // Student endpoints
  getAllStudents(token: string): Observable<any> {
    return this.apiFetch('/api1/Student/all', token);
  }

  getStudent(token: string, rollNumber: string): Observable<any> {
    return this.apiFetch(
      `/api1/Student/retrieve?rn=${encodeURIComponent(rollNumber)}`,
      token
    );
  }

  addStudent(token: string, formData: FormData): Observable<any> {
    return this.apiFetch('/api1/Student/add', token, {
      method: 'POST',
      body: formData
    });
  }

  updateStudent(token: string, rollNumber: string, formData: FormData): Observable<any> {
    return this.apiFetch(
      `/api1/Student/update?rn=${encodeURIComponent(rollNumber)}`,
      token,
      {
        method: 'PUT',
        body: formData
      }
    );
  }

  deleteStudent(token: string, rollNumber: string): Observable<any> {
    return this.apiFetch(
      `/api1/Student/del?rn=${encodeURIComponent(rollNumber)}`,
      token,
      {
        method: 'DELETE'
      }
    );
  }

  // Coding Profile endpoints
  getCodingProfile(token: string, rollNumber: string): Observable<any> {
    return this.apiFetch(
      `/api3/CodeProfile/get?rn=${encodeURIComponent(rollNumber)}`,
      token
    );
  }

  addCodingProfile(token: string, profile: any): Observable<any> {
    return this.apiFetch('/api3/CodeProfile/add', token, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
  }

  updateCodingProfile(token: string, rollNumber: string, profile: any): Observable<any> {
    return this.apiFetch(
      `/api3/CodeProfile/update?rn=${encodeURIComponent(rollNumber)}`,
      token,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      }
    );
  }

  deleteCodingProfile(token: string, rollNumber: string): Observable<any> {
    return this.apiFetch(
      `/api3/CodeProfile/delete?rn=${encodeURIComponent(rollNumber)}`,
      token,
      {
        method: 'DELETE'
      }
    );
  }

  // Certificate endpoints
  uploadCertificate(
    token: string,
    rollNumber: string,
    file: File,
    desc?: string
  ): Observable<any> {
    const fd = new FormData();
    fd.append('file', file);
    return this.apiFetch(
      `/api4/Certificate/addOne?rn=${encodeURIComponent(rollNumber)}&desc=${encodeURIComponent(
        desc || file.name
      )}`,
      token,
      { method: 'PUT', body: fd }
    );
  }

  deleteCertificate(token: string, rollNumber: string, desc: string): Observable<any> {
    return this.apiFetch(
      `/api4/Certificate/deleteOne?rn=${encodeURIComponent(rollNumber)}&desc=${encodeURIComponent(desc)}`,
      token,
      { method: 'DELETE' }
    );
  }

  getCertificateUrl(id: string): string {
    return `/api4/Certificate/get/${id}`;
  }

  // Achievement endpoints
  uploadAchievement(
    token: string,
    rollNumber: string,
    file: File,
    desc?: string
  ): Observable<any> {
    const fd = new FormData();
    fd.append('file', file);
    return this.apiFetch(
      `/api5/Achievement/addOne?rn=${encodeURIComponent(rollNumber)}&desc=${encodeURIComponent(
        desc || file.name
      )}`,
      token,
      { method: 'PUT', body: fd }
    );
  }

  deleteAchievement(token: string, rollNumber: string, desc: string): Observable<any> {
    return this.apiFetch(
      `/api5/Achievement/deleteOne?rn=${encodeURIComponent(rollNumber)}&desc=${encodeURIComponent(desc)}`,
      token,
      { method: 'DELETE' }
    );
  }

  getAchievementUrl(id: string): string {
    return `/api5/Achievement/get/${id}`;
  }
}
