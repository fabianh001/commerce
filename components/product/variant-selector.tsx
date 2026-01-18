"use client";

import clsx from "clsx";
import { ProductOption, ProductVariant } from "lib/shopify/types";
import { useRouter, useSearchParams } from "next/navigation";

type Combination = {
  id: string;
  availableForSale: boolean;
  [key: string]: string | boolean;
};

// Map color names to CSS colors
const colorMap: Record<string, string> = {
  black: "#000000",
  blue: "#3B82F6",
  gray: "#9CA3AF",
  grey: "#9CA3AF",
  magenta: "#EC4899",
  pink: "#EC4899",
  white: "#FFFFFF",
  red: "#EF4444",
  green: "#10B981",
  yellow: "#F59E0B",
  purple: "#A855F7",
  orange: "#F97316",
};

function getColorValue(colorName: string): string | null {
  return colorMap[colorName.toLowerCase()] || null;
}

function isColorOption(optionName: string): boolean {
  const name = optionName.toLowerCase();
  return name === "color" || name === "colour";
}

export function VariantSelector({
  options,
  variants,
}: {
  options: ProductOption[];
  variants: ProductVariant[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasNoOptionsOrJustOneOption =
    !options.length ||
    (options.length === 1 && options[0]?.values.length === 1);

  if (hasNoOptionsOrJustOneOption) {
    return null;
  }

  const combinations: Combination[] = variants.map((variant) => ({
    id: variant.id,
    availableForSale: variant.availableForSale,
    ...variant.selectedOptions.reduce(
      (accumulator, option) => ({
        ...accumulator,
        [option.name.toLowerCase()]: option.value,
      }),
      {},
    ),
  }));

  const updateOption = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(name, value);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return options.map((option) => {
    const isColor = isColorOption(option.name);
    
    return (
      <form key={option.id}>
        <dl className="mb-6">
          <dt className="mb-3 text-sm uppercase tracking-wide text-gray-700">
            {option.name}
          </dt>
          <dd className="flex flex-wrap gap-3">
            {option.values.map((value) => {
              const optionNameLowerCase = option.name.toLowerCase();

              // Base option params on current searchParams so we can preserve any other param state.
              const optionParams: Record<string, string> = {};
              searchParams.forEach((v, k) => (optionParams[k] = v));
              optionParams[optionNameLowerCase] = value;

              // Filter out invalid options and check if the option combination is available for sale.
              const filtered = Object.entries(optionParams).filter(
                ([key, value]) =>
                  options.find(
                    (option) =>
                      option.name.toLowerCase() === key &&
                      option.values.includes(value),
                  ),
              );
              const isAvailableForSale = combinations.find((combination) =>
                filtered.every(
                  ([key, value]) =>
                    combination[key] === value && combination.availableForSale,
                ),
              );

              // The option is active if it's in the selected options.
              const isActive = searchParams.get(optionNameLowerCase) === value;

              if (isColor) {
                const colorValue = getColorValue(value);
                return (
                  <button
                    formAction={() => updateOption(optionNameLowerCase, value)}
                    key={value}
                    aria-disabled={!isAvailableForSale}
                    disabled={!isAvailableForSale}
                    title={`${option.name} ${value}${!isAvailableForSale ? " (Out of Stock)" : ""}`}
                    className={clsx(
                      "h-10 w-10 rounded-full border-2 transition-all",
                      {
                        "ring-2 ring-black ring-offset-2": isActive,
                        "border-gray-300 hover:border-gray-500":
                          !isActive && isAvailableForSale,
                        "cursor-not-allowed opacity-50": !isAvailableForSale,
                      }
                    )}
                    style={{
                      backgroundColor: colorValue || undefined,
                      borderColor: colorValue === "#FFFFFF" ? "#E5E7EB" : colorValue || undefined,
                    }}
                  >
                    <span className="sr-only">{value}</span>
                  </button>
                );
              }

              return (
                <button
                  formAction={() => updateOption(optionNameLowerCase, value)}
                  key={value}
                  aria-disabled={!isAvailableForSale}
                  disabled={!isAvailableForSale}
                  title={`${option.name} ${value}${!isAvailableForSale ? " (Out of Stock)" : ""}`}
                  className={clsx(
                    "min-w-[48px] rounded border px-4 py-2 text-sm font-medium transition-all",
                    {
                      "border-black bg-black text-white": isActive,
                      "border-gray-300 bg-white text-gray-900 hover:border-gray-400":
                        !isActive && isAvailableForSale,
                      "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400":
                        !isAvailableForSale,
                    }
                  )}
                >
                  {value}
                </button>
              );
            })}
          </dd>
        </dl>
      </form>
    );
  });
}
