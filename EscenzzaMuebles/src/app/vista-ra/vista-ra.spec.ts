import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VistaRA } from './vista-ra';

describe('VistaRA', () => {
  let component: VistaRA;
  let fixture: ComponentFixture<VistaRA>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VistaRA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VistaRA);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
