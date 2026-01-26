import { map, Observable } from 'rxjs';

export interface ApiResponse<T> {
    data: T;
    timestamp: string;
}

/**
 * Extracts data from API response wrapper
 * Backend returns { data: T, timestamp: string }
 */
export function extractData<T>() {
    return (source: Observable<ApiResponse<T>>): Observable<T> => {
        return source.pipe(
            map(response => response.data)
        );
    };
}
