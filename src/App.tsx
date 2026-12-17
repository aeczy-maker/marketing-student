
import { useState } from "react";
import "./index.css";

// รูปแบบข้อมูลสินค้า
type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  condition: string;
  image: string;
};

// ข้อมูลสินค้าตัวอย่าง
const products: Product[] = [
  {
    id: 1,
    name: "หนังสือเรียน Programming",
    price: 150,
    category: "หนังสือ",
    condition: "มือสอง",
    image: "https://placehold.co/400x300?text=Programming",
  },
  {
    id: 2,
    name: "เครื่องคิดเลขวิทยาศาสตร์",
    price: 350,
    category: "อุปกรณ์การเรียน",
    condition: "มือสอง",
    image: "https://placehold.co/400x300?text=Calculator",
  },
  {
    id: 3,
    name: "หูฟัง Bluetooth",
    price: 490,
    category: "อิเล็กทรอนิกส์",
    condition: "มือหนึ่ง",
    image: "https://placehold.co/400x300?text=Headphones",
  },
  {
    id: 4,
    name: "กระเป๋าสะพาย",
    price: 250,
    category: "แฟชั่น",
    condition: "มือสอง",
    image: "https://placehold.co/400x300?text=Bag",
  },
  {
    id: 5,
    name: "เมาส์ไร้สาย",
    price: 199,
    category: "อิเล็กทรอนิกส์",
    condition: "มือสอง",
    image: "https://placehold.co/400x300?text=Mouse",
  },
  {
    id: 6,
    name: "สมุดจดบันทึก",
    price: 45,
    category: "อุปกรณ์การเรียน",
    condition: "มือหนึ่ง",
    image: "https://placehold.co/400x300?text=Notebook",
  },
];

const categories = [
  "ทั้งหมด",
  "หนังสือ",
  "อุปกรณ์การเรียน",
  "อิเล็กทรอนิกส์",
  "แฟชั่น",
];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ทั้งหมด");

  // ค้นหาและกรองสินค้า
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
    <div className="app">

      {/* Header */}
      <header className="header">
        <a href="#" className="logo">
          Student<span>Market</span>
        </a>

        <nav className="nav">
          <a href="#">หน้าแรก</a>
          <a href="#products">สินค้า</a>
          <a href="#about">เกี่ยวกับเรา</a>
        </nav>

        <button className="login-btn">
          เข้าสู่ระบบ
        </button>
      </header>

      <main>
        {/* Hero */}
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

        {/* Search */}
        <section className="search-section">
          <input
            type="text"
            placeholder="ค้นหาหนังสือ อุปกรณ์การเรียน หรือสินค้าอื่น ๆ..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </section>

        {/* Categories */}
        <section className="section">
          <h2>หมวดหมู่สินค้า</h2>

          <div className="categories">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  category === item ? "category active" : "category"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* Products */}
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
                <article className="product-card" key={product.id}>
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <div className="product-info">
                    <span className="condition">
                      {product.condition}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="product-category">
                      {product.category}
                    </p>

                    <p className="price">
                      ฿{product.price.toLocaleString("th-TH")}
                    </p>

                    <button className="detail-btn">
                      ดูรายละเอียด
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty">
                ไม่พบสินค้าที่คุณค้นหา
              </p>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="about">
        <h2>Student Market</h2>
        <p>ตลาดกลางซื้อขายสินค้าสำหรับนักศึกษา</p>
        <p>© 2026 Student Market</p>
      </footer>

    </div>
  );
}

export default App;
