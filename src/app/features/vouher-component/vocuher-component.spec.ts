import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VocuherComponent } from './vocuher-component';

describe('VocuherComponent', () => {
  let component: VocuherComponent;
  let fixture: ComponentFixture<VocuherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VocuherComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VocuherComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
