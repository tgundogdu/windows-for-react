import type { TFunction } from "i18next";
import { common } from "@/i18n/locales/en/common";

type CategoryId = keyof typeof common.categories;

const isCategoryId = (value: string): value is CategoryId => Object.hasOwn(common.categories, value);

/** Registry `category` values are ids (`"apps"`, `"data"` …); this returns their label in the current language. */
export const getCategoryLabel = (t: TFunction, category: string | undefined): string =>
  t(`categories.${category && isCategoryId(category) ? category : "other"}`);
