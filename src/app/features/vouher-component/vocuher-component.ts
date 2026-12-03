import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AccountResponse } from '../../models/account';
import { AccountServices } from '../../services/account.services';
import { CategoryResponse } from '../../models/category';
import { CategoryService } from '../../services/category.services';
import { StoreResponse } from '../../models/store';
import { StoreServices } from '../../services/store.servoces';

@Component({
  selector: 'app-voucher-component',
  imports: [],
  templateUrl: './vocuher-component.html',
  styleUrl: './vocuher-component.css',
})
export class VoucherComponent implements OnInit {
  private accountService = inject(AccountServices);
  private categoryService = inject(CategoryService);
  private storeService = inject(StoreServices);

  storeSearch = signal<string>('');
  selectedStoreId = signal<number | null>(null); // Ajusta el tipo si tu ID es string/UUID
  showStoreDropdown = signal<boolean>(false);

  // Filtra las tiendas automáticamente cada vez que cambia storeSearch o stores
  filteredStores = computed(() => {
    const query = this.storeSearch().toLowerCase().trim();
    if (!query) return this.stores();
    // @ts-ignore
    return this.stores().filter((s) => s.name.toLowerCase().includes(query));
  });
  accounts = signal<AccountResponse[]>([]);
  categories = signal<CategoryResponse[]>([]);
  stores = signal<StoreResponse[]>([]);

  ngOnInit() {
    this.cargar();
  }
  cargar() {
    this.accountService.getAll().subscribe({
      next: (data) => this.accounts.set(data),
      error: (err) => console.log(err),
    });

    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
      error: (err) => console.log(err),
    });

    this.storeService.getAll().subscribe({
      next: (data) => this.stores.set(data),
      error: (err) => console.log(err),
    });
  }

  onStoreInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.storeSearch.set(value);
    this.selectedStoreId.set(null); // Si edita el texto, limpiamos el ID previo
    this.showStoreDropdown.set(true);
  }

  // Cuando selecciona una tienda de la lista desplegable
  selectStore(store: StoreResponse) {
    if (store.name != null) {
      this.storeSearch.set(store.name);
    }
    this.selectedStoreId.set(store.idStore);
    this.showStoreDropdown.set(false);
  }

  // Cierra el dropdown al hacer clic fuera
  closeStoreDropdown() {
    setTimeout(() => {
      this.showStoreDropdown.set(false);
    }, 150);
  }
}
