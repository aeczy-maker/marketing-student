import { useState } from "react";
import { categories } from "../data/products.ts";
import type { Product } from "../types/product.ts";
import ProductCard from "./ProductCard.tsx";

type Props = {
  products: Product[];
};

function ProductList({ products }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ทั้งหมด");

  const filteredProducts = products.filter((product) => {
    const matchSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory =
      category === "ทั้งหมด" ||
      product.category === category;

    return matchSearch && matchCategory;
  });

  return (
    <>
      <section className="search-section">
        <input
          type="text"
          placeholder="ค้นหาสินค้า..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      <section className="section">
        <h2>หมวดหมู่สินค้า</h2>

        <div className="categories">
          {categories.map((item) => (
            <button
              key={item}
              className={
                category === item
                  ? "category active"
                  : "category"
              }
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="section" id="products">
        <div className="section-heading">
          <div>
            <h2>สินค้าแนะนำ</h2>
            <p>เลือกสินค้าที่เหมาะกับคุณ</p>
          </div>

          <span>{filteredProducts.length} รายการ</span>
        </div>

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))
          ) : (
            <p className="empty">
              ไม่พบสินค้าที่คุณค้นหา
            </p>
          )}
        </div>
      </section>
    </>
  );
}

export default ProductList;
