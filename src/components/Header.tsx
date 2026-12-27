
type Props = {
  onHome: () => void;
  onLogin: () => void;
  onRegister: () => void;
  onLogout?: () => void;
  userName?: string;
};

function Header({ onHome, onLogin, onRegister, onLogout, userName }: Props) {
  return (
    <header className="header">
      <a href="#" className="logo" onClick={onHome}>
        Student<span>Market</span>
      </a>

      <nav className="nav">
        <a href="#" onClick={onHome}>หน้าหลัก</a>
        <a href="#products">สินค้า</a>
        <a href="#about">เกี่ยวกับเรา</a>
      </nav>

      <div className="header-actions">
        {userName ? (
          <>
            <span className="user-greeting">สวัสดี, {userName}</span>
            <button className="login-btn" type="button" onClick={onLogout}>
              ออกจากระบบ
            </button>
          </>
        ) : (
          <>
            <button className="login-btn" type="button" onClick={onLogin}>
              เข้าสู่ระบบ
            </button>
            <button className="register-btn" type="button" onClick={onRegister}>
              สมัครสมาชิก
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;
