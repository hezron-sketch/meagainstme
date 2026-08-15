import { cn } from "@/lib/utils";

export interface ProductVariants {
  sizes?: string[];
  colors?: string[];
}

interface VariantPickerProps {
  variants: ProductVariants;
  selectedSize?: string;
  selectedColor?: string;
  onSelectSize: (size: string) => void;
  onSelectColor: (color: string) => void;
}

export function VariantPicker({
  variants,
  selectedSize,
  selectedColor,
  onSelectSize,
  onSelectColor,
}: VariantPickerProps) {
  return (
    <div className="space-y-4">
      {variants.colors && variants.colors.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">
            Color{selectedColor ? `: ${selectedColor}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.colors.map((color) => (
              <button
                key={color}
                onClick={() => onSelectColor(color)}
                aria-pressed={selectedColor === color}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors",
                  selectedColor === color
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-foreground",
                )}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {variants.sizes && variants.sizes.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">
            Size{selectedSize ? `: ${selectedSize}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.sizes.map((size) => (
              <button
                key={size}
                onClick={() => onSelectSize(size)}
                aria-pressed={selectedSize === size}
                className={cn(
                  "h-10 min-w-10 cursor-pointer rounded-lg border px-3 text-sm font-medium transition-colors",
                  selectedSize === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-foreground",
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
