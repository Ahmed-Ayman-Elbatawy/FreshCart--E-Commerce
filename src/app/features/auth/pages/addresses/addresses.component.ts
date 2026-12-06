import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth.service';
import { Address } from '../../models/address.interface';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-addresses',
  styleUrl: './addresses.component.css',
  templateUrl: './addresses.component.html',
})
export class AddressesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly platformId = inject(PLATFORM_ID);

  allAddresses = signal<Address[] | null>(null);
  isModalOpen = signal(false);
  editingAddress = signal<Address | null>(null);
  isSubmitting = signal(false);
  deletingId = signal<string | null>(null);
  errorText = signal('');

  addressForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    details: ['', [Validators.required, Validators.minLength(5)]],
    phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getAddressesData();
    }
  }

  getAddressesData(): void {
    this.authService.getAllAddress().subscribe({
      next: (res) => {
        console.log(res);
        this.allAddresses.set(res.data);
      },
    });
  }

  openAddModal(): void {
    this.editingAddress.set(null);
    this.errorText.set('');
    this.addressForm.reset();
    this.isModalOpen.set(true);
  }

  openEditModal(address: Address): void {
    this.editingAddress.set(address);
    this.errorText.set('');
    this.addressForm.patchValue({
      name: address.name,
      details: address.details,
      phone: address.phone,
      city: address.city,
    });
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.editingAddress.set(null);
    this.errorText.set('');
    this.addressForm.reset();
  }

  submitAddress(): void {
    this.errorText.set('');

    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    if (this.editingAddress()) {
      this.authService.addAddress(this.addressForm.value).subscribe({
        next: (res) => {
          console.log(res);
          this.isSubmitting.set(false);
          this.toastr.success(res?.message || 'Address updated successfully.');
          this.closeModal();
          this.getAddressesData();
        },
        error: (err) => {
          console.error(err);
          this.isSubmitting.set(false);
          this.toastr.error(err?.error?.message || 'Failed to update address.');
        },
      });
    } else {
      this.authService.addAddress(this.addressForm.value).subscribe({
        next: (res) => {
          console.log(res);
          this.isSubmitting.set(false);
          this.toastr.success(res?.message || 'Address added successfully.');
          this.closeModal();
          this.getAddressesData();
        },
        error: (err) => {
          console.error(err);
          this.isSubmitting.set(false);
          this.toastr.error(err?.error?.message || 'Failed to add address.');
        },
      });
    }
  }

  deleteAddress(addressId: string): void {
    this.errorText.set('');
    this.deletingId.set(addressId);

    this.authService.removeAddress(addressId).subscribe({
      next: (res) => {
        console.log(res);
        this.deletingId.set(null);
        this.toastr.success(res?.message || 'Address removed successfully.');
        this.getAddressesData();
      },
      error: (err) => {
        console.error(err);
        this.deletingId.set(null);
        this.toastr.error(err?.error?.message || 'Failed to remove address.');
      },
    });
  }
}
