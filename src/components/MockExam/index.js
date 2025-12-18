import { Component } from "react";
import "./index.css";
import Navbar from "../Navbar";

// const apiStatusConstants = {
//   loading: "LOADING",
//   success: "SUCCESS",
//   failure: "FAILURE",
// };

class MockExam extends Component {
  state = {
    timer: 0,
    questionIndex: 0,
    answers: [], // array of option indexes, -1 means unanswered
    isCompleted: false,
    submitting: false,
    submitError: "",
    result: null, // { score, total }
    isExamActive: false,
    isFullscreen: false,
  };
  intervalId = null;
  shuffledQuestions = [];

  shuffleArray = (array) => {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  };

  exitFullScreen = () => {
    try {
      if (!document.fullscreenElement) return;

      const p = document.exitFullscreen ? document.exitFullscreen() : null;
      if (p && typeof p.catch === "function") p.catch(() => {});
      this.setState({ isFullscreen: false });
    } catch (e) {
      // ignore
    }
  };

  onChangeOption = (optionIndex) => {
    const { questionIndex } = this.state;

    this.setState(
      (prevState) => {
        const updatedAnswers = [...prevState.answers];
        updatedAnswers[questionIndex] = optionIndex;
        return { answers: updatedAnswers };
      },
      () => {
        console.log("Updated answers:", this.state.answers);
      }
    );
  };

