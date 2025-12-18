import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiLogOut } from "react-icons/fi";
import "./index.css";

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // If not logged in, don't show navbar
  if (!token) return null;

  const onClickLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        {/* Desktop logo */}
        <Link to="/" className="navbar-logo desktop-logo">
          <img
            src="https://i.ibb.co/BKZPhnkn/interviewpreplogo-removebg-preview.png"
            alt="interview prep logo"
            className="logo"
          />
        </Link>

        {/* Mobile logo */}
        <Link to="/" className="navbar-logo mobile-logo">
          <img
            src="https://i.ibb.co/0y7qK8pq/Image-1.png"
            alt="interview prep icon"
            className="logo mobile-logo-img"
          />
        </Link>
      </div>

      <div className="navbar-right">
        {/* Desktop */}
        <div className="desktop-actions">
          <Link to="/profile" className="navbar-link">
            Profile
          </Link>
          <button className="logout-btn" onClick={onClickLogout}>
            Logout
          </button>
        </div>

        {/* Mobile */}
        <div className="mobile-actions">
          <Link to="/profile" className="icon-btn">
            <FiUser size={20} />
          </Link>
          <button className="icon-btn" onClick={onClickLogout}>
            <FiLogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
