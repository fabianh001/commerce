"use client";

import clsx from "clsx";
import { ProductOption, ProductVariant } from "lib/shopify/types";
import { useRouter, useSearchParams } from "next/navigation";

type Combination = {
  id: string;
  availableForSale: boolean;
  [key: string]: string | boolean;
};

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
    const isColorOption = option.name.toLowerCase() === 'color';
    
    return (
      <form key={option.id}>
        <dl className="mb-8">
          <dt className="mb-4 text-sm uppercase tracking-wide">{option.name}</dt>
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

              // Color name to background color mapping
              const colorMap: Record<string, string> = {
                black: 'bg-black',
                blue: 'bg-blue-600',
                gray: 'bg-gray-400',
                grey: 'bg-gray-400',
                magenta: 'bg-pink-600',
                pink: 'bg-pink-600',
                white: 'bg-white',
                red: 'bg-red-600',
                green: 'bg-green-600',
                yellow: 'bg-yellow-400',
              };
              
              const colorClass = colorMap[value.toLowerCase()] || 'bg-gray-300';

              if (isColorOption) {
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
                        "border-black ring-2 ring-blue-600 ring-offset-2 dark:border-white": isActive,
                        "border-neutral-300 hover:border-neutral-400 dark:border-neutral-600":
                          !isActive && isAvailableForSale,
                        "cursor-not-allowed opacity-40": !isAvailableForSale,
                      }
                    )}
                  >
                    <div className={clsx("h-full w-full rounded-full", colorClass)} />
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
                    "flex min-w-[48px] items-center justify-center rounded-md border bg-white px-4 py-2 text-sm font-medium dark:border-neutral-800 dark:bg-neutral-900",
                    {
                      "border-black ring-2 ring-blue-600 ring-offset-1 dark:border-white": isActive,
                      "border-neutral-300 transition duration-300 ease-in-out hover:border-neutral-400 dark:border-neutral-700":
                        !isActive && isAvailableForSale,
                      "relative z-10 cursor-not-allowed overflow-hidden bg-neutral-100 text-neutral-500 ring-1 ring-neutral-300 before:absolute before:inset-x-0 before:-z-10 before:h-px before:-rotate-45 before:bg-neutral-300 before:transition-transform dark:bg-neutral-900 dark:text-neutral-400 dark:ring-neutral-700 dark:before:bg-neutral-700":
                        !isAvailableForSale,
                    },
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
