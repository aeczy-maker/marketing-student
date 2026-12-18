
import Header from "../components/Header";
import ProductList from "../features/products/ProductList.tsx";

function HomePage() {
  return (
    <div className="app">
      <Header />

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

        <ProductList />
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
