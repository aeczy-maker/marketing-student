
import { useEffect, useState } from "react";
import Header from "../components/Header.tsx";
import ProductList from "../components/ProductList.tsx";
import AddProductForm from "../features/products/AddProductForm.tsx";
import type { Product } from "../types/product.ts";
import type { AuthUser } from "../types/auth.ts";

type NewProductInput = {
  name: string;
  description: string;
  price: number;
  category: string;
  condition: Product["condition"];
  image: File;
};

type Props = {
  onHome: () => void;
  onLogin: () => void;
  onRegister: () => void;
  onLogout: () => void;
  onSessionExpired: () => void;
  user: AuthUser | null;
};

function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) return false;
  const product = value as Record<string, unknown>;

  return (
    typeof product.id === "number" &&
    typeof product.name === "string" &&
    typeof product.description === "string" &&
    typeof product.price === "number" &&
    typeof product.category === "string" &&
    (product.condition === "มือหนึ่ง" || product.condition === "มือสอง") &&
    typeof product.image === "string"
  );
}

function HomePage({
  onHome,
  onLogin,
  onRegister,
  onLogout,
  onSessionExpired,
  user
}: Props) {
  const [productItems, setProductItems] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products",
          {
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            onSessionExpired();
          }

          throw new Error(data.message || "ไม่สามารถโหลดรายการสินค้าได้");
        }

        if (!Array.isArray(data.products) || !data.products.every(isProduct)) {
          throw new Error("ข้อมูลสินค้าจากระบบไม่ถูกต้อง");
        }

        if (active) {
          setProductItems(data.products);
          setProductsError("");
        }
      } catch (error) {
        if (active) {
          setProductsError(
            error instanceof Error
              ? error.message
              : "ไม่สามารถโหลดรายการสินค้าได้"
          );
        }
      } finally {
        if (active) {
          setProductsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, [onSessionExpired]);

  async function handleAddProduct(
    newProduct: NewProductInput
  ): Promise<Product> {
    const formData = new FormData();

    formData.append("name", newProduct.name);
    formData.append("description", newProduct.description);
    formData.append("price", String(newProduct.price));
    formData.append("category", newProduct.category);
    formData.append("condition", newProduct.condition);
    formData.append("image", newProduct.image);

    const response = await fetch("http://localhost:5000/api/products", {
      method: "POST",
      credentials: "include",
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data.message || "ไม่สามารถลงขายสินค้าได้"
      );

      if (response.status === 401) {
        error.name = "UnauthorizedError";
      }

      throw error;
    }

    if (!isProduct(data.product)) {
      throw new Error("ข้อมูลสินค้าจากระบบไม่ถูกต้อง");
    }

    const product = data.product;

    setProductItems((currentProducts) => [
      product,
      ...currentProducts,
    ]);

    return product;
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

        {user ? (
          <AddProductForm
            onAdd={handleAddProduct}
            onSessionExpired={onSessionExpired}
          />
        ) : (
          <section className="add-product">
            <h2>ต้องเข้าสู่ระบบก่อนลงขายสินค้า</h2>
            <p>เข้าสู่ระบบเพื่อเพิ่มสินค้าใน Student Market</p>
            <button type="button" onClick={onLogin}>
              เข้าสู่ระบบเพื่อลงขาย
            </button>
          </section>
        )}

        {productsLoading ? (
          <p className="empty" role="status">กำลังโหลดสินค้า...</p>
        ) : productsError ? (
          <p className="form-error" role="alert">{productsError}</p>
        ) : (
          <ProductList products={productItems} />
        )}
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
