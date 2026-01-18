"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";

export function Gallery({
  images,
}: {
  images: { src: string; altText: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const imageIndex = searchParams.has("image")
    ? parseInt(searchParams.get("image")!)
    : 0;

  const updateImage = (index: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("image", index);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <form>
      <div className="relative aspect-square h-full w-full overflow-hidden bg-gray-50">
        {images[imageIndex] && (
          <Image
            className="h-full w-full object-cover"
            fill
            sizes="(min-width: 1024px) 66vw, 100vw"
            alt={images[imageIndex]?.altText as string}
            src={images[imageIndex]?.src as string}
            priority={true}
          />
        )}
      </div>

      {images.length > 1 ? (
        <ul className="mt-6 flex items-center justify-center gap-3">
          {images.map((image, index) => {
            const isActive = index === imageIndex;

            return (
              <li key={image.src} className="h-16 w-16">
                <button
                  formAction={() => updateImage(index.toString())}
                  aria-label="Select product image"
                  className={clsx(
                    "relative h-full w-full overflow-hidden rounded border-2 transition-all",
                    {
                      "border-blue-600 ring-2 ring-blue-600": isActive,
                      "border-gray-200 hover:border-gray-400": !isActive,
                    }
                  )}
                >
                  <Image
                    alt={image.altText}
                    src={image.src}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </form>
  );
}
