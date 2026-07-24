const TEMPLATE = `name,slug,description,price,compareAtPrice,costPrice,images,sizes,colors,stock,popularity,supplierName,supplierExternalId,subcategory
Example Bluetooth Speaker,example-bluetooth-speaker,"A portable speaker with 12-hour battery life.",4500,5500,3000,https://example.com/image1.jpg;https://example.com/image2.jpg,,Black;Blue,25,0,Example Supplier,SUP-001,AUDIO
`;

// subcategory is optional — leave blank and it's guessed from the product name (see src/lib/subcategory.ts).
// Valid values: LAPTOPS, AUDIO, WEARABLES, PROJECTORS, ACCESSORIES, OTHER

// Multi-value cells (images/sizes/colors) use ";" since "," is already the CSV delimiter.
export async function GET() {
  return new Response(TEMPLATE, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=lolim-products-template.csv",
    },
  });
}
