import { Component } from "react";
import Navbar from "../Navbar"; // if you already have it
import "./index.css";

const apiStatusConstants = {
  initial: "INITIAL",
  inProgress: "IN_PROGRESS",
  success: "SUCCESS",
  failure: "FAILURE",
};

class Profile extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    summary: null,
    recent: [],
    selectedAttempt: null,
    errorMsg: "",
  };

  componentDidMount() {
    this.fetchProfileData();
  }

  fetchProfileData = async () => {
    try {
      this.setState({ apiStatus: apiStatusConstants.inProgress, errorMsg: "" });

      const token = localStorage.getItem("token");
      if (!token) {
        this.setState({
          apiStatus: apiStatusConstants.failure,
          errorMsg: "Please login again.",
        });
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [summaryRes, recentRes] = await Promise.all([
        fetch(
          "https://interview-prep-platform-backend.onrender.com/api/results/summary",
          { headers }
        ),
        fetch(
          "https://interview-prep-platform-backend.onrender.com/api/results/recent",
          { headers }
        ),
      ]);

      const summaryData = await summaryRes.json();
      const recentData = await recentRes.json();

      if (!summaryRes.ok) {
        this.setState({
          apiStatus: apiStatusConstants.failure,
          errorMsg: summaryData.message || "Failed to load summary",
        });
        return;
      }

      if (!recentRes.ok) {
        this.setState({
          apiStatus: apiStatusConstants.failure,
          errorMsg: recentData.message || "Failed to load recent tests",
        });
        return;
      }

      this.setState({
        apiStatus: apiStatusConstants.success,
        summary: summaryData,
        recent: Array.isArray(recentData) ? recentData : [],
        selectedAttempt:
          Array.isArray(recentData) && recentData[0] ? recentData[0] : null,
      });
    } catch (e) {
      this.setState({
        apiStatus: apiStatusConstants.failure,
        errorMsg: "Server error",
      });
    }
  };

  onSelectAttempt = (attempt) => {
    this.setState({ selectedAttempt: attempt });
  };

  renderLoading = () => (
    <div className="profile-center">
      <div className="loader-spinner" />
      <p>Loading...</p>
    </div>
  );

  renderFailure = () => (
    <div className="profile-center">
      <p className="error-text">* {this.state.errorMsg}</p>
      <button
        type="button"
        className="retry-btn"
        onClick={this.fetchProfileData}
      >
        Retry
      </button>
    </div>
  );

  formatDate = (iso) => {
    if (!iso) return "";
    const date = new Date(iso);

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  formatTime = (iso) => {
    if (!iso) return "";

    const date = new Date(iso);

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  getPercent = (score, total) => {
    if (!total || total <= 0) return 0;
    return Math.round((score / total) * 100);
  };

  renderSuccess = () => {
    const { summary, recent, selectedAttempt } = this.state;

    const userDetails = localStorage.getItem("user");
    const parsedUser = userDetails ? JSON.parse(userDetails) : null;
    const name = parsedUser ? parsedUser.name : "User";

    return (
      <div className="profile-page">
        <Navbar />

        <div className="profile-container">
          <h2 className="profile-title">Profile</h2>
          <p className="profile-greet">
            Hey, <span className="profile-name">{name}!</span>
          </p>

          <div className="profile-grid">
            {/* LEFT: Previous tests list */}
            <div className="profile-card">
              <h3 className="card-title">Previous Tests</h3>

              {recent.length === 0 ? (
                <p className="muted">No tests taken yet.</p>
              ) : (
                <ul className="attempt-list">
                  {recent.map((a) => {
                    const pct = this.getPercent(a.score, a.totalQuestions);
                    const isActive =
                      selectedAttempt && selectedAttempt._id === a._id;

                    return (
                      <li
                        key={a._id}
                        className={`attempt-item ${
                          isActive ? "attempt-active" : ""
                        }`}
                        onClick={() => this.onSelectAttempt(a)}
                      >
                        <div className="attempt-row">
                          <span className="attempt-cat">{a.category}</span>
                          <span className="attempt-score">
                            {a.score}/{a.totalQuestions}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <p className="total-tests">
                Total tests taken: <b>{summary?.totalMocks || 0}</b>
              </p>
            </div>

            {/* RIGHT: Selected attempt details */}
            <div className="profile-card">
              <h3 className="card-title">Details</h3>

              {!selectedAttempt ? (
                <p className="muted">Select a test to see details.</p>
              ) : (
                <>
                  <p>
                    <b>Category:</b> {selectedAttempt.category}
                  </p>
                  <p>
                    <b>Score:</b> {selectedAttempt.score}/
                    {selectedAttempt.totalQuestions}
                  </p>
                  <p>
                    <b>Date:</b> {this.formatDate(selectedAttempt.createdAt)}
                  </p>
                  <p>
                    <b>Time:</b> {this.formatTime(selectedAttempt.createdAt)}
                  </p>
                </>
              )}

              <hr className="sep" />

              <h4 className="card-subtitle">Category Summary</h4>
              {summary?.byCategory?.length ? (
                <ul className="summary-list">
                  {summary.byCategory.map((c) => (
                    <li key={c.category} className="summary-item">
                      <span>{c.category}</span>
                      <span className="muted">{c.tests} tests</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No summary yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  render() {
    const { apiStatus } = this.state;

    if (apiStatus === apiStatusConstants.inProgress)
      return this.renderLoading();
    if (apiStatus === apiStatusConstants.failure) return this.renderFailure();
    if (apiStatus === apiStatusConstants.success) return this.renderSuccess();

    return null;
  }
}

export default Profile;
