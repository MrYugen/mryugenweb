import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private apiUrl = 'https://www.mryugen.com/api/api_handler.php';

    constructor(private http: HttpClient) { }

    /**
     * Sends contact form data to the backend.
     * @param data { name: string, email: string, message: string }
     */
    sendContactForm(data: { name: string, email: string, message: string }): Observable<any> {
        return this.http.post(this.apiUrl, { action: 'contact', ...data });
    }

    /**
     * Subscribes a user to the newsletter with a specific tag.
     * @param data { email: string, tag?: string, name?: string }
     */
    subscribeToNewsletter(data: { email: string, tag?: string, name?: string }): Observable<any> {
        return this.http.post(this.apiUrl, { action: 'subscribe', ...data });
    }
}
