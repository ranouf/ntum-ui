import { AsyncPipe, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, startWith } from 'rxjs';
import {
  NtumAvatarComponent,
  NtumAlertComponent,
  NtumProgressBarComponent,
  NtumSpinnerComponent,
  NtumTooltipComponent,
  NtumLoadingOverlayComponent,
  NtumToastComponent,
  NtumPopoverComponent,
  NtumDialogComponent,
  NtumConfirmationDialogComponent,
  NtumDrawerComponent,
  NtumMetricCardComponent,
  NtumThemeToggleComponent,
  NtumLanguageSwitcherComponent,
  type NtumLanguageOption,
  NtumSectionComponent,
  NtumSidebarComponent,
  type NtumSidebarItem,
  NtumToolbarComponent,
  NtumCalendarComponent,
  NtumDateRangeComponent,
  type NtumDateRangeValue,
  NtumChartComponent,
  type NtumChartPoint,
  NtumAutocompleteComponent,
  NtumDatePickerComponent,
  NtumDateRangePickerComponent,
  type NtumDateRange,
  NtumFileUploadComponent,
  NtumTimePickerComponent,
  NtumBadgeComponent,
  NtumButtonComponent,
  NtumButtonGroupComponent,
  NtumButtonVariant,
  NtumCardComponent,
  NtumPaginationComponent,
  NtumEmptyStateComponent,
  NtumSkeletonComponent,
  NtumTableComponent,
  NtumDataGridComponent,
  NtumFilterBarComponent,
  NtumActiveFiltersComponent,
  type NtumActiveFilter,
  NtumTabsComponent,
  type NtumTab,
  NtumAccordionComponent,
  type NtumAccordionItem,
  NtumBreadcrumbComponent,
  type NtumBreadcrumbItem,
  NtumStepperComponent,
  type NtumStep,
  NtumMenuComponent,
  type NtumMenuItem,
  NtumDropdownComponent,
  type NtumDropdownOption,
  type NtumDataGridColumn,
  type NtumDataGridRow,
  type NtumTableColumn,
  type NtumTableRow,
  NtumCheckboxComponent,
  NtumChipComponent,
  NtumFieldValueComponent,
  NtumFieldComponent,
  NtumEmailInputComponent,
  NtumFormErrorMessageComponent,
  NtumIconComponent,
  NtumIconButtonComponent,
  NtumInputComponent,
  NtumLinkComponent,
  NtumNumberInputComponent,
  NtumPercentInputComponent,
  NtumMoneyInputComponent,
  NtumPasswordInputComponent,
  NtumPhoneInputComponent,
  NtumRadioGroupComponent,
  NtumSearchInputComponent,
  type NtumRadioOption,
  NtumSeparatorComponent,
  NtumSelectComponent,
  type NtumSelectOption,
  NtumSwitchComponent,
  NtumTextInputComponent,
  NtumTextareaComponent,
  NtumTitleComponent,
} from 'ntum-ui';

