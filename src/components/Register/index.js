import "./index.css";
import { Component } from "react";
import { Navigate, Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";

class Register extends Component {
  state = {
    name: "",
    email: "",
    password: "",
    showPassword: false,
    redirect: false,
    errorMessage: "",
  };

  onChangeName = (event) => {
    this.setState({ name: event.target.value });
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

  onSubmitRegister = async (event) => {
    event.preventDefault();
    const { name, email, password } = this.state;

    if (!name || !email || !password) {
      this.setState({
        errorMessage: "* Name, email and password are required",
      });
      return;
    }

    try {
      const response = await fetch(
        "https://interview-prep-platform-backend.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        this.setState({
          errorMessage: `* ${data.message || "Registration failed"}`,
        });
        return;
      }

      this.setState({
        name: "",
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
    const { name, email, password, showPassword, redirect, errorMessage } =
      this.state;

    const token = localStorage.getItem("token");

    if (token) {
      return <Navigate to="/" replace />;
    }

    if (redirect) {
      return <Navigate to="/login" replace />;
    }

    return (
      <div className="login-container">
        <form className="login-form" onSubmit={this.onSubmitRegister}>
          <div className="login-heading-container">
            <h1 className="login-heading">Register</h1>
          </div>
          <div className="login-form-container">
            <div className="input-group">
              <label>User Name</label>
              <input
                type="input"
                value={name}
                onChange={this.onChangeName}
                placeholder="Enter User Name"
                className="email-input"
              />
            </div>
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
                  placeholder="Enter New Password"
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
              Sign Up
            </button>
            <p className="register-text">
              Already Registered? <Link to="/login">Login</Link>
            </p>
          </div>
        </form>
      </div>
    );
  }
}

export default Register;
