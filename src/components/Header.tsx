
type Props = {
  onRegister?: () => void;
  registerLabel?: string;
};

function Header({ onRegister, registerLabel = "สมัครสมาชิก" }: Props) {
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

      <button className="login-btn" type="button" onClick={onRegister}>
        {registerLabel}
      </button>
    </header>
  );
}

export default Header;