  renderOneQuestion = (question) => {
    const { id, title, options, code } = question;
    const { questionIndex, answers } = this.state;
    // const { selectedAnswers } = this.state;
    // console.log(question);
    return (
      <div className="each-question-container">
        <p className="question-serial">
          {this.state.questionIndex + 1}. {title}
        </p>

        {code ? (
          <pre className="question-code">
            <code>{code}</code>
          </pre>
        ) : null}
        <ul key={id}>
          {options.map((option, index) => (
            <li key={`${id}-${index}`}>
              <label htmlFor={`${id}-${index}`}>
                <input
                  type="radio"
                  name={`q-${questionIndex}`} // group per question
                  value={index}
                  checked={answers[questionIndex] === index}
                  onChange={() => this.onChangeOption(index)}
                  id={`${id}-${index}`}
                />
                {option}
              </label>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  renderLoadingView = () => (
    <div className="loader-container">
      <div className="loader-spinner" />
    </div>
  );

  renderQuestions = () => {
    const questions = this.shuffledQuestions;
    const { questionIndex, isCompleted } = this.state;

    if (!questions || questions.length === 0) {
      return this.renderLoadingView();
    }

    // If index is out of range, do not render question
    if (questionIndex >= questions.length) {
      return null;
    }

    const question = questions[questionIndex];

    if (!question) {
      return <p>Preparing question...</p>;
    }

    return <div key={questionIndex}>{this.renderOneQuestion(question)}</div>;
  };

  onUpdateQuestion = () => {
    const total = this.shuffledQuestions.length;

    this.setState(
      (prevState) => {
        const nextIndex = prevState.questionIndex + 1;

        if (nextIndex >= total) {
          return { questionIndex: prevState.questionIndex };
        }

        return { questionIndex: nextIndex };
      },
      () => {
        const { questionIndex } = this.state;
        if (total > 0 && questionIndex >= total) {
          this.completeTest("FINISHED");
        }
      }
    );
  };

  onPrevQuestion = () => {
    this.setState((prevState) => {
      const prevIndex = Math.max(0, prevState.questionIndex - 1);
      return { questionIndex: prevIndex };
    });
  };

  renderMockExam = (props) => {
    const { category, difficulty, questions, selectedDifficulties } = props;

    return (
      <div className="mock-exam-main-container">
        <h1>{category} Test Starts!</h1>
        <p className="mock-timer">{this.formatTime(this.state.timer)}</p>
        <div className="exam-display-container">
          {this.state.submitError ? (
            <p className="submit-error">* {this.state.submitError}</p>
          ) : null}

          {this.state.result ? (
            <p className="submit-success">
              Score: {this.state.result.score} / {this.state.result.total}
            </p>
          ) : null}

          {!this.state.result ? (
            <>
              <div className="qustions-container">{this.renderQuestions()}</div>

              <div className="nav-btns">
                <button
                  className="prev-btn"
                  onClick={this.onPrevQuestion}
                  disabled={
                    this.state.isCompleted || this.state.questionIndex === 0
                  }
                >
                  Prev
                </button>

                <button
                  className="next-btn"
                  onClick={this.onUpdateQuestion}
                  disabled={
                    this.state.isCompleted ||
                    this.state.questionIndex ===
                      this.shuffledQuestions.length - 1
                  }
                >
                  Next
                </button>
              </div>
              <button
                type="button"
                className="submit-btn"
                onClick={this.onSubmitMock}
                disabled={this.state.submitting}
              >
                {this.state.submitting ? "Submitting..." : "Submit"}
              </button>
            </>
          ) : (
            <div className="result-actions">
              <button
                type="button"
                className="try-again-btn"
                onClick={this.onTryAgain}
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  startTimer = () => {
    // Prevent multiple intervals
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.setState(
        (prev) => {
          if (prev.timer <= 1) {
            return { timer: 0, isCompleted: true, completedReason: "TIME_UP" };
          }
          return { timer: prev.timer - 1 };
        },
        () => {
          // When time is up, stop interval + exit fullscreen + auto submit once
          if (
            this.state.timer === 0 &&
            this.state.completedReason === "TIME_UP" &&
            !this.state.submitting &&
            !this.state.result
          ) {
            this.stopTimer();
            this.exitFullScreen();
            this.onSubmitMock();
          }
        }
      );
    }, 1000);
  };
  stopTimer = () => {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  };

  completeTest = (reason = "FINISHED") => {
    this.stopTimer();
    this.setState({ isCompleted: true, completedReason: reason });
  };

  formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const mm = String(mins).padStart(2, "0");
    const ss = String(secs).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  updateTimer = (selectedDifficulties) => {
    let minutes = 0;

    for (let eachMode of selectedDifficulties) {
      if (eachMode === "Easy") minutes += 5;
      else if (eachMode === "Medium") minutes += 10;
      else if (eachMode === "Hard") minutes += 20;
    }

    this.setState({ timer: minutes * 60 }, this.startTimer);
  };

  makeFullScreen = async () => {
    // Enter fullscreen (must be inside this click handler). Await to avoid quick exit on route change.
    try {
      const el = document.documentElement;
      if (el && !document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
        this.setState({ isFullscreen: true });
        // tiny delay helps some browsers keep fullscreen during navigation
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
    } catch (e) {
      // ignore fullscreen permission issues
    }
  };

  buildSubmitBody = () => {
    const { location } = this.props;
    const state = location && location.state;

    // fallback safety
    const category = state && state.category ? state.category : "";
    const difficulty = state && state.difficulty ? state.difficulty : "";

    const questionIds = this.shuffledQuestions.map((q) => q._id || q.id);

    const { answers } = this.state;

    return { category, difficulty, questionIds, answers };
  };

  onSubmitMock = async () => {
    try {
      // prevent double submit
      if (this.state.submitting || this.state.result) return;
      this.stopTimer();

      const token = localStorage.getItem("token");
      if (!token) {
        this.setState({ submitError: "Please login again." });
        return;
      }

      const body = this.buildSubmitBody();

      // basic sanity
      if (!body.questionIds || body.questionIds.length === 0) {
        this.setState({ submitError: "No questions to submit." });
        return;
      }

      this.setState({ submitting: true, submitError: "" });

      console.log("Submitting body:", body);

      const response = await fetch(
        "https://interview-prep-platform-backend.onrender.com/api/mock/submit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      console.log("Submit status:", response.status);
      console.log("Submit response:", data);

      if (!response.ok) {
        this.setState({
          submitting: false,
          submitError: data.message || "Submit failed",
        });
        return;
      }

      // success
      this.exitFullScreen();
      this.setState({
        submitting: false,
        result: { score: data.score, total: data.total },
        isCompleted: true,
        isExamActive: false,
      });
    } catch (err) {
      console.error("Submit error:", err);
      this.setState({ submitting: false, submitError: "Server error" });
    }
  };
  onTryAgain = async () => {
    this.makeFullScreen();
    try {
      const { location } = this.props;
      const state = location && location.state;

      if (!state) return;

      const category = state.category || "";
      const difficulty = state.difficulty || "";
      const selectedDifficulties = state.selectedDifficulties || [];

      const token = localStorage.getItem("token");
      if (!token) {
        this.setState({ submitError: "Please login again." });
        return;
      }

      // keep same count as current test
      const count =
        this.shuffledQuestions.length || this.state.answers.length || 0;

      this.stopTimer();

      // reset UI state first (fast)
      this.setState({
        timer: 0,
        questionIndex: 0,
        answers: [],
        isCompleted: false,
        submitting: false,
        submitError: "",
        result: null,
      });

      const url = `http://localhost:3000/api/mock/start?category=${encodeURIComponent(
        category
      )}&difficulty=${encodeURIComponent(difficulty)}&count=${count}`;

      console.log("Try Again URL:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      console.log("Try Again status:", response.status);
      console.log("Try Again response:", data);

      if (!response.ok) {
        this.setState({
          submitError: data.message || "Failed to start mock again",
        });
        return;
      }

      const questions = data.questions || [];

      this.shuffledQuestions = this.shuffleArray(questions);

      // re-init answers and restart timer using same selectedDifficulties
      this.setState(
        {
          answers: new Array(this.shuffledQuestions.length).fill(-1),
          questionIndex: 0,
          isCompleted: false,
        },
        () => this.updateTimer(selectedDifficulties)
      );
    } catch (err) {
      console.error("Try Again error:", err);
      this.setState({ submitError: "Server error" });
    }
  };

  handleBeforeUnload = (e) => {
    if (this.state.isExamActive && !this.state.result) {
      this.onSubmitMock(); // auto-submit
      e.preventDefault();
      e.returnValue = "";
    }
  };

  async componentDidMount() {
    const { location } = this.props;
    const state = location && location.state;

    if (!state || !state.questions || !state.selectedDifficulties) return;

    const { selectedDifficulties, questions } = state;

    this.shuffledQuestions = this.shuffleArray(questions);

    this.makeFullScreen();

    // initialize answers with -1 then start timer
    this.setState(
      {
        answers: new Array(this.shuffledQuestions.length).fill(-1),
        isExamActive: true,
      },
      () => this.updateTimer(selectedDifficulties)
    );

    window.addEventListener("beforeunload", this.handleBeforeUnload);
  }
  componentWillUnmount() {
    this.stopTimer();
    this.exitFullScreen();
    window.removeEventListener("beforeunload", this.handleBeforeUnload);
  }

  render() {
    const { location } = this.props;
    const state = location && location.state;

    if (!state) {
      return (
        <div className="mock-exam-main-container">
          <h2>Please start the test from Skill page</h2>
        </div>
      );
    }

    const { category, difficulty, questions, selectedDifficulties } = state;

    return (
      <>
        {!this.state.isFullscreen && <Navbar />}
        {this.renderMockExam({
          category,
          difficulty,
          questions,
          selectedDifficulties,
        })}
      </>
    );
  }
}

export default MockExam;
