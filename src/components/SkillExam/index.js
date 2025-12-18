import "./index.css";
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "../Navbar";

const apiStatusConstants = {
  initial: "INITIAL",
  inProgress: "IN_PROGRESS",
  success: "SUCCESS",
  failure: "FAILURE",
};

const difficultyLevels = ["Easy", "Medium", "Hard"];

const getTotalCountByDifficulties = (selectedDifficulties) => {
  let total = 0;
  if (selectedDifficulties.includes("Easy")) total += 10;
  if (selectedDifficulties.includes("Medium")) total += 20;
  if (selectedDifficulties.includes("Hard")) total += 25;
  return total;
};

const SkillExam = (props) => {
  const { skillId } = useParams();
  const navigate = useNavigate();
  const { skillSets } = props;

  const [selectedDifficulties, setSelectedDifficulties] = useState([]);
  const [apiStatus, setApiStatus] = useState(apiStatusConstants.initial);
  const [errorMessage, setErrorMessage] = useState("");

  const selectedSkill = skillSets.find((skill) => skill.id === Number(skillId));

  if (!selectedSkill) {
    return (
      <div className="each-skill-exam-container">
        <h1>Invalid Skill</h1>
      </div>
    );
  }

  const { label, value: category } = selectedSkill;

  const onClickDifficulty = (level) => {
    if (apiStatus === apiStatusConstants.inProgress) return;

    setSelectedDifficulties((prev) =>
      prev.includes(level) ? prev.filter((d) => d !== level) : [...prev, level]
    );

    setErrorMessage("");
    setApiStatus(apiStatusConstants.initial);
  };

  const onClickStartTest = async () => {
    if (selectedDifficulties.length === 0) {
      setErrorMessage("Please select at least one difficulty");
      return;
    }

    // Send ALL selected difficulties to backend
    const order = ["Easy", "Medium", "Hard"];
    const sortedDifficulties = order.filter((d) =>
      selectedDifficulties.includes(d)
    );
    const difficultyQuery = sortedDifficulties.join(",");

    console.log("Starting Mock Test");
    console.log("Category:", category);
    console.log("Selected Difficulties:", sortedDifficulties);
    console.log("Difficulties sent to backend:", difficultyQuery);

    const token = localStorage.getItem("token");
    const count = getTotalCountByDifficulties(sortedDifficulties);

    console.log("Question count:", count);

    setApiStatus(apiStatusConstants.inProgress);
    setErrorMessage("");

    try {
      const url = `https://interview-prep-platform-backend.onrender.com/api/mock/start?category=${encodeURIComponent(
        category
      )}&difficulty=${encodeURIComponent(difficultyQuery)}&count=${count}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      console.log("API Response Status:", response.status);
      console.log("API Response Data:", data);

      if (!response.ok) {
        setApiStatus(apiStatusConstants.failure);
        setErrorMessage(data.message || "Failed to start test");
        return;
      }

      setApiStatus(apiStatusConstants.success);

      navigate("/mock", {
        state: {
          category,
          difficulty: difficultyQuery, // comma string for easy display/logging
          selectedDifficulties: sortedDifficulties, // array for timer logic
          questions: data.questions,
        },
        replace: true,
      });
    } catch (err) {
      setApiStatus(apiStatusConstants.failure);
      setErrorMessage("Server error. Try again.");
    }
  };

  const onClickRetry = () => {
    setApiStatus(apiStatusConstants.initial);
    setErrorMessage("");
  };

  const renderIntroView = () => (
    <div className="skill-intro-card">
      <h1 className="skill-title">{label}</h1>
      <p className="skill-subtitle">
        Choose difficulty, then click <strong>Start Test</strong>.
      </p>

      <ul className="difficulty-list">
        {difficultyLevels.map((level) => (
          <li
            key={level}
            className={
              selectedDifficulties.includes(level)
                ? "difficulty-item difficulty-item-active"
                : "difficulty-item"
            }
            onClick={() => onClickDifficulty(level)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") onClickDifficulty(level);
            }}
          >
            <h2 className="difficulty-text">{level}</h2>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="each-skill-exam-button"
        onClick={onClickStartTest}
        disabled={
          apiStatus === apiStatusConstants.inProgress ||
          selectedDifficulties.length === 0
        }
      >
        Start Test
      </button>
    </div>
  );

  const renderLoadingView = () => (
    <div className="loader-container">
      <div className="loader-spinner" />
      <p className="loader-text">Starting test...</p>
    </div>
  );

  const renderFailureView = () => (
    <div className="failure-container">
      <p className="error-text">* {errorMessage}</p>
      <button type="button" className="retry-btn" onClick={onClickRetry}>
        Try Again
      </button>
    </div>
  );

  const renderSwitchView = () => {
    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return renderLoadingView();
      case apiStatusConstants.failure:
        return renderFailureView();
      case apiStatusConstants.success:
      case apiStatusConstants.initial:
      default:
        return renderIntroView();
    }
  };

  return (
    <div className="each-skill-exam-container">
      <Navbar />
      {renderSwitchView()}
    </div>
  );
};

export default SkillExam;
