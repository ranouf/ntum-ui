import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideBell,
  LucideInfo,
  LucideMail,
  LucideMoon,
  LucidePlus,
  LucideSave,
} from '@lucide/angular';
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
  NtumSectionComponent,
  NtumTitleComponent,
  NtumSectionHeaderActionDirective,
  NtumSidebarComponent,
  NtumToolbarComponent,
  NtumCalendarComponent,
  NtumDateRangeComponent,
  NtumChartComponent,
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
  NtumDropdownContentComponent,
  NtumDropdownItemComponent,
  NtumAutocompleteComponent,
  NtumAutocompleteContentComponent,
  NtumAutocompleteItemComponent,
  NtumDatePickerComponent,
  NtumDateRangePickerComponent,
  NtumFileUploadComponent,
  NtumTimePickerComponent,
  NtumBadgeComponent,
  NtumChipComponent,
  NtumButtonComponent,
  NtumButtonGroupComponent,
  NtumButtonVariant,
  NtumLinkComponent,
  NtumIconComponent,
  NtumCheckboxComponent,
  NtumCheckboxGroupComponent,
  NtumEmailInputComponent,
  NtumInputComponent,
  NtumNumberInputComponent,
  NtumPercentInputComponent,
  NtumMoneyInputComponent,
  NtumPasswordInputComponent,
  NtumPhoneInputComponent,
  NtumFieldComponent,
  NtumFieldValueComponent,
  NtumFormErrorMessageComponent,
  NtumRadioGroupComponent,
  NtumRadioComponent,
  NtumSearchInputComponent,
  NtumSelectComponent,
  NtumSwitchComponent,
  NtumTextInputComponent,
  NtumTextareaComponent,
} from '@ntum-ui';
import type { NtumRadioOption, NtumSelectOption } from '@ntum-ui';
import type { NtumDateRange } from '@ntum-ui';
import type { NtumTableColumn, NtumTableRow } from '@ntum-ui';
import type { NtumActiveFilter } from '@ntum-ui';
import type { NtumTab } from '@ntum-ui';
import type { NtumAccordionItem, NtumBreadcrumbItem, NtumBreadcrumbRouteSnapshot } from '@ntum-ui';
import type { NtumStep } from '@ntum-ui';
import type { NtumMenuItem, NtumDropdownOption } from '@ntum-ui';

