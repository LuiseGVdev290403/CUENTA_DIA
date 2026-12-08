import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { AccountResponse } from '../../models/account';
import { AccountServices } from '../../services/account.services';
import { CategoryResponse } from '../../models/category';
import { CategoryService } from '../../services/category.services';
import { StoreResponse } from '../../models/store';
import { StoreServices } from '../../services/store.servoces';
import { ProductServices } from '../../services/product.services';
import { ProductRequest, ProductResponse } from '../../models/product';
import { VoucherRequest, VoucherDetailsRequest } from '../../models/voucher';
import { VoucherService } from '../../services/voucher.services'; // Verifica el nombre exacto de tu archivo/clase

interface VoucherItem {
  name: string;
  description: string;
  categoryId: number;
  categoryName?: string | null;
  quantity: number;
  price: number;
  subtotal: number;
}

@Component({
  selector: 'app-voucher-component',
  imports: [FormsModule],
  templateUrl: './vocuher-component.html',
  styleUrl: './vocuher-component.css',
})
export class VoucherComponent implements OnInit {
  private accountService = inject(AccountServices);
  private categoryService = inject(CategoryService);
  private storeService = inject(StoreServices);
  private productService = inject(ProductServices);
  private voucherService = inject(VoucherService); // Servicio real inyectado

  storeSearch = signal<string>('');
  selectedStoreId = signal<number | null>(null);
  showStoreDropdown = signal<boolean>(false);
  selectedAccount = signal<number | null>(null);
  purchaseDate = signal<string>('09/10/2026');

  itemName = signal<string>('');
  itemDescription = signal<string>('');
  itemCategoryId = signal<number | null>(null);
  itemQuantity = signal<number>(1);
  itemPrice = signal<number>(0.0);

  voucherItems = signal<VoucherItem[]>([]);

  totalAmount = computed(() => {
    return this.voucherItems().reduce((acc, item) => acc + item.subtotal, 0);
  });

  filteredStores = computed(() => {
    const query = this.storeSearch().toLowerCase().trim();
    if (!query) return this.stores();
    return this.stores().filter((s: StoreResponse) => s.name?.toLowerCase().includes(query));
  });

  accounts = signal<AccountResponse[]>([]);
  categories = signal<CategoryResponse[]>([]);
  stores = signal<StoreResponse[]>([]);
  products = signal<ProductResponse[]>([]);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.accountService.getAll().subscribe({
      next: (data) => {
        this.accounts.set(data);
        if (data.length > 0) this.selectedAccount.set(data[0].id);
      },
      error: (err) => console.log(err),
    });

    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        if (data.length > 0) this.itemCategoryId.set(data[0].id);
      },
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
    this.selectedStoreId.set(null);
    this.showStoreDropdown.set(true);
  }

  selectStore(store: StoreResponse) {
    if (store.name != null) {
      this.storeSearch.set(store.name);
    }
    this.selectedStoreId.set(store.idStore);
    this.showStoreDropdown.set(false);
  }

  closeStoreDropdown() {
    setTimeout(() => {
      this.showStoreDropdown.set(false);
    }, 150);
  }

  addLocalItem() {
    const name = this.itemName().trim();
    const desc = this.itemDescription().trim();
    const catId = Number(this.itemCategoryId());
    const qty = Number(this.itemQuantity());
    const price = Number(this.itemPrice());

    if (!name || qty <= 0 || price < 0) return;

    const foundCategory = this.categories().find((c) => c.id === catId);

    const newItem: VoucherItem = {
      name: name,
      description: desc,
      categoryId: catId,
      categoryName: foundCategory ? foundCategory.name : 'General',
      quantity: qty,
      price: price,
      subtotal: qty * price,
    };

    this.voucherItems.update((list) => [...list, newItem]);

    this.itemName.set('');
    this.itemDescription.set('');
    this.itemQuantity.set(1);
    this.itemPrice.set(0.0);
  }

  // Guarda cada producto en BD -> captura sus IDs -> envía el POST real del Voucher
  createProduct() {
    const items = this.voucherItems();
    if (items.length === 0) return;

    const productRequests = items.map((item) => {
      const productPayload: ProductRequest = {
        name: item.name,
        description: item.description,
        price: item.price,
        date: new Date(),
        unitMed: 'und',
      };
      return this.productService.create(productPayload);
    });

    forkJoin(productRequests)
      .pipe(
        switchMap((createdProducts: ProductResponse[]) => {
          const voucherDetails: VoucherDetailsRequest[] = createdProducts.map((prod, index) => {
            const currentItem = items[index];
            return {
              description: currentItem.description,
              quantity: currentItem.quantity,
              unit_price: currentItem.price,
              subtotal: currentItem.subtotal,
              productId: prod.id,
            };
          });

          const voucherPayload: VoucherRequest = {
            price: this.totalAmount(),
            description: 'Compra general',
            date: new Date(this.purchaseDate()),
            receipt_url: null,
            userId: 1,
            storeId: this.selectedStoreId(),
            accountId: this.selectedAccount(),
            tagsId: [],
            voucherDetails: voucherDetails,
          };

          // AQUÍ SE EJECUTA EL POST REAL DEL VOUCHER AL BACKEND
          return this.voucherService.create(voucherPayload);
        }),
      )
      .subscribe({
        next: (voucherGuardado) => {
          console.log('Voucher registrado en BD:', voucherGuardado);
          this.voucherItems.set([]);
          this.storeSearch.set('');
          this.selectedStoreId.set(null);
        },
        error: (err) => {
          console.error('Error guardando productos o voucher:', err);
        },
      });
  }
}
