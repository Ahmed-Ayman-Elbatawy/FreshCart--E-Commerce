import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewsleterSectionComponent } from './newsleter-section.component';

describe('NewsleterSectionComponent', () => {
  let component: NewsleterSectionComponent;
  let fixture: ComponentFixture<NewsleterSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsleterSectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsleterSectionComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
