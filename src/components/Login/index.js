import { Component } from "react";
import { Link, Navigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./index.css";

class Register extends Component {
  state = {
    email: "",
    password: "",
    showPassword: false,
    errorMessage: "",
    redirect: false,
  };

  onChangeEmail = (event) => {
    this.setState({ email: event.target.value });
  };

  onChangePassword = (event) => {
    this.setState({ password: event.target.value });
  };

  toggleShowPassword = () => {
    this.setState((prev) => ({ showPassword: !prev.showPassword }));
  };

  onSubmitLogin = async (event) => {
    event.preventDefault();
    const { email, password } = this.state;

    if (!email || !password) {
      this.setState({ errorMessage: "* Email and password are required" });
      return;
    }

    try {
      const response = await fetch("https://interview-prep-platform-backend.onrender.com/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        this.setState({ errorMessage: `* ${data.message || "Login failed"}` });
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      this.setState({
        email: "",
        password: "",
        errorMessage: "",
        redirect: true,
      });
    } catch (error) {
      this.setState({ errorMessage: "* Server error. Try again later" });
    }
  };

  render() {
    const { email, password, showPassword, errorMessage, redirect } =
      this.state;

    const token = localStorage.getItem("token");

    if (redirect || token) {
      return <Navigate to="/" replace />;
    }

    return (
      <div className="login-container">
        <form className="login-form" onSubmit={this.onSubmitLogin}>
          <div className="login-heading-container">
            <h1 className="login-heading">Login</h1>
          </div>
          <div className="login-form-container">
            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={this.onChangeEmail}
                placeholder="Enter email"
                className="email-input"
              />
            </div>

            <div className="input-group">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={this.onChangePassword}
                  placeholder="Enter password"
                  className="pwd-input"
                />
                <span
                  className="eye-icon"
                  onMouseEnter={() => this.setState({ showPassword: true })}
                  onMouseLeave={() => this.setState({ showPassword: false })}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}{" "}
                </span>
              </div>
            </div>
            {errorMessage && <p className="error-text">{errorMessage}</p>}

            <button type="submit" className="login-btn">
              Login
            </button>

            <p className="register-text">
              New to the platform? <Link to="/register">Register</Link>
            </p>
          </div>
        </form>
      </div>
    );
  }
}

export default Register;
