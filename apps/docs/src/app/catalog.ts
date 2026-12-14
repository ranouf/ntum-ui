import { componentCatalog } from './catalog.generated';

export interface CatalogMember {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
}

export interface CatalogComponent {
  readonly slug: string;
  readonly title: string;
  readonly selector: string;
  readonly exportName: string;
  readonly types: readonly string[];
  readonly inputs: readonly CatalogMember[];
  readonly outputs: readonly CatalogMember[];
}

export interface CatalogCategory {
  readonly id: string;
  readonly title: string;
  readonly components: readonly CatalogComponent[];
}

export const catalog: readonly CatalogCategory[] = componentCatalog;
