import { AsyncPipe, DOCUMENT, NgComponentOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject, startWith } from 'rxjs';
import {
  LucideBell,
  LucideInfo,
  LucideMail,
  LucideMoon,
  LucidePlus,
  LucideSave,
} from '@lucide/angular';
import { catalog, type CatalogComponent } from './catalog';
import { LocalButtonDemoComponent } from './local-button-demo.component';
import {
  NtumAvatarComponent,
  NtumAlertComponent,
  NtumProgressBarComponent,
  NtumSpinnerComponent,
  NtumTooltipComponent,
  NtumTooltipTriggerDirective,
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
  NtumSectionHeaderActionDirective,
  NtumSidebarComponent,
  type NtumSidebarItem,
  NtumToolbarComponent,
  NtumCalendarComponent,
  NtumDateRangeComponent,
  type NtumDateRangeValue,
  NtumChartComponent,
  type NtumChartPoint,
  NtumAutocompleteComponent,
  NtumAutocompleteContentComponent,
  NtumAutocompleteItemComponent,
  NtumAutocompleteEmptyComponent,
  NtumAutocompleteFooterComponent,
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
  NtumTableHeaderDirective,
  NtumTableCellDirective,
  NtumTableActionHeaderDirective,
  NtumTableActionCellDirective,
  NtumTableRowDetailDirective,
  NtumFilterBarComponent,
  NtumActiveFiltersComponent,
  NtumActiveFilterValueDirective,
  type NtumActiveFilter,
  NtumTabsComponent,
  NtumTabComponent,
  type NtumTab,
  NtumAccordionComponent,
  type NtumAccordionItem,
  NtumBreadcrumbComponent,
  type NtumBreadcrumbItem,
  type NtumBreadcrumbRouteSnapshot,
  NtumStepperComponent,
  type NtumStep,
  NtumMenuComponent,
  NtumMenuTriggerComponent,
  NtumMenuContentComponent,
  NtumMenuItemComponent,
  NtumMenuSeparatorComponent,
  NtumMenuSubmenuComponent,
  type NtumMenuItem,
  NtumDropdownComponent,
  NtumDropdownTriggerComponent,
  NtumDropdownContentComponent,
  NtumDropdownHeaderComponent,
  NtumDropdownItemComponent,
  type NtumDropdownOption,
  type NtumTableColumn,
  type NtumTableRow,
  NtumCheckboxComponent,
  NtumCheckboxGroupComponent,
  NtumChipComponent,
  NtumFieldValueComponent,
  NtumFieldComponent,
  NtumEmailInputComponent,
  NtumFormErrorMessageComponent,
  NtumIconComponent,
  NtumInputComponent,
  NtumLinkComponent,
  NtumNumberInputComponent,
  NtumPercentInputComponent,
  NtumMoneyInputComponent,
  NtumPasswordInputComponent,
  NtumPhoneInputComponent,
  NtumRadioGroupComponent,
  NtumRadioComponent,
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
    NgComponentOutlet,
    ReactiveFormsModule,
    NtumAvatarComponent,
    NtumAlertComponent,
    NtumProgressBarComponent,
    NtumSpinnerComponent,
    NtumTooltipComponent,
    NtumTooltipTriggerDirective,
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
    NtumSectionHeaderActionDirective,
    NtumSidebarComponent,
    NtumToolbarComponent,
    NtumCalendarComponent,
    NtumDateRangeComponent,
    NtumChartComponent,
    NtumAutocompleteComponent,
    NtumAutocompleteContentComponent,
    NtumAutocompleteItemComponent,
    NtumAutocompleteEmptyComponent,
    NtumAutocompleteFooterComponent,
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
    NtumTableHeaderDirective,
    NtumTableCellDirective,
    NtumTableActionHeaderDirective,
    NtumTableActionCellDirective,
    NtumTableRowDetailDirective,
    NtumFilterBarComponent,
    NtumActiveFiltersComponent,
    NtumActiveFilterValueDirective,
    NtumTabsComponent,
    NtumTabComponent,
    NtumAccordionComponent,
    NtumBreadcrumbComponent,
    NtumStepperComponent,
    NtumMenuComponent,
    NtumMenuTriggerComponent,
    NtumMenuContentComponent,
    NtumMenuItemComponent,
    NtumMenuSeparatorComponent,
    NtumMenuSubmenuComponent,
    NtumDropdownComponent,
    NtumDropdownTriggerComponent,
    NtumDropdownContentComponent,
    NtumDropdownHeaderComponent,
    NtumDropdownItemComponent,
    NtumCheckboxComponent,
    NtumCheckboxGroupComponent,
    NtumChipComponent,
    NtumFieldValueComponent,
    NtumFieldComponent,
    NtumEmailInputComponent,
    NtumFormErrorMessageComponent,
    NtumIconComponent,
    NtumInputComponent,
    NtumLinkComponent,
    NtumNumberInputComponent,
    NtumPercentInputComponent,
    NtumMoneyInputComponent,
    NtumPasswordInputComponent,
    NtumPhoneInputComponent,
    NtumRadioGroupComponent,
    NtumRadioComponent,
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
export class App implements AfterViewInit {
  protected readonly catalog = catalog;
  protected readonly catalogCount = catalog.reduce(
    (total, category) => total + category.components.length,
    0,
  );
  protected searchTerm = '';
  protected selectedSlug = 'button';
  protected primaryColor = '#2563eb';
  protected selectedPalette = 'default';
  protected readonly palettes = [
    { id: 'default', label: 'Classic', category: 'Core', preview: '#2563eb' },
    { id: 'navy', label: 'Navy', category: 'Corporate', preview: '#1d4ed8' },
    { id: 'forest', label: 'Forest', category: 'Corporate', preview: '#166534' },
    { id: 'plum', label: 'Plum', category: 'Artistic', preview: '#7e22ce' },
    { id: 'terracotta', label: 'Terracotta', category: 'Artistic', preview: '#9a3412' },
    { id: 'candy', label: 'Candy', category: 'Playful', preview: '#be185d' },
    { id: 'citrus', label: 'Citrus', category: 'Playful', preview: '#365314' },
  ] as const;
  protected readonly copyStatus$ = new BehaviorSubject('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly variants = NtumButtonVariant;
  protected readonly theme$ = new BehaviorSubject<'light' | 'dark'>('light');
  protected readonly language$ = new BehaviorSubject('en');
  protected readonly languages: readonly NtumLanguageOption[] = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
  ];
  protected readonly sidebarItems: readonly NtumSidebarItem[] = [
    { id: 'overview', label: 'Overview', href: '#button-title', icon: LucideBell },
    {
      id: 'monitoring',
      label: 'Monitoring',
      icon: LucideInfo,
      children: [
        { id: 'activity', label: 'Activity', href: '#table-title' },
        { id: 'reports', label: 'Reports', href: '#chart-title' },
      ],
    },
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
  protected readonly plusIcon = LucidePlus;
  protected readonly saveIcon = LucideSave;
  protected readonly moonIcon = LucideMoon;
  protected readonly bellIcon = LucideBell;
  protected readonly infoIcon = LucideInfo;
  protected readonly mailIcon = LucideMail;
  protected readonly chipVisible$ = new BehaviorSubject(true);
  protected readonly badgeVisible$ = new BehaviorSubject(true);
  protected readonly nameControl = new FormControl('Ada', { nonNullable: true });
  protected readonly nameValue$ = this.nameControl.valueChanges.pipe(
    startWith(this.nameControl.value),
  );
  protected readonly notesControl = new FormControl('A note about the project', {
    nonNullable: true,
  });
  protected readonly richNotesControl = new FormControl('<p>Rich project notes</p>', {
    nonNullable: true,
  });
  protected readonly acceptedControl = new FormControl(false, { nonNullable: true });
  protected readonly selectedTeamControl = new FormControl<unknown[]>([1], { nonNullable: true });
  protected readonly notificationsControl = new FormControl(false, { nonNullable: true });
  protected readonly darkModeSettingControl = new FormControl(false, { nonNullable: true });
  protected readonly fieldDarkModeControl = new FormControl(false, { nonNullable: true });
  protected readonly fieldEmailControl = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  });
  protected readonly regionControl = new FormControl('', { nonNullable: true });
  protected readonly regionOptions: readonly NtumSelectOption[] = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
  ];
  protected readonly deliveryControl = new FormControl('pickup', { nonNullable: true });
  protected readonly priorityControl = new FormControl<unknown>(1);
  protected readonly deliveryOptions: readonly NtumRadioOption[] = [
    { value: 'pickup', label: 'Pickup' },
    { value: 'mail', label: 'Mail' },
  ];
  protected readonly quantityControl = new FormControl<number | null>(2.5);
  protected readonly hoursControl = new FormControl<number | null>(8);
  protected readonly decimalQuantityControl = new FormControl<number | null>(2.5);
  protected readonly galleryPage$ = new BehaviorSubject(1);
  protected readonly galleryPageSize$ = new BehaviorSubject(10);
  protected readonly projectColumns: readonly NtumTableColumn[] = [
    { key: 'name', header: 'Project' },
    { key: 'tasks', header: 'Tasks', align: 'right' },
  ];
  protected readonly projectRows: readonly NtumTableRow[] = [
    { name: 'Atlas', tasks: 3 },
    { name: 'Orbit', tasks: 7 },
  ];
  protected readonly tableRows = [
    { id: 'atlas', name: 'Atlas', tasks: 3, status: 'Active' },
    { id: 'orbit', name: 'Orbit', tasks: 7, status: 'Review' },
  ];
  protected tableSelectedIds: readonly (string | number)[] = [];
  protected tableAction = '';
  protected lastLinkNavigation = '';
  protected linkActionCount = 0;
  protected tableSort = '';
  protected readonly filterQueryControl = new FormControl('Atlas', { nonNullable: true });
  protected readonly activeFilters$ = new BehaviorSubject<readonly NtumActiveFilter[]>([
    { key: 'region', label: 'Region', value: 'North' },
    { key: 'status', label: 'Status', value: 'Open' },
  ]);
  protected readonly activeFiltersForm = new FormGroup({
    region: new FormControl<string[] | null>(['North', 'South']),
    createdRange: new FormControl<{ from: string; to: string } | null>({
      from: '2026-10-01',
      to: '2026-10-31',
    }),
  });
  protected activeFormFilterCount = 0;
  protected readonly projectTabs: readonly NtumTab[] = [
    { id: 'overview', label: 'Overview', content: 'Project overview' },
    { id: 'activity', label: 'Activity', content: 'Recent activity' },
  ];
  protected readonly activeTab$ = new BehaviorSubject('overview');
  protected statusTabIndex = 0;
  protected readonly accordionItems: readonly NtumAccordionItem[] = [
    { id: 'summary', title: 'Summary', content: 'A concise project summary.' },
    { id: 'details', title: 'Details', content: 'More information about the project.' },
  ];
  protected readonly expandedAccordionIds$ = new BehaviorSubject<readonly string[]>([]);
  protected projectedAccordionOpen = false;
  protected readonly breadcrumbItems: readonly NtumBreadcrumbItem[] = [
    { label: 'Home', href: '#button-title' },
    { label: 'Projects', href: '#table-title' },
    { label: 'Atlas' },
  ];
  protected readonly breadcrumbRoute: NtumBreadcrumbRouteSnapshot = {
    url: [],
    firstChild: {
      data: { title: 'routes.projects' },
      url: [{ path: 'projects' }],
      firstChild: { data: { title: 'routes.atlas' }, url: [{ path: 'atlas' }] },
    },
  };
  protected readonly breadcrumbTitleMap = {
    'routes.projects': 'Projects',
    'routes.atlas': 'Atlas',
  };
  protected lastBreadcrumbNavigation = '';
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
  protected readonly teamControl = new FormControl<number[]>([], { nonNullable: true });
  protected readonly percentControl = new FormControl<number | null>(42.5);
  protected readonly percentDecimalControl = new FormControl<number | null>(12.5);
  protected readonly moneyControl = new FormControl<number | null>(125.75);
  protected readonly hourlyRateControl = new FormControl<number | null>(16.6);
  protected readonly calculatedAmountControl = new FormControl<number | null>(9);
  protected readonly projectCodeControl = new FormControl('NTUM', { nonNullable: true });
  protected readonly chatMessageControl = new FormControl('Hello team', { nonNullable: true });
  protected readonly emailControl = new FormControl('ada@example.com', { nonNullable: true });
  protected readonly passwordControl = new FormControl('secret123', { nonNullable: true });
  protected readonly phoneControl = new FormControl('+14165550123', { nonNullable: true });
  protected readonly formattedPhoneControl = new FormControl('123 456-789', { nonNullable: true });
  protected galleryCountryCode = '+1';
  protected readonly searchControl = new FormControl('components', { nonNullable: true });
  protected readonly frameworkControl = new FormControl('Angular', { nonNullable: true });
  protected readonly frameworkOptions = ['Angular', 'React', 'Vue'];
  protected readonly recipientControl = new FormControl<number | null>(null);
  protected readonly recipientOptions = [
    { id: 1, name: 'Ada Lovelace', role: 'Engineer' },
    { id: 2, name: 'Grace Hopper', role: 'Designer' },
    { id: 3, name: 'Margaret Hamilton', role: 'Architect' },
  ];
  protected recipientQuery = '';
  protected get filteredRecipients(): typeof this.recipientOptions {
    const query = this.recipientQuery.toLocaleLowerCase();
    return this.recipientOptions.filter((person) =>
      person.name.toLocaleLowerCase().includes(query),
    );
  }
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
  protected readonly debouncedSearch$ = new BehaviorSubject<string | null>(null);
  private readonly document = inject(DOCUMENT);
  protected readonly localButtonComponent = LocalButtonDemoComponent;
  protected readonly localButtonInputs = { icon: LucideSave };
  protected readonly localButtonContent: Node[][] = [[this.document.createTextNode('Local save')]];

  public constructor() {
    this.selectFromHash();
  }

  @HostListener('window:hashchange')
  protected selectFromHash(): void {
    const slug = this.document.defaultView?.location.hash.slice(1).replace(/-title$/, '');
    if (
      slug &&
      this.catalog.some((category) => category.components.some((entry) => entry.slug === slug))
    ) {
      this.selectedSlug = slug;
    }
  }

  protected get selectedComponent(): CatalogComponent | undefined {
    return this.catalog
      .flatMap((category) => category.components)
      .find((entry) => entry.slug === this.selectedSlug);
  }

  protected get visibleCount(): number {
    return this.catalog.reduce(
      (total, category) =>
        total + category.components.filter((entry) => this.matches(entry)).length,
      0,
    );
  }

  public ngAfterViewInit(): void {
    this.applySearch();
  }

  protected matches(entry: CatalogComponent): boolean {
    const term = this.searchTerm.trim().toLowerCase();
    return (
      !term ||
      [
        entry.title,
        entry.slug,
        entry.selector,
        entry.exportName,
        ...entry.inputs.map((input) => input.name),
      ].some((value) => value.toLowerCase().includes(term))
    );
  }

  protected onCatalogSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.applySearch();
  }

  protected selectComponent(slug: string): void {
    this.selectedSlug = slug;
  }

  protected onGalleryClick(event: Event): void {
    const panel = (event.target as HTMLElement).closest<HTMLElement>(
      '.component-preview[aria-labelledby]',
    );
    const slug = panel?.getAttribute('aria-labelledby')?.replace(/-title$/, '');
    if (
      slug &&
      this.catalog.some((category) => category.components.some((entry) => entry.slug === slug))
    ) {
      this.selectedSlug = slug;
    }
  }

  protected async copySelectedExample(): Promise<void> {
    const panel = this.host.nativeElement.querySelector<HTMLElement>(
      `[aria-labelledby="${this.selectedSlug}-title"]`,
    );
    const example = panel?.querySelector('pre code')?.textContent?.trim();
    if (example) await this.copy(example);
  }

  protected async copyCliCommand(): Promise<void> {
    await this.copy(`npx ntum-ui add ${this.selectedSlug}`);
  }

  protected setPrimaryColor(event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    if (!/^#[0-9a-f]{6}$/i.test(color)) return;
    this.primaryColor = color;
    const channels = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16) / 255);
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    this.document.documentElement.style.setProperty('--ntum-primary', color);
    this.document.documentElement.style.setProperty(
      '--ntum-primary-foreground',
      luminance > 0.179 ? '#000000' : '#ffffff',
    );
  }

  protected resetPrimaryColor(): void {
    this.document.documentElement.style.removeProperty('--ntum-primary');
    this.document.documentElement.style.removeProperty('--ntum-primary-foreground');
    this.syncPrimaryColor();
  }

  protected setPalette(palette: (typeof this.palettes)[number]['id']): void {
    const root = this.document.documentElement;
    this.resetPrimaryColor();
    if (palette === 'default') delete root.dataset['palette'];
    else root.dataset['palette'] = palette;
    this.selectedPalette = palette;
    this.syncPrimaryColor();
  }

  private syncPrimaryColor(): void {
    const color = this.document.defaultView
      ?.getComputedStyle(this.document.documentElement)
      .getPropertyValue('--ntum-primary')
      .trim();
    if (color && /^#[0-9a-f]{6}$/i.test(color)) this.primaryColor = color;
  }

  private async copy(value: string): Promise<void> {
    try {
      await this.document.defaultView?.navigator.clipboard.writeText(value);
      this.copyStatus$.next('Copied to clipboard');
    } catch {
      this.copyStatus$.next('Clipboard unavailable');
    }
  }

  private applySearch(): void {
    const entries = new Map(
      this.catalog.flatMap((category) =>
        category.components.map((entry) => [entry.slug, entry] as const),
      ),
    );
    this.host.nativeElement
      .querySelectorAll<HTMLElement>('.component-preview[aria-labelledby]')
      .forEach((panel) => {
        const slug = panel.getAttribute('aria-labelledby')?.replace(/-title$/, '') ?? '';
        const entry = entries.get(slug);
        if (entry) panel.hidden = !this.matches(entry);
      });
  }

  protected toggleTheme(): void {
    const nextTheme = this.theme$.value === 'light' ? 'dark' : 'light';
    this.setTheme(nextTheme);
  }

  protected setTheme(nextTheme: 'light' | 'dark'): void {
    this.document.documentElement.dataset['theme'] = nextTheme;
    this.theme$.next(nextTheme);
    this.syncPrimaryColor();
  }

  protected increment(): void {
    this.count$.next(this.count$.value + 1);
  }

  protected removeChip(): void {
    this.chipVisible$.next(false);
  }

  protected removeBadge(): void {
    this.badgeVisible$.next(false);
  }

  protected restoreBadge(): void {
    this.badgeVisible$.next(true);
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
