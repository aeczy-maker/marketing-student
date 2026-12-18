
function Header() {
  return (
    <header className="header">
      <a href="#" className="logo">
        Student<span>Market</span>
      </a>

      <nav className="nav">
        <a href="#">หน้าหลัก</a>
        <a href="#products">สินค้า</a>
        <a href="#about">เกี่ยวกับเรา</a>
      </nav>

      <button className="login-btn">
        เข้าสู่ระบบ
      </button>
    </header>
  );
}

export default Header;
