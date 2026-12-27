
import { useState } from "react";
import Header from "../components/Header.tsx";
import ProductList from "../components/ProductList.tsx";
import AddProductForm from "../features/products/AddProductForm.tsx";
import { products as initialProducts } from "../data/products.ts";
import type { Product } from "../types/product.ts";
import type { AuthUser } from "../types/auth.ts";

type Props = {
  onHome: () => void;
  onLogin: () => void;
  onRegister: () => void;
  onLogout: () => void;
  user: AuthUser | null;
};

function HomePage({ onHome, onLogin, onRegister, onLogout, user }: Props) {
  const [productItems, setProductItems] =
    useState<Product[]>(initialProducts);

  function handleAddProduct(
    newProduct: Omit<Product, "id">
  ) {
    const product: Product = {
      id: Date.now(),
      ...newProduct,
    };

    setProductItems((currentProducts) => [
      product,
      ...currentProducts,
    ]);
  }

  return (
    <div className="app">
      <Header
        onHome={onHome}
        onLogin={onLogin}
        onRegister={onRegister}
        onLogout={onLogout}
        userName={user?.full_name}
      />

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="hero-tag">
              STUDENT MARKETPLACE
            </span>

            <h1>
              ตลาดกลางสำหรับ
              <br />
              <span>นักศึกษา</span>
            </h1>

            <p>
              ซื้อ ขาย แลกเปลี่ยนสินค้า
              ในราคาที่นักศึกษาเข้าถึงได้
            </p>

            <a href="#products" className="hero-btn">
              เลือกซื้อสินค้า
            </a>
          </div>
        </section>

        <AddProductForm onAdd={handleAddProduct} />

        <ProductList products={productItems} />
      </main>

      <footer id="about">
        <h2>Student Market</h2>
        <p>ตลาดกลางซื้อขายสินค้าสำหรับนักศึกษา</p>
        <p>© 2026 Student Market</p>
      </footer>
    </div>
  );
}

export default HomePage;