@Component({
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    NtumAvatarComponent,
    NtumAlertComponent,
    NtumProgressBarComponent,
    NtumSpinnerComponent,
    NtumTooltipComponent,
    NtumLoadingOverlayComponent,
    NtumToastComponent,
    NtumPopoverComponent,
    NtumDialogComponent,
    NtumConfirmationDialogComponent,
    NtumDrawerComponent,
    NtumMetricCardComponent,
    NtumThemeToggleComponent,
    NtumLanguageSwitcherComponent,
    NtumSectionComponent,
    NtumSidebarComponent,
    NtumToolbarComponent,
    NtumCalendarComponent,
    NtumDateRangeComponent,
    NtumChartComponent,
    NtumAutocompleteComponent,
    NtumDatePickerComponent,
    NtumDateRangePickerComponent,
    NtumFileUploadComponent,
    NtumTimePickerComponent,
    NtumBadgeComponent,
    NtumButtonComponent,
    NtumButtonGroupComponent,
    NtumCardComponent,
    NtumPaginationComponent,
    NtumEmptyStateComponent,
    NtumSkeletonComponent,
    NtumTableComponent,
    NtumDataGridComponent,
    NtumFilterBarComponent,
    NtumActiveFiltersComponent,
    NtumTabsComponent,
    NtumAccordionComponent,
    NtumBreadcrumbComponent,
    NtumStepperComponent,
    NtumMenuComponent,
    NtumDropdownComponent,
    NtumCheckboxComponent,
    NtumChipComponent,
    NtumFieldValueComponent,
    NtumFieldComponent,
    NtumEmailInputComponent,
    NtumFormErrorMessageComponent,
    NtumIconComponent,
    NtumIconButtonComponent,
    NtumInputComponent,
    NtumLinkComponent,
    NtumNumberInputComponent,
    NtumPercentInputComponent,
    NtumMoneyInputComponent,
    NtumPasswordInputComponent,
    NtumPhoneInputComponent,
    NtumRadioGroupComponent,
    NtumSearchInputComponent,
    NtumSeparatorComponent,
    NtumSelectComponent,
    NtumSwitchComponent,
    NtumTextInputComponent,
    NtumTextareaComponent,
    NtumTitleComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly variants = NtumButtonVariant;
  protected readonly theme$ = new BehaviorSubject<'light' | 'dark'>('light');
  protected readonly language$ = new BehaviorSubject('en');
  protected readonly languages: readonly NtumLanguageOption[] = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
  ];
  protected readonly sidebarItems: readonly NtumSidebarItem[] = [
    { id: 'overview', label: 'Overview', href: '#button-title' },
    { id: 'activity', label: 'Activity', href: '#data-grid-title' },
  ];
  protected readonly calendarDate$ = new BehaviorSubject('2026-12-14');
  protected readonly reportRange$ = new BehaviorSubject<NtumDateRangeValue>({
    start: '2026-12-01',
    end: '2026-12-14',
  });
  protected readonly chartPoints: readonly NtumChartPoint[] = [
    { label: 'Atlas', value: 42 },
    { label: 'Boreal', value: 28 },
  ];
  protected readonly dialogOpen$ = new BehaviorSubject(false);
  protected readonly confirmationOpen$ = new BehaviorSubject(false);
  protected readonly drawerOpen$ = new BehaviorSubject(false);
  protected readonly lastConfirmation$ = new BehaviorSubject('No decision yet');
  protected readonly count$ = new BehaviorSubject(0);
  protected readonly chipVisible$ = new BehaviorSubject(true);
  protected readonly nameControl = new FormControl('Ada', { nonNullable: true });
  protected readonly nameValue$ = this.nameControl.valueChanges.pipe(
    startWith(this.nameControl.value),
  );
  protected readonly notesControl = new FormControl('A note about the project', {
    nonNullable: true,
  });
  protected readonly acceptedControl = new FormControl(false, { nonNullable: true });
  protected readonly notificationsControl = new FormControl(false, { nonNullable: true });
  protected readonly regionControl = new FormControl('', { nonNullable: true });
  protected readonly regionOptions: readonly NtumSelectOption[] = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
  ];
  protected readonly deliveryControl = new FormControl('pickup', { nonNullable: true });
  protected readonly deliveryOptions: readonly NtumRadioOption[] = [
    { value: 'pickup', label: 'Pickup' },
    { value: 'mail', label: 'Mail' },
  ];
  protected readonly quantityControl = new FormControl<number | null>(2.5);
  protected readonly galleryPage$ = new BehaviorSubject(1);
  protected readonly projectColumns: readonly NtumTableColumn[] = [
    { key: 'name', header: 'Project' },
    { key: 'tasks', header: 'Tasks', align: 'right' },
  ];
  protected readonly projectRows: readonly NtumTableRow[] = [
    { name: 'Atlas', tasks: 3 },
    { name: 'Orbit', tasks: 7 },
  ];
  protected readonly gridColumns: readonly NtumDataGridColumn[] = [
    { key: 'name', header: 'Project', sortable: true },
    { key: 'tasks', header: 'Tasks', sortable: true, align: 'right' },
  ];
  protected readonly gridRows: readonly NtumDataGridRow[] = [
    { id: 'atlas', name: 'Atlas', tasks: 3 },
    { id: 'orbit', name: 'Orbit', tasks: 7 },
  ];
  protected readonly filterQueryControl = new FormControl('Atlas', { nonNullable: true });
  protected readonly activeFilters$ = new BehaviorSubject<readonly NtumActiveFilter[]>([
    { key: 'region', label: 'Region', value: 'North' },
    { key: 'status', label: 'Status', value: 'Open' },
  ]);
  protected readonly projectTabs: readonly NtumTab[] = [
    { id: 'overview', label: 'Overview', content: 'Project overview' },
    { id: 'activity', label: 'Activity', content: 'Recent activity' },
  ];
  protected readonly activeTab$ = new BehaviorSubject('overview');
  protected readonly accordionItems: readonly NtumAccordionItem[] = [
    { id: 'summary', title: 'Summary', content: 'A concise project summary.' },
    { id: 'details', title: 'Details', content: 'More information about the project.' },
  ];
  protected readonly expandedAccordionIds$ = new BehaviorSubject<readonly string[]>([]);
  protected readonly breadcrumbItems: readonly NtumBreadcrumbItem[] = [
    { label: 'Home', href: '#button-title' },
    { label: 'Projects', href: '#table-title' },
    { label: 'Atlas' },
  ];
  protected readonly projectSteps: readonly NtumStep[] = [
    { id: 'details', label: 'Details' },
    { id: 'review', label: 'Review' },
    { id: 'publish', label: 'Publish' },
  ];
  protected readonly currentStep$ = new BehaviorSubject('review');
  protected readonly projectMenuItems: readonly NtumMenuItem[] = [
    { id: 'edit', label: 'Edit project' },
    { id: 'share', label: 'Share project' },
  ];
  protected readonly lastMenuAction$ = new BehaviorSubject<string | null>(null);
  protected readonly regionChoices: readonly NtumDropdownOption[] = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
  ];
  protected readonly regionChoice$ = new BehaviorSubject('north');
  protected readonly percentControl = new FormControl<number | null>(42.5);
  protected readonly moneyControl = new FormControl<number | null>(125.75);
  protected readonly projectCodeControl = new FormControl('NTUM', { nonNullable: true });
  protected readonly emailControl = new FormControl('ada@example.com', { nonNullable: true });
  protected readonly passwordControl = new FormControl('secret123', { nonNullable: true });
  protected readonly phoneControl = new FormControl('+14165550123', { nonNullable: true });
  protected readonly searchControl = new FormControl('components', { nonNullable: true });
  protected readonly frameworkControl = new FormControl('Angular', { nonNullable: true });
  protected readonly frameworkOptions = ['Angular', 'React', 'Vue'];
  protected readonly startDateControl = new FormControl('2026-12-14', { nonNullable: true });
  protected readonly startTimeControl = new FormControl('09:30', { nonNullable: true });
  protected readonly tripDatesControl = new FormControl<NtumDateRange | null>({
    start: '2026-12-14',
    end: '2026-12-20',
  });
  protected readonly attachmentsControl = new FormControl<readonly File[]>([], {
    nonNullable: true,
  });
  protected readonly lastSearch$ = new BehaviorSubject<string | null>(null);
  private readonly document = inject(DOCUMENT);

  protected toggleTheme(): void {
    const nextTheme = this.theme$.value === 'light' ? 'dark' : 'light';
    this.setTheme(nextTheme);
  }

  protected setTheme(nextTheme: 'light' | 'dark'): void {
    this.document.documentElement.dataset['theme'] = nextTheme;
    this.theme$.next(nextTheme);
  }

  protected increment(): void {
    this.count$.next(this.count$.value + 1);
  }

  protected removeChip(): void {
    this.chipVisible$.next(false);
  }

  protected restoreChip(): void {
    this.chipVisible$.next(true);
  }

  protected submitSearch(value: string): void {
    this.lastSearch$.next(value);
  }

  protected changeGalleryPage(page: number): void {
    this.galleryPage$.next(page);
  }

  protected clearFilterQuery(): void {
    this.filterQueryControl.setValue('');
  }

  protected removeActiveFilter(key: string): void {
    this.activeFilters$.next(this.activeFilters$.value.filter((filter) => filter.key !== key));
  }

  protected clearActiveFilters(): void {
    this.activeFilters$.next([]);
  }

  protected changeActiveTab(id: string): void {
    this.activeTab$.next(id);
  }

  protected changeExpandedAccordionIds(ids: readonly string[]): void {
    this.expandedAccordionIds$.next(ids);
  }

  protected changeCurrentStep(id: string): void {
    this.currentStep$.next(id);
  }

  protected chooseMenuAction(id: string): void {
    this.lastMenuAction$.next(id);
  }

  protected chooseRegion(value: string): void {
    this.regionChoice$.next(value);
  }
}
