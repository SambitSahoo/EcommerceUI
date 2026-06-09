import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Product {
  id: string;
  name: string;
  summary?: string;
  description: string;
  price: number;
  imageFile?: string;
  imageUrl?: string;   // mapped from imageFile
  brands?: { id?: string; name: string };
  types?: { id?: string; name: string };
}

export interface Pagination<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: T[];
}

@Injectable({
  providedIn: 'root'
})
export class CatalogService {
  private apiUrl = '/api/v1/catalog';

  constructor(private http: HttpClient) {}

  getProducts(pageIndex: number = 1, pageSize: number = 15, sort?: string): Observable<Pagination<Product>> {
    const safePageIndex = pageIndex < 1 ? 1 : pageIndex;

    let params = new HttpParams()
      .set('pageIndex', safePageIndex.toString())
      .set('pageSize', pageSize.toString());

    if (sort) {
      params = params.set('sort', sort);
    }

    return this.http.get<Pagination<Product>>(`${this.apiUrl}/GetAllProducts`, { params }).pipe(
      map(response => ({
        ...response,
        data: response.data.map(p => ({
          ...p,
          imageUrl: p.imageFile && p.imageFile !== 'string' ? `assets/images/${p.imageFile}` : 'assets/images/placeholder.png'
        }))
      }))
    );
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/GetProductById/${id}`);
  }

  searchProducts(query: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/GetProductByName/${query}`);
  }

  getProductsByBrand(brandName: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/GetProductsByBrandName/${brandName}`);
  }

  getAllBrands(): Observable<{ id: string; name: string }[]> {
    return this.http.get<{ id: string; name: string }[]>(`${this.apiUrl}/GetAllBrands`);
  }

  getAllTypes(): Observable<{ id: string; name: string }[]> {
    return this.http.get<{ id: string; name: string }[]>(`${this.apiUrl}/GetAllTypes`);
  }
}