@Component({
  selector: 'app-root',
  imports: [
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
    NtumTitleComponent,
    NtumSectionHeaderActionDirective,
    NtumSidebarComponent,
    NtumToolbarComponent,
    NtumCalendarComponent,
    NtumDateRangeComponent,
    NtumChartComponent,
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
    NtumDropdownContentComponent,
    NtumDropdownItemComponent,
    NtumAutocompleteComponent,
    NtumAutocompleteContentComponent,
    NtumAutocompleteItemComponent,
    NtumDatePickerComponent,
    NtumDateRangePickerComponent,
    NtumFileUploadComponent,
    NtumTimePickerComponent,
    NtumBadgeComponent,
    NtumChipComponent,
    NtumButtonComponent,
    NtumButtonGroupComponent,
    NtumLinkComponent,
    NtumIconComponent,
    NtumCheckboxComponent,
    NtumCheckboxGroupComponent,
    NtumEmailInputComponent,
    NtumInputComponent,
    NtumNumberInputComponent,
    NtumPercentInputComponent,
    NtumMoneyInputComponent,
    NtumPasswordInputComponent,
    NtumPhoneInputComponent,
    NtumFieldComponent,
    NtumFieldValueComponent,
    NtumFormErrorMessageComponent,
    NtumRadioGroupComponent,
    NtumRadioComponent,
    NtumSearchInputComponent,
    NtumSelectComponent,
    NtumSwitchComponent,
    NtumTextInputComponent,
    NtumTextareaComponent,
  ],
  template: `
    <ntum-button [icon]="saveIcon">Packaged button</ntum-button>
    <ntum-button [icon]="plusIcon" label="Add package item" />
    <ntum-button-group label="Grouped consumer actions" orientation="vertical">
      <ntum-button (click)="groupedClicks = groupedClicks + 1">Group save</ntum-button>
      <ntum-button [variant]="outlineVariant">Group share</ntum-button>
    </ntum-button-group>
    <p id="grouped-clicks">Grouped clicks: {{ groupedClicks }}</p>
    <ntum-icon [icon]="bellIcon" [size]="24" [decorative]="false" label="Consumer alerts" />
    <ntum-icon [name]="bellIcon" variant="neutral" />
    <ntum-icon [icon]="bellIcon" variant="inverse" />
    <ntum-icon [icon]="bellIcon" variant="modal-header" />
    <ntum-badge variant="success">Ready</ntum-badge>
    <ntum-badge label="Bulletin" variant="info" [icon]="infoIcon" />
    <ntum-badge label="Draft" variant="tag" />
    @if (badgeVisible) {
      <ntum-badge label="All Staff" variant="tag" (remove)="badgeVisible = false" />
    }
    <p id="consumer-badge-state">Badge visible: {{ badgeVisible }}</p>
    @if (chipVisible) {
      <ntum-chip label="Priority" [removable]="true" (removed)="chipVisible = false" />
    }
    <p id="consumer-chip-state">Chip visible: {{ chipVisible }}</p>
    <ntum-field-value label="Tasks" [value]="42" />
    <ntum-field-value value="ada@example.com" variant="email" />
    <ntum-field-value value="5145550199" variant="phone" />
    <ntum-field-value value="2026-06-15" variant="date" locale="en-US" />
    <ntum-avatar name="Ada Lovelace" />
    <ntum-metric-card label="Consumer tasks" [value]="42" change="+12%" trend="up" />
    <ntum-metric-card
      label="Consumer unread users"
      [value]="12"
      supportText="Needs follow-up"
      [icon]="infoIcon"
    />
    <ntum-metric-card label="Consumer engagement" value="89%" variant="inline" />
    <ntum-link
      variant="navigation-back"
      routerLink="/consumer-reports"
      (navigate)="lastLinkNavigation = $event"
      >Back to consumer reports</ntum-link
    >
    <ntum-link variant="list-item" href="#consumer-inbox" selected>Consumer inbox</ntum-link>
    <ntum-link (activated)="linkActionCount = linkActionCount + 1"
      >Refresh consumer links</ntum-link
    >
    <p>Consumer link path: {{ lastLinkNavigation }}</p>
    <p>Consumer link actions: {{ linkActionCount }}</p>
    <ntum-section title="Consumer section" [level]="3"><p>Section body</p></ntum-section>
    <ntum-title variant="card" [level]="3">Consumer card title</ntum-title>
    <ntum-section title="Consumer messages" variant="plain" [icon]="mailIcon">
      <ng-template ntumSectionHeaderAction
        ><ntum-button [variant]="outlineVariant">See all</ntum-button></ng-template
      >
      <p>Recent consumer messages</p>
    </ntum-section>
    <ntum-sidebar
      label="Consumer navigation"
      [items]="[
        { id: 'home', label: 'Home', href: '#home' },
        {
          id: 'monitoring',
          label: 'Monitoring',
          icon: mailIcon,
          children: [{ id: 'reports', label: 'Reports', href: '#reports' }],
        },
      ]"
      currentId="home"
    />
    <ntum-toolbar label="Consumer actions"
      ><button type="button">Save item</button
      ><button type="button">Share item</button></ntum-toolbar
    >
    <ntum-calendar label="Consumer schedule" [(value)]="calendarDate" />
    <ntum-date-range label="Consumer period" [(value)]="range" />
    <ntum-chart
      label="Consumer chart"
      [points]="[
        { label: 'Atlas', value: 10 },
        { label: 'Boreal', value: 5 },
      ]"
    />
    <ntum-theme-toggle [(theme)]="theme" />
    <ntum-theme-toggle variant="switch" [(theme)]="theme" />
    <ntum-language-switcher
      [languages]="[
        { code: 'en', label: 'English' },
        { code: 'fr', label: 'Français' },
      ]"
      [(value)]="language"
    />
    <p id="consumer-language">{{ language }}</p>
    <ntum-language-switcher
      variant="pill"
      [languages]="[
        { code: 'en', label: 'English' },
        { code: 'fr', label: 'Français' },
      ]"
      [(value)]="language"
    />
    <ntum-alert title="External consumer ready" variant="success">Package works.</ntum-alert>
    <ntum-alert title="Review needed" variant="warning" [icon]="infoIcon" [dismissible]="true">
      Check the form.
    </ntum-alert>
    <ntum-progress-bar label="Consumer upload" [value]="65" />
    <ntum-progress-bar label="Messages read" [value]="83" [max]="120" variant="max" />
    <ntum-spinner label="Loading external data" />
    <ntum-tooltip text="Consumer hint">More info</ntum-tooltip>
    <ntum-tooltip #consumerWarning variant="warning">Manager approval required.</ntum-tooltip>
    <ntum-button [ntumTooltipTrigger]="consumerWarning" [variant]="outlineVariant"
      >Review tooltip</ntum-button
    >
    <ntum-loading-overlay [loading]="true" label="Loading consumer content"
      ><button>Pending action</button></ntum-loading-overlay
    >
    <ntum-toast title="Consumer notice" message="Package loaded" variant="success" />
    <ntum-popover label="Consumer details" [variant]="outlineVariant" [icon]="infoIcon"
      ><p>Package panel</p></ntum-popover
    >
    <ntum-button (click)="dialogOpen = true">Open consumer dialog</ntum-button>
    <ntum-dialog title="Consumer dialog" [open]="dialogOpen" (openChange)="dialogOpen = $event"
      ><p>Package modal</p></ntum-dialog
    >
    <ntum-button (click)="confirmationOpen = true">Open consumer confirmation</ntum-button>
    <ntum-confirmation-dialog
      title="Delete consumer item?"
      message="This cannot be undone."
      confirmLabel="Delete"
      [danger]="true"
      [icon]="infoIcon"
      [warning]="{ title: 'Permanent action', description: 'Review related items.' }"
      [important]="{ label: 'Affected item', message: 'Consumer item' }"
      [open]="confirmationOpen"
      (openChange)="confirmationOpen = $event"
      (confirmed)="confirmationResult = 'confirmed'"
    />
    <p id="consumer-confirmation-result">{{ confirmationResult }}</p>
    <ntum-button (click)="drawerOpen = true">Open consumer drawer</ntum-button>
    <ntum-drawer title="Consumer drawer" [open]="drawerOpen" (openChange)="drawerOpen = $event"
      ><p>Package drawer</p></ntum-drawer
    >
    <ntum-pagination
      label="Project pages"
      [totalItems]="230"
      [pageSize]="pageSize"
      [pageSizeOptions]="[10, 25, 50]"
      [page]="page"
      (pageChange)="page = $event"
      (pageSizeChange)="pageSize = $event; page = 1"
    />
    <ntum-empty-state title="No archived projects" description="Nothing to restore">
      <button type="button">Create archive</button>
    </ntum-empty-state>
    <ntum-skeleton label="Loading report" width="8rem" height="1rem" />
    <ntum-table caption="Consumer projects" [columns]="projectColumns" [rows]="projectRows" />
    <ntum-table
      caption="Consumer interactive table"
      [data]="interactiveRows"
      [fields]="['name', 'tasks']"
      [sortable]="true"
      [selectable]="true"
      [expandedIds]="['atlas']"
      (selectedIdsChange)="tableSelectedIds = $event"
      (sortChange)="tableSort = $event.field + ':' + $event.direction"
    >
      <ng-template ntumTableHeader="name">Project</ng-template>
      <ng-template ntumTableCell="name" let-row="row"
        ><strong>{{ row.name }}</strong></ng-template
      >
      <ng-template ntumTableActionHeader>Actions</ng-template>
      <ng-template ntumTableActionCell let-row="row">
        <ntum-button (click)="tableAction = row.id">Open row</ntum-button>
      </ng-template>
      <ng-template ntumTableRowDetail let-row="row">Details for {{ row.name }}</ng-template>
    </ntum-table>
    <p id="consumer-table-state">
      {{ tableSelectedIds.length }} selected, {{ tableSort }}, {{ tableAction }}
    </p>
    <ntum-filter-bar label="Consumer filters" (cleared)="filterQuery = ''">
      <label filterBarMain for="consumer-filter-query">Filter query</label>
      <input
        filterBarMain
        id="consumer-filter-query"
        [value]="filterQuery"
        (input)="filterQuery = $any($event.target).value"
      />
      <ntum-button filterBarActions>Export filters</ntum-button>
    </ntum-filter-bar>
    <ntum-active-filters
      [filters]="activeFilters"
      (removed)="removeFilter($event)"
      (cleared)="activeFilters = []"
    />
    <p>Form active filters: {{ activeFormFilterCount }}</p>
    <ntum-active-filters
      label="Consumer form filters"
      [form]="activeFiltersForm"
      [controlLabels]="{ region: 'Region', createdRange: 'Date created' }"
      (activeFiltersCountChange)="activeFormFilterCount = $event"
    >
      <ng-template controlName="createdRange" let-range
        >{{ range.from }} – {{ range.to }}</ng-template
      >
    </ntum-active-filters>
    <ntum-tabs
      label="Consumer sections"
      [tabs]="tabs"
      [activeId]="activeTabId"
      (activeIdChange)="activeTabId = $event"
    />
    <ntum-tabs
      label="Consumer status sections"
      [selectedIndex]="projectedTabIndex"
      (selectedIndexChange)="projectedTabIndex = $event"
    >
      <ntum-tab label="All" [count]="11">All consumer items</ntum-tab>
      <ntum-tab label="Open" [count]="2">Open consumer items</ntum-tab>
    </ntum-tabs>
    <ntum-accordion
      label="Consumer details"
      [items]="accordionItems"
      [expandedIds]="expandedAccordionIds"
      (expandedIdsChange)="expandedAccordionIds = $event"
    />
    <ntum-accordion label="Consumer export" variant="plain" [(open)]="projectedAccordionOpen">
      <span accordionTitle>Consumer export code</span>
      <p>Export from the installed package.</p>
    </ntum-accordion>
    <ntum-breadcrumb [items]="breadcrumbItems" />
    <ntum-breadcrumb
      label="Consumer route breadcrumb"
      [routeSnapshot]="breadcrumbRoute"
      [titleMap]="breadcrumbTitleMap"
      [icon]="infoIcon"
      (navigate)="lastBreadcrumbNavigation = $event"
    />
    <p>Route selected: {{ lastBreadcrumbNavigation }}</p>
    <ntum-stepper
      label="Consumer progress"
      [steps]="steps"
      [currentId]="currentStepId"
      (currentIdChange)="currentStepId = $event"
    />
    <ntum-menu label="Consumer actions" [items]="menuItems" (selected)="lastMenuAction = $event" />
    <ntum-menu label="Consumer more actions" (selected)="lastMenuAction = $event">
      <ntum-menu-trigger>
        <ntum-button [variant]="outlineVariant">Consumer more actions</ntum-button>
      </ntum-menu-trigger>
      <ntum-menu-content>
        <ntum-menu-item [interactive]="false">Consumer profile</ntum-menu-item>
        <ntum-menu-separator />
        <ntum-menu-item id="rename">Rename</ntum-menu-item>
        <ntum-menu-submenu>
          <ntum-menu-item label="Consumer sharing">Consumer sharing</ntum-menu-item>
          <ntum-menu-content>
            <ntum-menu-item id="copy">Copy consumer link</ntum-menu-item>
          </ntum-menu-content>
        </ntum-menu-submenu>
      </ntum-menu-content>
    </ntum-menu>
    <ntum-menu
      label="Consumer table actions"
      variant="table-action"
      [items]="[{ id: 'view', label: 'View row' }]"
      (selected)="lastMenuAction = $event"
    />
    <p>Last menu action: {{ lastMenuAction }}</p>
    <ntum-dropdown
      label="Consumer region choice"
      [options]="dropdownOptions"
      [(value)]="dropdownValue"
    />
    <ntum-dropdown label="Consumer teams" placeholder="Choose team" [formControl]="teamSelection">
      <ntum-dropdown-content>
        <ntum-dropdown-item [value]="1" label="North">North team</ntum-dropdown-item>
        <ntum-dropdown-item [value]="2" label="South">South team</ntum-dropdown-item>
      </ntum-dropdown-content>
    </ntum-dropdown>
    <p>Selected consumer team: {{ teamSelection.value }}</p>
    <ntum-input label="Name" [formControl]="name" [required]="true" />
    <ntum-textarea label="Notes" [formControl]="notes" />
    <ntum-textarea label="Rich notes" [formControl]="richNotes" [enableRichContent]="true" />
    <p id="consumer-rich-notes-value">Rich value: {{ richNotes.value }}</p>
    <ntum-checkbox label="Accept terms" [formControl]="accepted" [required]="true" />
    <ntum-checkbox label="Partial selection" [indeterminate]="true"
      >Some teams selected</ntum-checkbox
    >
    <ntum-checkbox label="Select all teams" [iconOnly]="true" />
    <ntum-checkbox-group label="Consumer teams" [formControl]="selectedTeams">
      <ntum-checkbox label="North team" [value]="1" />
      <ntum-checkbox label="South team" [value]="2" />
    </ntum-checkbox-group>
    <p id="consumer-checkbox-group-value">Selected teams: {{ selectedTeams.value?.join(', ') }}</p>
    <ntum-switch label="Notifications" [formControl]="notifications" />
    <ntum-switch
      label="Dark mode preference"
      name="darkMode"
      variant="setting"
      [formControl]="darkModeSetting"
    />
    <ntum-field label="Project code" forId="consumer-project-code" hint="Use 3 to 8 letters">
      <input
        id="consumer-project-code"
        aria-describedby="consumer-project-code-hint consumer-project-code-error"
        aria-invalid="true"
      />
    </ntum-field>
    <ntum-field label="Notification email" description="Used for project updates" [icon]="moonIcon">
      <span ntumFieldLabelAction>Optional action</span>
      <input id="consumer-notification-email" type="email" [formControl]="fieldEmail" />
    </ntum-field>
    <ntum-field
      label="Field dark mode"
      description="Use the dark theme"
      [icon]="moonIcon"
      variant="setting"
    >
      <ntum-switch label="Field dark mode" [hideLabel]="true" [formControl]="fieldDarkMode" />
    </ntum-field>
    <ntum-form-error-message
      messageId="consumer-project-code-error"
      message="Enter a project code"
    />
    <ntum-form-error-message>Please enter a valid company email address.</ntum-form-error-message>
    <ntum-select
      label="Region"
      [options]="regionOptions"
      [formControl]="region"
      [required]="true"
    />
    <ntum-radio-group
      label="Delivery method"
      [options]="deliveryOptions"
      [formControl]="delivery"
      [required]="true"
    />
    <ntum-radio-group label="Consumer priority" [formControl]="priority">
      <ntum-radio [value]="1">Normal</ntum-radio>
      <ntum-radio [value]="2">Urgent</ntum-radio>
    </ntum-radio-group>
    <p id="consumer-priority-value">Selected priority: {{ priority.value }}</p>
    <ntum-number-input
      label="Quantity"
      [formControl]="quantity"
      [min]="0"
      [max]="10"
      [step]="0.5"
    />
    <ntum-number-input label="Hours" variant="integer" [formControl]="hours" />
    <ntum-number-input label="Decimal quantity" variant="decimal" [formControl]="decimalQuantity" />
    <ntum-percent-input label="Completion" [formControl]="completion" [step]="0.5" />
    <ntum-percent-input label="Completion rate" variant="decimal" [formControl]="completionRate" />
    <ntum-money-input label="Budget" currency="CAD" [formControl]="budget" [min]="0" />
    <ntum-money-input label="Hourly rate" variant="formatted" [formControl]="hourlyRate" />
    <ntum-money-input
      label="Calculated amount"
      variant="formatted"
      currency="EUR"
      [formControl]="calculatedAmount"
      [displayValue]="12.3"
      [readOnly]="true"
    />
    <ntum-text-input label="Code name" [formControl]="codeName" [minLength]="3" [maxLength]="8" />
    <ntum-text-input label="Chat message" variant="chat" [formControl]="chatMessage" />
    <ntum-email-input label="Contact email" [formControl]="contactEmail" [required]="true" />
    <ntum-password-input label="Password" [formControl]="password" [minLength]="8" />
    <ntum-password-input label="Static password" [formControl]="password" [showToggle]="false" />
    <ntum-phone-input label="Contact phone" [formControl]="contactPhone" />
    <ntum-phone-input
      label="Country phone"
      [(countryCode)]="consumerCountryCode"
      [formControl]="countryPhone"
    />
    <ntum-search-input
      label="Search projects"
      [formControl]="searchQuery"
      (debouncedChange)="lastDebouncedSearch = $event"
    />
    <p id="consumer-debounced-search">Debounced search: {{ lastDebouncedSearch ?? 'none' }}</p>
    <ntum-autocomplete label="Framework" [formControl]="framework" [options]="frameworkOptions" />
    <ntum-autocomplete
      label="Consumer recipient"
      placeholder="Choose person"
      [formControl]="recipient"
      (queryChange)="recipientQuery = $event"
    >
      <ntum-autocomplete-content>
        @for (person of filteredPeople; track person.id) {
          <ntum-autocomplete-item [value]="person.id" [displayValue]="person.name">{{
            person.name
          }}</ntum-autocomplete-item>
        }
      </ntum-autocomplete-content>
    </ntum-autocomplete>
    <p>Selected consumer recipient ID: {{ recipient.value ?? 'none' }}</p>
    <ntum-date-picker label="Start date" [formControl]="startDate" />
    <ntum-time-picker label="Start time" [formControl]="startTime" />
    <ntum-date-range-picker label="Trip dates" [formControl]="tripDates" />
    <ntum-file-upload label="Attachments" [formControl]="attachments" [multiple]="true" />
  `,
})
class App {
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected groupedClicks = 0;
  protected readonly saveIcon = LucideSave;
  protected readonly mailIcon = LucideMail;
  protected readonly bellIcon = LucideBell;
  protected readonly infoIcon = LucideInfo;
  protected badgeVisible = true;
  protected chipVisible = true;
  protected readonly moonIcon = LucideMoon;
  protected readonly plusIcon = LucidePlus;
  protected calendarDate = '2026-12-14';
  protected range = { start: '2026-12-01', end: '2026-12-14' };
  protected theme: 'light' | 'dark' = 'light';
  protected language = 'en';
  protected dialogOpen = false;
  protected confirmationOpen = false;
  protected drawerOpen = false;
  protected confirmationResult = '';
  protected page = 1;
  protected pageSize = 10;
  protected readonly projectColumns: readonly NtumTableColumn[] = [
    { key: 'name', header: 'Project' },
    { key: 'tasks', header: 'Tasks', align: 'right' },
  ];
  protected readonly projectRows: readonly NtumTableRow[] = [{ name: 'Atlas', tasks: 3 }];
  protected readonly interactiveRows = [
    { id: 'atlas', name: 'Atlas', tasks: 3 },
    { id: 'orbit', name: 'Orbit', tasks: 7 },
  ];
  protected tableSelectedIds: readonly (string | number)[] = [];
  protected tableSort = '';
  protected tableAction = '';
  protected lastLinkNavigation = '';
  protected linkActionCount = 0;
  protected filterQuery = 'Atlas';
  protected activeFilters: readonly NtumActiveFilter[] = [
    { key: 'region', label: 'Region', value: 'North' },
  ];
  protected readonly activeFiltersForm = new FormGroup({
    region: new FormControl<string[] | null>(['North', 'South']),
    createdRange: new FormControl<{ from: string; to: string } | null>({
      from: '2026-10-01',
      to: '2026-10-31',
    }),
  });
  protected activeFormFilterCount = 0;
  protected readonly tabs: readonly NtumTab[] = [
    { id: 'overview', label: 'Overview', content: 'Consumer overview' },
    { id: 'activity', label: 'Activity', content: 'Consumer activity' },
  ];
  protected activeTabId = 'overview';
  protected projectedTabIndex = 0;
  protected readonly accordionItems: readonly NtumAccordionItem[] = [
    { id: 'summary', title: 'Summary', content: 'Consumer summary' },
    { id: 'details', title: 'Details', content: 'Consumer details content' },
  ];
  protected expandedAccordionIds: readonly string[] = [];
  protected projectedAccordionOpen = false;
  protected readonly breadcrumbItems: readonly NtumBreadcrumbItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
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
  protected readonly steps: readonly NtumStep[] = [
    { id: 'details', label: 'Details' },
    { id: 'review', label: 'Review' },
    { id: 'publish', label: 'Publish' },
  ];
  protected currentStepId = 'review';
  protected readonly menuItems: readonly NtumMenuItem[] = [
    { id: 'edit', label: 'Edit project' },
    { id: 'share', label: 'Share project' },
  ];
  protected lastMenuAction = '';
  protected readonly dropdownOptions: readonly NtumDropdownOption[] = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
  ];
  protected dropdownValue = 'north';
  protected readonly teamSelection = new FormControl<number | null>(null);
  protected removeFilter(key: string): void {
    this.activeFilters = this.activeFilters.filter((filter) => filter.key !== key);
  }
  protected readonly name = new FormControl('Ada', { nonNullable: true });
  protected readonly notes = new FormControl('Consumer notes', { nonNullable: true });
  protected readonly richNotes = new FormControl('<p>Consumer rich notes</p>', {
    nonNullable: true,
  });
  protected readonly accepted = new FormControl(false, { nonNullable: true });
  protected readonly selectedTeams = new FormControl<unknown[]>([1], { nonNullable: true });
  protected readonly notifications = new FormControl(false, { nonNullable: true });
  protected readonly darkModeSetting = new FormControl(false, { nonNullable: true });
  protected readonly fieldDarkMode = new FormControl(false, { nonNullable: true });
  protected readonly fieldEmail = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  });
  protected readonly region = new FormControl('north', { nonNullable: true });
  protected readonly regionOptions: readonly NtumSelectOption[] = [
    { value: 'north', label: 'North' },
    { value: 'south', label: 'South' },
  ];
  protected readonly delivery = new FormControl('pickup', { nonNullable: true });
  protected readonly priority = new FormControl<unknown>(1);
  protected readonly deliveryOptions: readonly NtumRadioOption[] = [
    { value: 'pickup', label: 'Pickup' },
    { value: 'mail', label: 'Mail' },
  ];
  protected readonly quantity = new FormControl<number | null>(2.5);
  protected readonly hours = new FormControl<number | null>(8);
  protected readonly decimalQuantity = new FormControl<number | null>(2.5);
  protected readonly completion = new FormControl<number | null>(42.5);
  protected readonly completionRate = new FormControl<number | null>(12.5);
  protected readonly budget = new FormControl<number | null>(125.75);
  protected readonly hourlyRate = new FormControl<number | null>(16.6);
  protected readonly calculatedAmount = new FormControl<number | null>(9);
  protected readonly codeName = new FormControl('NTUM', { nonNullable: true });
  protected readonly chatMessage = new FormControl('Hello team', { nonNullable: true });
  protected readonly contactEmail = new FormControl('ada@example.com', { nonNullable: true });
  protected readonly password = new FormControl('secret123', { nonNullable: true });
  protected readonly contactPhone = new FormControl('+14165550123', { nonNullable: true });
  protected readonly countryPhone = new FormControl('123 456-789', { nonNullable: true });
  protected consumerCountryCode = '+1';
  protected readonly searchQuery = new FormControl('Angular', { nonNullable: true });
  protected lastDebouncedSearch: string | null = null;
  protected readonly framework = new FormControl('Angular', { nonNullable: true });
  protected readonly frameworkOptions = ['Angular', 'React', 'Vue'];
  protected readonly recipient = new FormControl<number | null>(null);
  protected recipientQuery = '';
  protected readonly people = [
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
  ];
  protected get filteredPeople(): typeof this.people {
    return this.people.filter((person) =>
      person.name.toLowerCase().includes(this.recipientQuery.toLowerCase()),
    );
  }
  protected readonly startDate = new FormControl('2026-12-14', { nonNullable: true });
  protected readonly startTime = new FormControl('09:30', { nonNullable: true });
  protected readonly tripDates = new FormControl<NtumDateRange | null>({
    start: '2026-12-14',
    end: '2026-12-20',
  });
  protected readonly attachments = new FormControl<readonly File[]>([], { nonNullable: true });
}

bootstrapApplication(App);
